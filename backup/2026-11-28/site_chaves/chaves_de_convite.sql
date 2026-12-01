-- =====================================================================
-- Projeto Ânima: chaves de convite para criar conta
-- Para conferir antes de aplicar. Roda inteiro numa transação só:
-- se qualquer parte falhar, nada fica gravado.
--
-- Resumo do que este arquivo faz
--  1. Esquema "convite" (fora da API): tabelas de chaves, de contas novas
--     e de tentativas erradas. Nenhum jogador lê nada daqui.
--  2. Gatilho em auth.users: toda conta NOVA nasce "pendente".
--     Cadastro por e-mail, telefone ou convidado é recusado.
--     As contas que já existem não ganham linha nenhuma e seguem normais.
--  3. Funções para o jogo: conferir a chave antes do Google, usar a chave
--     depois do Google e saber o estado da própria conta.
--  4. Trava no servidor: uma função que roda antes de TODA chamada à API
--     (db_pre_request) e uma política restritiva em todas as tabelas do
--     jogo (vale também para o tempo real). Conta pendente ou bloqueada
--     não lê nem grava nada, nem chamando a API direto.
--  5. Painel de admin (só quem está em public.admins): gerar, listar,
--     revogar, desrevogar, contas pendentes e liberação manual.
--  6. Limpeza diária das contas pendentes há mais de 7 dias sem dados.
--
-- Nada aqui mexe em dados de jogadores nem em regra de jogo. As funções
-- e políticas que já existem continuam iguais: as novas travas só se
-- somam a elas.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Tabelas (esquema próprio, sem acesso para anon/authenticated)
-- ---------------------------------------------------------------------
create schema if not exists convite;
revoke all on schema convite from public, anon, authenticated;

create table convite.chaves (
  id          bigint generated always as identity primary key,
  codigo      text not null unique,                 -- ANIMA-XXXX-XXXX
  status      text not null default 'disponivel'
              check (status in ('disponivel', 'usada', 'revogada')),
  expira_em   timestamptz,                          -- vazio = não expira
  obs         text,                                 -- para quem foi entregue
  criada_em   timestamptz not null default now(),
  usada_por   uuid references auth.users(id) on delete set null,
  usada_em    timestamptz,
  usada_email text,                                 -- e-mail da conta no momento do uso
  revogada_em timestamptz
);
create index chaves_status_idx on convite.chaves (status);
create index chaves_usada_por_idx on convite.chaves (usada_por);

-- Só contas criadas depois deste sistema têm linha aqui.
-- Sem linha = conta antiga = entra sempre e nunca é afetada.
create table convite.contas (
  uid           uuid primary key references auth.users(id) on delete cascade,
  estado        text not null check (estado in ('pendente', 'liberada')),
  chave_id      bigint references convite.chaves(id) on delete set null,
  provedor      text,
  email         text,
  criada_em     timestamptz not null default now(),
  liberada_em   timestamptz,
  liberada_como text check (liberada_como in ('chave', 'manual'))
);
create index contas_estado_idx on convite.contas (estado, criada_em);
create index contas_chave_idx on convite.contas (chave_id);

-- Tentativas erradas: 'ip:<endereço>' ou 'uid:<conta>'
create table convite.tentativas (
  alvo          text primary key,
  erros         int not null default 0,
  ultima        timestamptz not null default now(),
  bloqueado_ate timestamptz
);

alter table convite.chaves     enable row level security;
alter table convite.contas     enable row level security;
alter table convite.tentativas enable row level security;
revoke all on all tables in schema convite from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. Funções internas (no esquema convite, ninguém chama pela API)
-- ---------------------------------------------------------------------

-- Estado da conta: anon | antiga | pendente | liberada | bloqueada
create or replace function convite.estado(u uuid)
returns text language sql stable security definer set search_path = '' as $$
  select case
    when u is null then 'anon'
    when c.uid is null then 'antiga'
    when c.estado = 'pendente' then 'pendente'
    when k.status = 'revogada' then 'bloqueada'
    else 'liberada' end
  from (select u as id) x
  left join convite.contas c on c.uid = x.id
  left join convite.chaves k on k.id = c.chave_id
