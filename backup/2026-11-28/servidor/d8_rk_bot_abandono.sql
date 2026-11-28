-- ===== Ranqueada contra bot: fugir no meio vira derrota (28/11/2026) =====
-- So vale com o modo servidor ligado (prog_estrito = on). Antes disso nada muda.
-- 1. A cada 5 minutos, partida contra bot aberta pelo servidor (rk_bot) que passou de rk_fuga_min minutos
--    sem resultado entra como derrota forcada (rk_aplica_em ... forcada = true).
-- 2. Se depois chegar a vitoria conferida dessa partida (ou, sem conferencia, a vitoria declarada) e nada
--    mais entrou depois na ranqueada, a derrota forcada e desfeita e a vitoria entra.
-- 3. Derrota declarada nao precisa de conferencia (desistir no draft continua contando derrota).
-- 4. Empate fecha a partida sem pontos (rk_bot_empate), para nao virar derrota por abandono.
insert into public.cfg(chave, valor) values ('rk_fuga_min', '90') on conflict (chave) do nothing;
alter table public.rk_bot add column if not exists fim timestamptz;
-- as partidas abertas antes disto (testes) ficam fechadas, para nao virarem derrota de uma vez
update public.rk_bot set fim = now() where fim is null;

create or replace function public.rk_bot_fugas() returns int
language plpgsql security definer set search_path to 'public' as $$
declare b public.rk_bot; n int := 0; lim int := public.prog_cfg('rk_fuga_min', 90);
begin
  if not public.prog_estrito() then return 0; end if;
  for b in select * from public.rk_bot k
     where k.fim is null and k.inicio < now() - make_interval(mins => lim)
       and public.rk_season(k.inicio) = public.rk_season()
       and not exists (select 1 from public.ranked_log g where g.uid = k.uid and g.partida = k.partida)
     order by k.inicio limit 200 for update skip locked
  loop
    perform public.rk_aplica_em(b.uid, b.partida, false, b.mmr, true);
    update public.rk_bot set fim = now() where partida = b.partida;
    update public.partidas set fim = now(), res = 'd', xp = 0, nota = 'abandono'
      where uid = b.uid and id = b.partida and fim is null;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.rk_bot_fugas() from public, anon, authenticated;

-- empate contra bot: fecha a partida sem mexer nos pontos
create or replace function public.rk_bot_empate(p_partida text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); b public.rk_bot; cf public.partida_conf;
begin
  if u is null then raise exception 'sem sessao' using errcode = '42501'; end if;
  if not public.conta_real() then raise exception 'entre com o Google' using errcode = '42501'; end if;
  select * into b from public.rk_bot where partida = p_partida and uid = u;
  if not found then return jsonb_build_object('ok', false, 'motivo', 'sem_inicio'); end if;
  if exists (select 1 from public.ranked_log where uid = u and partida = p_partida) then
    return jsonb_build_object('ok', false, 'motivo', 'repetida');
  end if;
  if public.conf_ligada() then
    select * into cf from public.partida_conf where partida = p_partida and uid = u;
    if not (cf.ok is true and cf.res = 'e') then
      return jsonb_build_object('ok', false, 'motivo', case when cf.partida is null then 'sem_conferencia' else 'conferencia' end);
    end if;
  end if;
  update public.rk_bot set fim = now() where partida = p_partida and fim is null;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.rk_bot_empate(text) from public, anon;
grant execute on function public.rk_bot_empate(text) to authenticated;

do $$
declare d text;
begin
  d := pg_get_functiondef('public.rk_resultado(text,boolean,double precision)'::regprocedure);
  -- derrota forcada por abandono: a vitoria conferida que chega depois desfaz (se nada mais entrou depois)
  d := replace(d, $x$    return jsonb_build_object('repetida', true, 'st', to_jsonb(r));
  end if;
  if (xok and u <> x.a$x$, $x$    if bok and g0.forcada and not g0.conflito then
      select * into cf from public.partida_conf where partida = p_partida and uid = u;
      if ((public.conf_ligada() and cf.ok is true and cf.res = 'v') or (not public.conf_ligada() and venceu))
         and not exists (select 1 from public.ranked_log y where y.uid = u and y.at > g0.at) then
        perform public.rk_desfaz(u, p_partida);
        delete from public.ranked_log where uid = u and partida = p_partida;
        update public.partidas set fim = null, res = null, nota = null where uid = u and id = p_partida and nota = 'abandono';
        select * into r from public.ranked where uid = u for update;
      else
        return jsonb_build_object('repetida', true, 'recusada', true, 'motivo', 'abandono', 'st', to_jsonb(r));
      end if;
    else
      return jsonb_build_object('repetida', true, 'st', to_jsonb(r));
    end if;
  end if;
  if (xok and u <> x.a$x$);
  -- derrota declarada nao precisa de conferencia; empate conferido nao mexe nos pontos
  d := replace(d, $x$    select * into cf from public.partida_conf where partida = p_partida and uid = u;
    if not found or not cf.ok then
      return jsonb_build_object('repetida', true, 'recusada', true,
        'motivo', case when found then 'conferencia' else 'sem_conferencia' end, 'st', to_jsonb(r));
    end if;
    venceu := cf.res = 'v';$x$, $x$    select * into cf from public.partida_conf where partida = p_partida and uid = u;
    if cf.ok is true and cf.res = 'e' then
      update public.rk_bot set fim = now() where partida = p_partida and fim is null;
      return jsonb_build_object('repetida', true, 'recusada', true, 'motivo', 'empate', 'st', to_jsonb(r));
    elsif cf.ok is true then
      venceu := cf.res = 'v';
    elsif venceu then
      return jsonb_build_object('repetida', true, 'recusada', true,
        'motivo', case when cf.partida is null then 'sem_conferencia' else 'conferencia' end, 'st', to_jsonb(r));
    end if;$x$);
  -- a partida contra bot que recebeu resultado fica fechada (nao vira abandono)
  d := replace(d, $x$  insert into public.ranked_log(uid, partida, venceu, pts, antes)
  values (u, p_partida, venceu, (rel->>'pts')::int, to_jsonb(r));$x$, $x$  insert into public.ranked_log(uid, partida, venceu, pts, antes)
  values (u, p_partida, venceu, (rel->>'pts')::int, to_jsonb(r));
  if bok then update public.rk_bot set fim = now() where partida = p_partida and fim is null; end if;$x$);
  if position($x$'motivo', 'abandono'$x$ in d) = 0 or position($x$'motivo', 'empate'$x$ in d) = 0
     or position('if bok then update public.rk_bot set fim' in d) = 0 then
    raise exception 'rk_resultado: trecho nao encontrado';
  end if;
  execute d;
end $$;

select cron.schedule('rk-bot-fugas', '*/5 * * * *', 'select public.rk_bot_fugas()');

-- ===== Correcao aplicada logo depois (migracao rk_bot_abandono_ordem) =====
-- duas derrotas por abandono na mesma varredura ficavam com o mesmo horario; desfazer uma apagava a outra.
-- rk_bot_fugas passa a gravar clock_timestamp() em ranked_log.at depois de cada derrota, e rk_resultado so desfaz
-- quando nenhuma outra partida tem horario igual ou depois:
--   and not exists (select 1 from public.ranked_log y where y.uid = u and y.partida <> p_partida and y.at >= g0.at)
