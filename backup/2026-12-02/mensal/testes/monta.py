import json,re
P=json.load(open('prod.json'))
ddl=P['T']['ddl']
out=['create sequence public.avisos_id_seq;']
acl=[]
for l in ddl.split('\n'):
    if l.startswith('create policy convite_trava'): continue
    if l.startswith('-- acl '):
        m=re.match(r'-- acl (\w+): \{(.*)\}',l); t=m.group(1)
        acl.append(f'revoke all on public.{t} from anon, authenticated, service_role;')
        for it in m.group(2).split(','):
            who,priv=it.split('=',1); priv=priv.split('/')[0]
            if who in ('postgres',''): continue
            mp={'a':'insert','r':'select','w':'update','d':'delete','D':'truncate','x':'references','t':'trigger','m':'maintain'}
            ps=[mp[c] for c in priv if c in mp and c!='m']
            if ps: acl.append(f'grant {", ".join(ps)} on public.{t} to {who};')
        continue
    out.append(l)
out.append("alter sequence public.avisos_id_seq owned by public.avisos.id;")
out+=acl
open('01_tabelas.sql','w').write('\n'.join(out)+'\n')
fs=P['F1']['d']+'\n'+P['F2']['d']+'\n'+P['F3']['d']
# separa cada função; tira as convite_* (o SQL das chaves cria)
partes=re.split(r'(?=CREATE OR REPLACE FUNCTION )',fs)
keep=[p for p in partes if p.strip() and not re.match(r'CREATE OR REPLACE FUNCTION public\.convite_',p)]
print('funções', len([p for p in partes if p.strip()]), 'mantidas', len(keep))
open('03_funcoes.sql','w').write('set check_function_bodies = off;\n'+'\n'.join(keep))
G=P['G']; o=[G['trg']]
o.append("revoke execute on all functions in schema public from public, anon, authenticated;")
for l in G['acl'].split('\n'):
    m=re.match(r'(\w+)\((.*)\): \{(.*)\}$',l)
    if not m or m.group(1).startswith('convite_'): continue
    sig=re.sub(r'\bOUT [^,]*(,\s*)?','',m.group(2)).strip().rstrip(',')
    sig=re.sub(r'\b(p_?\w*|[a-z]\w*) (?=(integer|text|jsonb|uuid|bigint|boolean|double precision|ranked|docs|timestamp|text\[\]))','',sig)
    for it in m.group(3).split(','):
        who=it.split('=')[0]
        if who=='': who='public'
        if who in ('postgres',): continue
        o.append(f'grant execute on function public.{m.group(1)}({sig}) to {who};')
o.append(f"insert into public.cfg(chave, valor) values {G['cfg']};")
o.append(f"insert into public.kits_exclusivos(kit, nome) values {G['kits']};")
open('04_gatilhos_cfg_grants.sql','w').write('\n'.join(o)+'\n')
