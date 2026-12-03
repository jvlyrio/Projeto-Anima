import json,re,sys
F='/root/.claude/projects/-home-claude/1d4542bb-4b2f-53dd-b4c5-03f8ae0cbb61.jsonl'
res={}
for ln in open(F):
    try: o=json.loads(ln)
    except: continue
    m=o.get('message',{}); c=m.get('content')
    if not isinstance(c,list): continue
    for b in c:
        if b.get('type')!='tool_result': continue
        t=b.get('content')
        if isinstance(t,list): t=''.join(x.get('text','') for x in t if isinstance(x,dict))
        if not isinstance(t,str) or 'untrusted-data' not in t: continue
        try: r=json.loads(t)['result']
        except Exception: continue
        mm=re.search(r'<untrusted-data-[^>]+>\n(.*)\n</untrusted-data',r,re.S)
        if not mm: continue
        try: arr=json.loads(mm.group(1))
        except Exception: continue
        if not arr: continue
        a=arr[0]
        if 'lote' in a: res[a['lote']]=a
        elif 'ddl' in a: res['T']=a
for k in res: print(k, {x:len(str(v)) for x,v in res[k].items()})
json.dump(res,open('prod.json','w'))
