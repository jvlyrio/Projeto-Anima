# -*- coding: utf-8 -*-
"""Telas de premio: o titulo escrito na miniatura nao quebrava linha e empurrava a lista para fora da caixa
(no celular a caixa ganhava rolagem para o lado)."""
import sys
for F in sys.argv[1:]:
    s=open(F,encoding='utf-8').read()
    for a,b in [(".cqpl{list-style:none;margin:12px 16px 0;padding:0;display:grid;gap:8px;text-align:left}",
                 ".cqpl{list-style:none;margin:12px 16px 0;padding:0;display:grid;grid-template-columns:minmax(0,1fr);gap:8px;text-align:left}"),
                (".cqpvt{width:auto;min-width:54px;padding:0 4px}",".cqpvt{width:auto;min-width:54px;max-width:36%;padding:0 4px}"),
                (".cqpvt i{font:italic 600 14px/1.2 Georgia,serif;color:#5a3a1a;white-space:nowrap}",
                 ".cqpvt i{font:italic 600 14px/1.2 Georgia,serif;color:#5a3a1a;text-align:center}")]:
        assert s.count(a)==1,(F,a[:30]); s=s.replace(a,b)
    open(F,'w',encoding='utf-8').write(s); print('ok',F)
