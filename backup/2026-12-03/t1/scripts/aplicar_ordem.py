#!/usr/bin/env python3
"""v690 -> v691: começo da partida com diálogo.

Ordem: vídeos de introdução -> Black ("Que comece a batalha!") -> falas dos
personagens -> a partida começa. Da fala do Black até o fim da última fala
ninguém joga: habilidades apagadas, sem Encerrar turno/Desfazer, sem clique nas
passivas da Sakura e do Boujack, relógio parado e bot esperando (holdT).
Só tela: nada muda nas regras nem na conferência (o motor da Edge não passa
por aqui).
"""
import sys

src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding="utf8").read()


def troca(velho, novo, n=1):
    global s
    c = s.count(velho)
    if c != n:
        sys.exit("esperava %d ocorrência(s), achei %d: %r" % (n, c, velho[:90]))
    s = s.replace(velho, novo)


# 1) estado da trava junto do estado do diálogo
troca('const FALS={on:0,k:null,tm:[],h:null};',
      'const FALS={on:0,k:null,tm:[],h:null,tr:0,trk:null,ate:0,iv:0};\n'
      '/* começo da partida com diálogo: da fala do Black até a última fala ninguém joga.\n'
      '   O relógio fica parado e o bot espera (holdT); as habilidades ficam apagadas.\n'
      '   Limite de segurança: 25 s até a primeira fala e 30 s depois dela. */\n'
      'const FALTINI=25000,FALTDLG=30000;\n'
      'function falTrava(){return !!(FALS.tr&&!G.sim&&FALS.trk===falChave()&&Date.now()<FALS.ate&&G.scr=="p"&&G.win==null)}\n'
      'function falTravaLiga(k){FALS.tr=1;FALS.trk=k;FALS.ate=Date.now()+FALTINI;try{clearInterval(FALS.iv)}catch(e){}\n'
      ' const segura=()=>{if(falTrava()){G.holdT=Math.max(G.holdT||0,Date.now()+700);return}falTravaFim()};\n'
      ' segura();FALS.iv=setInterval(segura,200);setTimeout(()=>{try{if(falTrava())render()}catch(e){}},0)}\n'
      'function falTravaFim(semTela){if(!FALS.tr)return;FALS.tr=0;try{clearInterval(FALS.iv)}catch(e){}FALS.iv=0;\n'
      ' if(semTela||G.sim||G.scr!="p"||G.win!=null)return;try{render()}catch(e){}try{if(typeof botPlay=="function")botPlay()}catch(e){}}')

# 2) sair da partida desliga a trava sem redesenhar
troca('function falIniPara(){FALS.on=0;',
      'function falIniPara(){falTravaFim(1);FALS.on=0;')

# 3) a trava começa quando o diálogo é escolhido (junto da fala do Black)
troca('const D=falEscolhe();G._falK=k;if(!D)return;if(fixa)falVisto(k,1);',
      'const D=falEscolhe();G._falK=k;if(!D)return;if(fixa)falVisto(k,1);falTravaLiga(k);')
troca('if(falChave()!==k||G.scr!="p"||G.win!=null)return;FALS.on=1;balVigia();falToca(D,0,k)};',
      'if(falChave()!==k||G.scr!="p"||G.win!=null){if(FALS.trk===k)falTravaFim(1);return}FALS.on=1;FALS.ate=Date.now()+FALTDLG;balVigia();falToca(D,0,k)};')

# 4) e acaba depois da última fala
troca('function falToca(D,n,k){if(!FALS.on||falChave()!==k)return;if(n>=D.falas.length){FALS.on=0;return}',
      'function falToca(D,n,k){if(!FALS.on||falChave()!==k)return;if(n>=D.falas.length){FALS.on=0;falTravaFim();return}')

# 4b) voltar ao menu desliga a trava na hora, mesmo antes da primeira fala
troca('try{if(FALS.on||balAtivos.size)falIniPara()}catch(e){}',
      'try{if(FALS.on||FALS.tr||balAtivos.size)falIniPara()}catch(e){}')

# 5) escolher habilidade
troca('function pick(u,i){if(G.online&&G.me<0)return;',
      'function pick(u,i){if(G.online&&G.me<0)return;if(falTrava())return;')

# 6) habilidades apagadas enquanto a trava vale (só a aparência; ok() não muda)
troca('im=mk("img","ic"+(qd?" q on":ok(u,i)?" on":" off"));',
      'im=mk("img","ic"+(qd?" q on":ok(u,i)&&!falTrava()?" on":" off"));')

# 7) passivas clicáveis (Boujack e Sakura)
troca('(!G.online||G.me===u.s)&&G.win==null){pwr.classList.add("bjc");',
      '(!G.online||G.me===u.s)&&G.win==null&&!falTrava()){pwr.classList.add("bjc");', 2)

# 8) Encerrar turno, Prever turno e Desfazer
troca('if(!(G.bot&&G.cur==1)&&!(G.online&&(G.cur!==G.me||O.sending||O.retry))){const d=mk("button","g","↩ Desfazer")',
      'if(!(G.bot&&G.cur==1)&&!(G.online&&(G.cur!==G.me||O.sending||O.retry))&&!falTrava()){const d=mk("button","g","↩ Desfazer")')

open(dst, "w", encoding="utf8").write(s)
print("ok", len(s.encode("utf8")), "bytes")