$$;

-- Aceita "anima-7k3q-x9pd", "7K3QX9PD", com ou sem traços e espaços
create or replace function convite.norm(t text)
returns text language sql immutable set search_path = '' as $$
  select case
    when length(x) = 13 and left(x, 5) = 'ANIMA' then 'ANIMA-' || substr(x, 6, 4) || '-' || substr(x, 10, 4)
    when length(x) = 8 then 'ANIMA-' || substr(x, 1, 4) || '-' || substr(x, 5, 4)
    else null end
  from (select regexp_replace(upper(coalesce(t, '')), '[^A-Z0-9]', '', 'g') as x) s
$$;

-- Código aleatório sem 0/O, 1/I/L: 31 símbolos, 8 posições (~850 bilhões de combinações)
create or replace function convite.novo_codigo()
returns text language plpgsql volatile set search_path = '' as $$
declare
  a text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  s text := ''; b bytea; i int; v int;
begin
  while length(s) < 8 loop
    b := extensions.gen_random_bytes(16);
    for i in 0..15 loop
      v := get_byte(b, i);
      if v < 248 and length(s) < 8 then          -- 248 = 31*8: sem viés
        s := s || substr(a, 1 + (v % 31), 1);
      end if;
    end loop;
  end loop;
  return 'ANIMA-' || substr(s, 1, 4) || '-' || substr(s, 5, 4);
end $$;

-- Por que uma chave não serve (ou 'ok')
create or replace function convite.motivo(k convite.chaves)
returns text language sql stable set search_path = '' as $$
  select case
    when k.id is null then 'invalida'
    when k.status = 'revogada' then 'revogada'
    when k.status = 'usada' then 'usada'
    when k.expira_em is not null and k.expira_em <= now() then 'expirada'
    else 'ok' end
$$;

-- IP de quem chamou (cabeçalhos que a API repassa)
create or replace function convite.ip()
returns text language plpgsql stable set search_path = '' as $$
declare h json; v text;
begin
  begin
    h := nullif(current_setting('request.headers', true), '')::json;
  exception when others then h := null;
  end;
  if h is null then return null; end if;
  v := coalesce(h ->> 'cf-connecting-ip', h ->> 'x-real-ip', split_part(h ->> 'x-forwarded-for', ',', 1));
  return nullif(trim(v), '');
end $$;

-- Bloqueio: 5 erros seguidos = 24 horas sem poder tentar
create or replace function convite.bloqueado_ate(alvos text[])
returns timestamptz language sql stable security definer set search_path = '' as $$
  select max(t.bloqueado_ate) from convite.tentativas t
  where t.alvo = any(alvos) and t.bloqueado_ate > now()
$$;

create or replace function convite.erro(alvos text[])
returns void language plpgsql security definer set search_path = '' as $$
declare a text;
begin
  foreach a in array alvos loop
    insert into convite.tentativas as t (alvo, erros, ultima) values (a, 1, now())
    on conflict (alvo) do update set
      -- erro antigo (mais de 24 h) não conta: recomeça do 1
      erros  = case when t.ultima < now() - interval '24 hours' then 1 else t.erros + 1 end,
      ultima = now();
    update convite.tentativas
       set bloqueado_ate = now() + interval '24 hours', erros = 0
     where alvo = a and erros >= 5;
  end loop;
end $$;

create or replace function convite.acerto(alvos text[])
returns void language sql security definer set search_path = '' as $$
  delete from convite.tentativas where alvo = any(alvos) and (bloqueado_ate is null or bloqueado_ate <= now())
$$;

