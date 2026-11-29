-- ===== Kits exclusivos (29/11/2026): Streamersario para o dono e o Neemeses =====
-- kits_exclusivos: os kits que so algumas contas tem. kits_conta: quem tem.
-- O kit chega por um aviso (avisos.kit) com o botao Resgatar: aviso_lido grava em kits_conta.
-- docs_kits_t: se o perfil publicado (players/, pres/ e o proprio membro numa sala) usa um kit
-- exclusivo que a conta nao tem, o servidor troca pelo padrao.
create table if not exists public.kits_exclusivos(kit text primary key, nome text not null);
insert into public.kits_exclusivos(kit, nome) values ('streamer', 'Streamersário') on conflict (kit) do nothing;
create table if not exists public.kits_conta(
  uid uuid not null references auth.users(id) on delete cascade,
  kit text not null references public.kits_exclusivos(kit),
  at timestamptz not null default now(),
  primary key (uid, kit));
alter table public.kits_exclusivos enable row level security;
alter table public.kits_conta enable row level security;
revoke all on public.kits_exclusivos from anon, authenticated;
revoke all on public.kits_conta from anon, authenticated;

create or replace function public.kits_meus() returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(kit order by kit), '[]'::jsonb) from public.kits_conta where uid = auth.uid()
$$;
revoke all on function public.kits_meus() from public, anon;
grant execute on function public.kits_meus() to authenticated;

alter table public.avisos add column if not exists kit text references public.kits_exclusivos(kit);

create or replace function public.avisos_meus() returns jsonb
language sql security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id',id,'titulo',titulo,'texto',texto,'pts',pts,'kit',kit) order by id),'[]'::jsonb)
  from public.avisos where uid = auth.uid() and lido is null;
$$;

-- aviso_lido: o aviso com kit entrega o kit (uma vez so)
do $$
declare d text;
begin
  d := pg_get_functiondef('public.aviso_lido(bigint)'::regprocedure);
  if position('kits_conta' in d) > 0 then return; end if;
  d := replace(d, $x$  update public.avisos set lido = now() where id = p_id;$x$,
                  $x$  update public.avisos set lido = now() where id = p_id;
  if a.kit is not null then
    insert into public.kits_conta(uid, kit) values (u, a.kit) on conflict do nothing;
  end if;$x$);
  if position('insert into public.kits_conta' in d) = 0 then raise exception 'aviso_lido: trecho nao encontrado'; end if;
  execute d;
end $$;

-- tira do perfil publicado o kit exclusivo que a conta nao tem
create or replace function public.kit_limpa_pf(pf jsonb, u uuid) returns jsonb
language plpgsql stable security definer set search_path to 'public' as $$
declare k text; v text; r jsonb := pf;
begin
  if pf is null or jsonb_typeof(pf) <> 'object' then return pf; end if;
  foreach k in array array['ba','mo','fu'] loop
    v := pf->>k;
    continue when v is null or v = '';
    if k = 'fu' and v like 'bg\_%' then v := substr(v, 4); end if;
    if exists (select 1 from public.kits_exclusivos e where e.kit = v)
       and not exists (select 1 from public.kits_conta c where c.uid = u and c.kit = v) then
      r := r || jsonb_build_object(k, case when k = 'mo' then 'pad' else '' end);
    end if;
  end loop;
  return r;
end $$;
revoke all on function public.kit_limpa_pf(jsonb, uuid) from public, anon, authenticated;

create or replace function public.docs_kits() returns trigger
language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); mk text;
begin
  if u is null or new.data is null or jsonb_typeof(new.data) <> 'object' then return new; end if;
  if new.path ~ '^(players|pres)/' then
    if jsonb_typeof(new.data->'pf') = 'object' then
      new.data := jsonb_set(new.data, '{pf}', public.kit_limpa_pf(new.data->'pf', u));
    end if;
  elsif new.path ~ '^rooms/' and jsonb_typeof(new.data->'mem') = 'object' then
    foreach mk in array array['m_' || u::text, 'm_' || replace(u::text, '-', '_')] loop
      if jsonb_typeof(new.data->'mem'->mk->'pf') = 'object' then
        new.data := jsonb_set(new.data, array['mem', mk, 'pf'], public.kit_limpa_pf(new.data->'mem'->mk->'pf', u));
      end if;
    end loop;
  end if;
  return new;
end $$;
drop trigger if exists docs_kits_t on public.docs;
create trigger docs_kits_t before insert or update on public.docs for each row execute function public.docs_kits();
