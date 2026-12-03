# Introdução dublada da Mikasa (03/12/2026): liga o vídeo japonês ZAV.mikps à versão brasileira no DUBBR
import sys
f=sys.argv[1];s=open(f,encoding='utf-8').read()
a=' "/_blob/4169bd75dc3dc942a6958bab8a866b4f":"/_blob/4169bd75dc3dc942a6958bab8a866b4f"};'
assert s.count(a)==1
s=s.replace(a,' "/_blob/4169bd75dc3dc942a6958bab8a866b4f":"/_blob/4169bd75dc3dc942a6958bab8a866b4f",\n /* Mikasa — introdução */ "/_blob/38aa715eca088c56c6a6fd9aea53b9bd":"/_blob/923483b4cbf8443386888091b2e73526"};')
open(f,'w',encoding='utf-8').write(s);print('ok',len(s.encode()))
