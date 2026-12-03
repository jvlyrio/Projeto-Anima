# -*- coding: utf-8 -*-
"""Desafios do mês: painel no lobby da ranqueada, página do personagem em destaque, aviso de mês completo,
perfil, títulos e molduras mensais no Personalizar, ficha do personagem e painel de admin.
Roda depois de aplicar_pve_ui.py (usa o módulo dos Desafios)."""
import sys,re
F=sys.argv[1]
s=open(F,encoding='utf-8').read()
def troca(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
UI='/* ===== Desafios do mês ===== */\n'+re.sub(r'/\*.*?\*/\n?','',open('pm_ui.js',encoding='utf-8').read(),flags=re.S)
CSS=re.sub(r'/\*.*?\*/\n?','',open('pm_ui.css',encoding='utf-8').read(),flags=re.S)
# CSS junto do CSS das Conquistas
troca('body.ph .cqab,body.php .cqab{padding:6px 16px 6px 12px;font-size:13px}','body.ph .cqab,body.php .cqab{padding:6px 16px 6px 12px;font-size:13px}'+CSS)
# lobby: item novo na coluna de modos, painel no meio e o subtítulo com o contador
troca(' ["mx","Rank de Maestria","Os mestres de cada personagem","ui_mxrk"]];',
      ' ["mx","Rank de Maestria","Os mestres de cada personagem","ui_mxrk"],\n ["pm","Desafios do mês","Personagens em destaque","dsf_pers"]];')
troca(':k=="casual"&&!ctLiberado("ecos")?"Desbloqueia no nível "+CTCFG.ecos:d)+"</small></span>");',
      ':k=="casual"&&!ctLiberado("ecos")?"Desbloqueia no nível "+CTCFG.ecos:k=="pm"?pmSub(d):d)+"</small></span>");b.dataset.k=k;')
troca(' if(LBM=="top"||LBM=="hist"||LBM=="mx"){\n  const pan=mk("div","lbpan");\n  pan.append(LBM=="top"?rkPainelTop(st,showLobby):LBM=="mx"?mxPainelRank():rkPainelHist(st,showLobby));',
      ' if(LBM=="top"||LBM=="hist"||LBM=="mx"||LBM=="pm"){\n  const pan=mk("div","lbpan");\n  pan.append(LBM=="pm"?pmPainel():LBM=="top"?rkPainelTop(st,showLobby):LBM=="mx"?mxPainelRank():rkPainelHist(st,showLobby));')
# moldura do mês: a arte que o dono mandar (sem arte: a padrão)
troca('const pfMoSrc=mo=>!cqEhItem(mo)&&PFTEMA[mo]?IMG["pfm_"+mo]:IMG.pf_mold;',
      'const pfMoSrc=mo=>(typeof pmMoArte=="function"&&pmMoArte(mo))||(typeof t1MoArte=="function"&&t1MoArte(mo))||(!cqEhItem(mo)&&PFTEMA[mo]?IMG["pfm_"+mo]:IMG.pf_mold);')
# módulo depois dos encaixes dos Desafios
troca('{const _ap=cqAdmPainel;cqAdmPainel=function(d){const r=_ap.apply(this,arguments);try{pvAdmPainel(d)}catch(e){}return r}}\n',
      '{const _ap=cqAdmPainel;cqAdmPainel=function(d){const r=_ap.apply(this,arguments);try{pvAdmPainel(d)}catch(e){}return r}}\n'+UI)
open(F,'w',encoding='utf-8').write(s)
print('ok')