-- Derrubar / devolver o acesso de uma conta (dados do jogo ficam intactos)
create or replace function convite.derruba(u uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  -- o servidor de login recusa entrar e renovar a sessão enquanto banned_until estiver no futuro
  update auth.users set banned_until = now() + interval '100 years' where id = u;
  -- encerra todas as sessões abertas (o token de renovação morre junto)
  delete from auth.sessions where user_id = u;
  delete from auth.refresh_tokens where user_id = u::text;
  -- solta a marca de "aparelho ativo" (uma conta, um aparelho): ao desrevogar, a conta entra sem esperar 60 s
  delete from public.conta_sessao where uid = u;
end $$;

create or replace function convite.devolve(u uuid)
returns void language sql security definer set search_path = '' as $$
  update auth.users set banned_until = null where id = u
$$;

-- ---------------------------------------------------------------------
-- 3. Toda conta nova nasce pendente
-- ---------------------------------------------------------------------
create or replace function convite.nova_conta()
returns trigger language plpgsql security definer set search_path = '' as $$
declare prov text := coalesce(new.raw_app_meta_data ->> 'provider', '');
begin
  -- só login externo (Google e os que vierem). E-mail, telefone e convidado: recusado.
  if coalesce(new.is_anonymous, false) or prov in ('email', 'phone', 'anonymous') then
    raise exception 'cadastro_fechado'
      using errcode = '42501', detail = 'Contas novas só entram com Google e chave de convite.';
  end if;
  insert into convite.contas (uid, estado, provedor, email)
  values (new.id, 'pendente', nullif(prov, ''), new.email);
  return new;
end $$;

drop trigger if exists convite_nova_conta on auth.users;
create trigger convite_nova_conta
  after insert on auth.users
  for each row execute function convite.nova_conta();

-- ---------------------------------------------------------------------
-- 4. Funções que o jogo chama
-- ---------------------------------------------------------------------

-- Estado da minha conta (liberada na trava, para a tela saber o que mostrar)
create or replace function public.convite_minha()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare e text := convite.estado(auth.uid());
begin
  return jsonb_build_object('estado', e,
    'bloqueado_ate', convite.bloqueado_ate(array['uid:' || coalesce(auth.uid()::text, '-')]));
end $$;

-- Confere a chave ANTES do Google (tela de entrada). Não gasta a chave.
create or replace function public.convite_checar(p_codigo text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  -- sem IP nos cabeçalhos (não acontece na API do Supabase) cai num balde comum, nunca fica sem limite
  alvos text[] := array_remove(array['ip:' || coalesce(convite.ip(), '?'), case when auth.uid() is not null then 'uid:' || auth.uid() end], null);
  ate timestamptz; k convite.chaves; m text;
begin
  ate := convite.bloqueado_ate(alvos);
  if ate is not null then return jsonb_build_object('ok', false, 'motivo', 'bloqueado', 'ate', ate); end if;
  select * into k from convite.chaves where codigo = convite.norm(p_codigo);
  m := convite.motivo(k);
  if m <> 'ok' then
    perform convite.erro(alvos);
    return jsonb_build_object('ok', false, 'motivo', m, 'ate', convite.bloqueado_ate(alvos));
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- Usa a chave numa conta pendente (depois do Google). Atômico:
-- a linha da chave fica travada até o fim, então duas contas com a mesma
-- chave ao mesmo tempo: a segunda espera e recebe 'usada'.
create or replace function public.convite_usar(p_codigo text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  u uuid := auth.uid(); c convite.contas; k convite.chaves; m text; ate timestamptz;
  alvos text[];
begin
  if u is null then return jsonb_build_object('ok', false, 'motivo', 'sessao'); end if;
  select * into c from convite.contas where uid = u for update;
  if not found then return jsonb_build_object('ok', true, 'estado', 'antiga'); end if;
  if c.estado = 'liberada' then
    m := convite.estado(u);
    return jsonb_build_object('ok', m = 'liberada', 'estado', m, 'motivo', case when m = 'bloqueada' then 'bloqueada' end);
  end if;
  alvos := array['uid:' || u, 'ip:' || coalesce(convite.ip(), '?')];
  ate := convite.bloqueado_ate(alvos);
  if ate is not null then return jsonb_build_object('ok', false, 'motivo', 'bloqueado', 'ate', ate); end if;
  select * into k from convite.chaves where codigo = convite.norm(p_codigo) for update;
  m := convite.motivo(k);
  if m <> 'ok' then
    perform convite.erro(alvos);
    return jsonb_build_object('ok', false, 'motivo', m, 'ate', convite.bloqueado_ate(alvos));
  end if;
  update convite.chaves set status = 'usada', usada_por = u, usada_em = now(), usada_email = c.email where id = k.id;
  update convite.contas set estado = 'liberada', chave_id = k.id, liberada_em = now(), liberada_como = 'chave' where uid = u;
  perform convite.acerto(alvos);
  return jsonb_build_object('ok', true, 'estado', 'liberada');
end $$;

-- ---------------------------------------------------------------------
-- 5. Trava no servidor
-- ---------------------------------------------------------------------

-- true = esta sessão pode usar o jogo (sem login, conta antiga ou liberada)
create or replace function public.convite_ok()
returns boolean language sql stable security definer set search_path = '' as $$
  select convite.estado(auth.uid()) in ('anon', 'antiga', 'liberada')
$$;

-- Roda antes de toda chamada à API (tabelas e funções).
-- Conta pendente só chega a convite_minha, convite_usar e convite_checar; bloqueada, só a convite_minha.
create or replace function public.convite_trava()
returns void language plpgsql stable security definer set search_path = '' as $$
declare e text; p text;
begin
  if auth.uid() is null then return; end if;          -- sem login ou chave de serviço
  e := convite.estado(auth.uid());
  if e in ('antiga', 'liberada') then return; end if;
  p := coalesce(current_setting('request.path', true), '');
  if p ~ '/rpc/convite_minha$' then return; end if;
  if e = 'pendente' and p ~ '/rpc/convite_(usar|checar)$' then return; end if;
  if e = 'pendente' then
    raise exception 'conta_pendente' using errcode = '42501', hint = 'Use uma chave de convite para liberar a conta.';
  end if;
  raise exception 'conta_bloqueada' using errcode = '42501', hint = 'Esta conta foi bloqueada.';
end $$;

-- Política restritiva em todas as tabelas do jogo: soma-se às que existem
-- (o que elas já permitem continua igual para quem pode jogar).
-- Cobre também o tempo real, que não passa pela função acima.
do $$
declare t text;
begin
  foreach t in array array['admins','avisos','cfg','conta_sessao','docs','fila','fila_casual','kits_conta',
                           'kits_exclusivos','partida_conf','partidas','profiles','progresso','ranked',
                           'ranked_log','rk_bot','rk_pvp','termos_aceite'] loop
    execute format('drop policy if exists convite_trava on public.%I', t);
    execute format('create policy convite_trava on public.%I as restrictive for all to authenticated '
                   'using ((select public.convite_ok())) with check ((select public.convite_ok()))', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 6. Painel de admin (só quem está em public.admins)
-- ---------------------------------------------------------------------
create or replace function convite.exige_admin()
returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.admins a where a.uid = auth.uid()) then
    raise exception 'sem_permissao' using errcode = '42501';
  end if;
end $$;

create or replace function public.convite_admin_resumo()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform convite.exige_admin();
  return (select jsonb_build_object(
    'total', count(*),
    'disponiveis', count(*) filter (where status = 'disponivel' and (expira_em is null or expira_em > now())),
    'expiradas', count(*) filter (where status = 'disponivel' and expira_em <= now()),
    'usadas', count(*) filter (where status = 'usada'),
    'revogadas', count(*) filter (where status = 'revogada'),
    'pendentes', (select count(*) from convite.contas where estado = 'pendente'))
  from convite.chaves);
end $$;

create or replace function public.convite_admin_gerar(p_qtd int, p_dias int default null, p_obs text default null)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare n int := 0; cod text; lst text[] := '{}'; exp timestamptz;
begin
  perform convite.exige_admin();
  if p_qtd is null or p_qtd < 1 or p_qtd > 500 then raise exception 'quantidade de 1 a 500' using errcode = '22023'; end if;
  if p_dias is not null and (p_dias < 1 or p_dias > 3650) then raise exception 'validade de 1 a 3650 dias' using errcode = '22023'; end if;
  exp := case when p_dias is null then null else now() + make_interval(days => p_dias) end;
  while n < p_qtd loop
    cod := convite.novo_codigo();
    insert into convite.chaves (codigo, expira_em, obs) values (cod, exp, nullif(left(trim(p_obs), 200), ''))
    on conflict (codigo) do nothing;
    if found then n := n + 1; lst := lst || cod; end if;
  end loop;
  return jsonb_build_object('codigos', to_jsonb(lst), 'expira_em', exp);
end $$;

-- p_filtro: todas | disponiveis | usadas | revogadas | expiradas
create or replace function public.convite_admin_lista(p_filtro text default 'todas', p_busca text default '')
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare b text := lower(coalesce(trim(p_busca), ''));
begin
  perform convite.exige_admin();
  return coalesce((select jsonb_agg(r order by r.criada_em desc, r.codigo) from (
    select k.codigo, k.status, k.expira_em, k.obs, k.criada_em, k.usada_em, k.revogada_em,
           (k.status = 'disponivel' and k.expira_em <= now()) as expirada,
           k.usada_email as email, p.nick, k.usada_por as uid
      from convite.chaves k
      left join public.profiles p on p.uid = k.usada_por
     where (p_filtro = 'todas'
         or (p_filtro = 'disponiveis' and k.status = 'disponivel' and (k.expira_em is null or k.expira_em > now()))
         or (p_filtro = 'expiradas' and k.status = 'disponivel' and k.expira_em <= now())
         or (p_filtro = 'usadas' and k.status = 'usada')
         or (p_filtro = 'revogadas' and k.status = 'revogada'))
       and (b = '' or lower(k.codigo) like '%' || b || '%' or lower(coalesce(k.obs, '')) like '%' || b || '%'
            or lower(coalesce(k.usada_email, '')) like '%' || b || '%' or lower(coalesce(p.nick, '')) like '%' || b || '%')
     limit 5000) r), '[]'::jsonb);
end $$;

create or replace function public.convite_admin_revogar(p_codigo text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare k convite.chaves; derrubou boolean := false;
begin
  perform convite.exige_admin();
  select * into k from convite.chaves where codigo = convite.norm(p_codigo) for update;
  if not found then return jsonb_build_object('ok', false, 'motivo', 'invalida'); end if;
  if k.status = 'revogada' then return jsonb_build_object('ok', true, 'ja', true); end if;
  update convite.chaves set status = 'revogada', revogada_em = now() where id = k.id;
  if k.usada_por is not null and exists (select 1 from convite.contas c where c.uid = k.usada_por and c.chave_id = k.id) then
    perform convite.derruba(k.usada_por);
    derrubou := true;
  end if;
  return jsonb_build_object('ok', true, 'derrubou', derrubou);
end $$;

create or replace function public.convite_admin_desrevogar(p_codigo text)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare k convite.chaves; volta boolean := false;
begin
  perform convite.exige_admin();
  select * into k from convite.chaves where codigo = convite.norm(p_codigo) for update;
  if not found then return jsonb_build_object('ok', false, 'motivo', 'invalida'); end if;
  if k.status <> 'revogada' then return jsonb_build_object('ok', true, 'ja', true); end if;
  update convite.chaves set status = case when usada_por is null then 'disponivel' else 'usada' end, revogada_em = null
   where id = k.id;
  if k.usada_por is not null and exists (select 1 from convite.contas c where c.uid = k.usada_por and c.chave_id = k.id) then
    perform convite.devolve(k.usada_por);
    volta := true;
  end if;
  return jsonb_build_object('ok', true, 'voltou', volta);
end $$;

create or replace function public.convite_admin_pendentes()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform convite.exige_admin();
  return coalesce((select jsonb_agg(jsonb_build_object('uid', c.uid, 'email', c.email, 'provedor', c.provedor,
                                                       'criada_em', c.criada_em) order by c.criada_em desc)
                     from convite.contas c where c.estado = 'pendente'), '[]'::jsonb);
end $$;

create or replace function public.convite_admin_liberar(p_uid uuid)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  perform convite.exige_admin();
  update convite.contas set estado = 'liberada', liberada_em = now(), liberada_como = 'manual'
   where uid = p_uid and estado = 'pendente';
  return jsonb_build_object('ok', found);
end $$;

-- ---------------------------------------------------------------------
-- 7. Limpeza: conta pendente há mais de 7 dias, sem nenhum dado de jogo
-- ---------------------------------------------------------------------
create or replace function convite.limpa_pendentes()
returns int language plpgsql volatile security definer set search_path = '' as $$
declare n int;
begin
  delete from auth.users u
   using convite.contas c
   where c.uid = u.id and c.estado = 'pendente' and c.criada_em < now() - interval '7 days'
     and not exists (select 1 from public.profiles x where x.uid = u.id)
     and not exists (select 1 from public.progresso x where x.uid = u.id)
     and not exists (select 1 from public.ranked x where x.uid = u.id)
     and not exists (select 1 from public.partidas x where x.uid = u.id)
     and not exists (select 1 from public.docs x where x.owner = u.id);
  get diagnostics n = row_count;
  delete from convite.tentativas where ultima < now() - interval '2 days' and (bloqueado_ate is null or bloqueado_ate < now());
  return n;
end $$;

select cron.schedule('convite-limpa-pendentes', '41 6 * * *', 'select convite.limpa_pendentes()');

-- ---------------------------------------------------------------------
-- 8. Quem pode chamar o quê
-- ---------------------------------------------------------------------
revoke all on all functions in schema convite from public, anon, authenticated;
revoke all on function public.convite_minha(), public.convite_checar(text), public.convite_usar(text),
  public.convite_ok(), public.convite_trava(), public.convite_admin_resumo(),
  public.convite_admin_gerar(int, int, text), public.convite_admin_lista(text, text),
  public.convite_admin_revogar(text), public.convite_admin_desrevogar(text),
  public.convite_admin_pendentes(), public.convite_admin_liberar(uuid) from public, anon, authenticated;
grant execute on function public.convite_checar(text) to anon, authenticated;
grant execute on function public.convite_minha(), public.convite_usar(text), public.convite_ok(),
  public.convite_admin_resumo(), public.convite_admin_gerar(int, int, text), public.convite_admin_lista(text, text),
  public.convite_admin_revogar(text), public.convite_admin_desrevogar(text),
  public.convite_admin_pendentes(), public.convite_admin_liberar(uuid) to authenticated;
-- a trava roda com o papel da requisição (anon/authenticated)
grant execute on function public.convite_trava() to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- 9. Liga a trava em toda chamada da API (PostgREST)
-- ---------------------------------------------------------------------
alter role authenticator set pgrst.db_pre_request = 'public.convite_trava';
notify pgrst, 'reload config';

commit;

-- =====================================================================
-- Para desfazer tudo (não apaga conta nenhuma; as contas novas voltam
-- a entrar sem chave):
--
--   begin;
--   alter role authenticator reset pgrst.db_pre_request;
--   notify pgrst, 'reload config';
--   drop trigger if exists convite_nova_conta on auth.users;
--   do $$ declare t text; begin
--     foreach t in array array['admins','avisos','cfg','conta_sessao','docs','fila','fila_casual','kits_conta',
--       'kits_exclusivos','partida_conf','partidas','profiles','progresso','ranked','ranked_log','rk_bot','rk_pvp','termos_aceite']
--     loop execute format('drop policy if exists convite_trava on public.%I', t); end loop; end $$;
--   select cron.unschedule('convite-limpa-pendentes');
--   update auth.users set banned_until = null where id in (select usada_por from convite.chaves where status = 'revogada');
--   drop function if exists public.convite_minha(), public.convite_checar(text), public.convite_usar(text),
--     public.convite_ok(), public.convite_trava(), public.convite_admin_resumo(),
--     public.convite_admin_gerar(int, int, text), public.convite_admin_lista(text, text),
--     public.convite_admin_revogar(text), public.convite_admin_desrevogar(text),
--     public.convite_admin_pendentes(), public.convite_admin_liberar(uuid);
--   drop schema convite cascade;
--   commit;
-- =====================================================================
