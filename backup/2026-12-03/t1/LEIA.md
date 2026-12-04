# Backup 03/12/2026: molduras e bordas da Temporada 1 (link de teste v673)

- `antes_t1.html`: o arquivo de antes (v671, md5 71143eef…).
- `z-arena.html`: o arquivo novo (v672, md5 fded7444…).
- `scripts/`: como o arquivo foi montado. `reconstroi_pm.sh` parte de `backups/antes_desafios.html` e aplica, em ordem: motor e telas dos Desafios, espaço, Desafios do mês e `aplicar_t1_ui.py` (Temporada 1).
- `scripts/t1_demo.js`: demonstração do link de teste (no link: `/_blob/11dfdea9d98f00003074007d9aab23e2`). O site nunca carrega.
- `molduras_t1/`: as 8 molduras dos Desafios em 384 px (arte do dono, reduzida de 1254 px).
- `testes/`: SQL (réplica local), telas (réplica local), demonstração e desfazer.

O SQL (Conquistas e Desafios) e a Edge Function não ficam no GitHub.

## v673: borda do personagem
- `antes_bordas.html`: a v672. `z-arena.html` agora é a v673.
- `bordas_t1/`: bordas em 540×675 (as 8 dos Desafios reduzidas de 1080×1350; a da ranqueada etapa 7 com brilho e raios; brilho das etapas 3 a 6; raios da 6). `ids.txt` liga cada arquivo ao /_blob do link de teste.
- Demonstração nova: `/_blob/98386b877d7d0993db5330b2a19ccf05`.

## v674: bases das bordas 1 a 6
- `antes_bases16.html`: a v673. Bases pfc_t1_1..6 do dono em `bordas_t1/` (ids no `ids.txt`).

## v675: etapa = rank atual (sobe e desce)
- `antes_rank_atual.html`: a v674. Demonstração nova: `/_blob/2b5dfa8fdb76d8bd0279b66bf6eaa356`.

## v676: 16 ícones (138 px) e moldura Monarca
- `antes_icones_monarca.html`: a v675. `icones_138/` com os nomes do comando e os /_blob (ids.txt). pfm_t1_7 /_blob/c6cc30f317c479945e3f09d0ce3fd52f.

## v677: banner de novidade (Desafios e Temporada 1)
- `antes_banner_t1.html`: a v676. FEAT "t1desafios" no t1_ui.js; bnBuild põe depois das notas do patch.

## v678: verificação geral antes da Postagem 19
- `antes_verificacao.html`: a v677. `z-arena.html` agora é a v678.
- Correções na tela do narrador (só visual): as cartas diminuem até caber na altura da tela (celular deitado e PC de 720 a 768 px de altura com borda), espaço entre cartas com borda para elas não se encostarem e não cobrirem o nome do jogador, e prefers-reduced-motion para os raios 2 e 3 também (`scripts/t1_ui.js`, `scripts/t1_ui.css`).
- `testes/verificacao/`: servidor (verif_sql.js), narrador (narr_t.js), imagens (img_t.js), modos antigos (smoke_t.js), combate antes x depois (igual2.js), console e rede (net_t.js), tempo de abertura (tempo_t.js) e as baterias adaptadas.

## v679: conferência aceita o Byakugou da Sakura
- `antes_byakugou.html`: a v678. Luta do Mutador recusada em produção com "turno 6: pre:u.bya": ligar o Byakugou (clique na passiva) antes de agir entrava no estado do turno, e a conferência só aceitava a escolha do Boujack (bjp). Valia para qualquer partida contra bot conferida e para o online.
- `scripts/aplicar_bya.py` (rodar depois do aplicar_icones_t1.py): OVPREU ganha bya, só 0 ou 1 e só na Sakura do lado que joga o turno. A regra do Byakugou não muda.
- `testes/verificacao/bya_t.js`: antes 3 recusadas, depois aceitas; Byakugou forjado num personagem do bot continua recusado.

## v680: Maestria nos Desafios (Postagem 20)
- `antes_maestria.html`: a v679. Pedido do dono: Maestria nos modos Desafio, metade da ranqueada (vitória 45, derrota 28, MVP +18, SVP +13), em toda luta conferida.
- Quem dá a Maestria é o servidor (pve_resultado chama a função nova pve.mx_da com o time e o MVP/SVP que a Edge grava em partida_conf). Só os pontos sobem; partidas, vitórias, derrotas, MVP/SVP e os destaques da missão final do nível 10 continuam só da ranqueada. O SQL não vai para o GitHub.
- `scripts/aplicar_mx.py` (rodar depois do aplicar_bya.py): resposta do servidor atualiza a Maestria do aparelho (prgAplica), linha "Maestria: ..." no resultado e no resumo da luta, Recompensas de cada modo e a ajuda da Maestria.
- `testes/verificacao/conf_audit.js`: partidas reais contra o bot (relógio e animações rodando) com Byakugou, alvo do Boujack e Kaioken do líder; a conferência tem de aceitar. v678: 2 de 4 recusadas (pre:u.bya); v679/v680: 32 de 32 aceitas, os 29 personagens no time do jogador. `mx_ui_t.js`: textos e cópia local.

## v681: introdução dublada da Mikasa
- `antes_mikasa_dub.html`: a v680. Vídeo do dono (13 s, 720×720) com o áudio levado a -11 LUFS como os outros e comprimido (2,0 MB → 0,95 MB): `videos/923483b4cbf8443386888091b2e73526.mp4` (/_blob no link de teste; no site vai para media/).
- `scripts/aplicar_mikdub.py` (depois do aplicar_mx.py): DUBBR liga ZAV.mikps (38aa715e…) ao dublado. A ultimate da Mikasa continua só em japonês. `testes/verificacao/mikdub_t.js`.

## v682: Aprender jogando travava no passo 3
- `antes_tut_guiado.html`: a v681. O roteiro do 1º turno pedia Chega! (hoje custa 2 de Energia), Barreira Giratória e Não me faça perder tempo, com números antigos no texto (10 de dano, grátis, 25 de barreira). O turno 1 tem 2 de Energia: depois do Chega! o Android 17 ficava sem Energia e o guia não andava.
- `scripts/aplicar_tut.py` (depois do aplicar_mikdub.py): 1º turno com Ataque do dragão! (1) e Barreira Giratória (1), 4 passos; nome, primeira frase do texto e custo saem do kit em uso (cTx, cCu, cNm, cPt). O passo da Energia explica que o Gohan Ultimate fica sem golpe quando a Energia acaba. Saltos do coach() ajustados aos índices novos.
- `testes/verificacao/tut_run.js`: segue o guia clicando no que ele destaca; v681 parava no passo 3, v682 vai até "Sua vez de novo!".

## v683: Boss rush com melhorias e modificador dentro da luta
- `antes_boss_melhorias.html`: a v682. Pedido do dono: modificador do chefe visível na luta; ao passar de fase o time recupera 50% do HP máximo; escolher 1 melhoria entre 3, com 1 sorteio novo por fase; 20 melhorias (lista aprovada pelo dono).
- Servidor (fora do GitHub; aplicado em produção com o OK do dono): pve.corrida.up/.of, pve.up_oferta, public.pve_melhoria (ver/sortear/escolher), luta_corrida manda par.up (Quebra-regra tira o modificador, Iniciativa põe cur=0, as duas saem depois), pve_resultado cura 50% (+20% por Fôlego extra) e sorteia a oferta.
- `scripts/aplicar_bu.py` (depois do aplicar_tut.py): efeitos no motor (pveAplica, pveInicio, hit, redSrc, die), chips na luta (pveChips/pveChipTip), tela de escolha (pvEscolheUp), Continuar do hub (pvBossSegue), pré-luta e resultado.
- Testes: `bu_motor_t.js` 17/17 efeitos; `bu_vis_t.js` telas no computador e no celular deitado. Ponta a ponta na réplica (Edge local refazendo a luta com par.up): 10/10. pve_motor 25/25, bya_t, tut_run ok.

## v684: Torre de 15 andares e apresentação de chefe
- `antes_torre15.html`: a v683. Pedido do dono: Torre com 15 andares; chefes no 5 (Médio, 3 personagens, +50 HP, 1 modificador cada), 10 (Difícil, 2, +100 HP, 2 cada) e 15 (Extremo, 1, +200 HP, imune a debuffs, 3); personagens e modificadores sorteados a cada subida; andares comuns Médio/Difícil/Extremo; títulos no 5/10/15, baú no 15; recorde = andar ou turnos para zerar; apresentação de chefe com PERIGO!!!! e BOSS BATTLE (Torre e Boss rush).
- 8 modificadores (par.bm): Fúria +20% dano, Couraça 20% RD, Escudo 40 BARREIRA, Regeneração 10/turno, Armadura 15 a luta toda, Precisão 25% CRÍTICO, Vampiro 30% do dano, Ira +30% abaixo de metade.
- `scripts/aplicar_torre.py` (depois do aplicar_bu.py). Servidor (fora do GitHub) pronto, esperando OK.
- Testes: `t15_motor_t.js` 11/11, `t15_vis_t.js` (apresentação no computador e no celular deitado). Réplica: subida inteira de 15 andares; ponta a ponta com Edge local no chefe do andar 5 (2 sorteios, a Edge aceitou). pve_motor 25/25, bu_motor 17/17, bya ok.

## v685: rankings dos Desafios
- `antes_rankings.html`: a v684. Pedido do dono: ranking dos 100 primeiros que completaram em todos os Desafios; uns 15 bots completando ao longo do dia; todo mundo que completa ganha as recompensas, em qualquer posição. Decisões: diários (meta do dia, Sorteio, Espelho), semanal (Mutador), temporada (Torre zerada, Boss rush zerado, Sobrevivência 25 bots), mensal (Desafios por personagem completos); bots = 15 mais fortes da população da ranqueada; Mestre do Mutador para todo mundo que vence.
- `scripts/aplicar_rank.py` (depois do aplicar_torre.py): pvRank (tela), pvRkBots (nomes), botão Ranking nos 7 Desafios e no painel do mês, textos do Mutador sem posição por turnos, "Como funciona" da Torre (15 andares) e do Boss rush (cura e melhorias, que tinham ficado de fora da v683).
- Servidor (fora do GitHub) pronto, esperando OK. Testes: réplica (rk_test.py), tela (`rk_ui_t.js`), ponta a ponta local 5/5; pve_motor 25/25, bu 17/17, t15 11/11, bya ok.

## v686 (04/12/2026): som do aviso de chefe
- antes_som_boss.html = v685 (antes da mudança).
- scripts/aplicar_som.py aplica sobre a v685: som "bossalerta" (sons/bossalerta.mp3, 4,8 s) cadastrado em AU/SSRC, aviso PERIGO!!! / BOSS BATTLE com a arte e os tempos da prévia do dono (sons/aviso_boss_battle_previa.html), pré-carga do som na tela de apresentação da luta de chefe.
- Testes: testes/verificacao/som_t.js (17 verificações) e som_vis.js (capturas).

## v687 (04/12/2026): vídeos dublados da Kefla
- antes_kefla_dub.html = v686 (antes da mudança).
- scripts/aplicar_kefla.py aplica sobre a v686: entrada (ZAV.kfps), Aura Incontrolável (ZAV.kfcampo, legenda "usa a habilidade de campo") e ultimate (ZAV.kfult). Só existem dublados: DUBSO faz tocarem também em japonês e, na Personalizada, o japonês da Kefla fica trancado.
- videos/: os três mp4 (720×720, x264 veryfast CRF 23, áudio ~-11,5 LUFS), com o id do /_blob/ no nome. No site vão em media/<id>.mp4 na postagem.
- Testes: testes/verificacao/kf_t.js (13 ok); rota2.js serve /_blob com Range (sem Range o Chromium de teste dava erro de decodificação no vídeo de campo pré-carregado; com Range, igual aos servidores reais, toca inteiro).

## v688 (04/12/2026): balão de fala de mangá e diálogos da equipe 7
- antes_balao.html = v687 (antes da mudança).
- scripts/aplicar_balao.py aplica sobre a v687: CSS/JS do balão da prévia (sons/dialogos/previa_balao_de_fala.html) com prefixo fbal, retratos marcados com data-bu, FALINI/FALFAM/FALJA (diálogos editáveis), gancho depois da fala do Black (AU.start) e no showMenu.
- sons/dialogos/<id>.webm: as 8 falas (opus mono 96k, ~-20 LUFS como as falas do Black), com o id do /_blob/ no nome. 1=2a13b328 2=7e1b8a79 3=30c715de 4=7bb6d2e9 5=196c1142 6=bed51f77 7=01b253fa 8=6c2b1362. No site: media/<id>.webm.
- Testes: testes/verificacao/bal_dlg_t.js, bal_ui_t.js, bal_cel_t.js (precisam do srv.py servindo o jogo em http://127.0.0.1:8790 com _blob/), motor_carga.js (carrega o motor como a Edge).

## v689 (04/12/2026): zona em hexágono, ícones novos de zona e ult dublada do Goku Instinto Superior
- antes_zona_hex.html = v688 (antes da mudança).
- scripts/aplicar_zona.py aplica sobre a v688: IMG.gi_3 e IMG.kf_3 trocados (icones_zona/*.webp, 72x72, hexágono com contorno e fundo transparente, feitos das artes enviadas); CSS que deixa as habilidades de zona em hexágono na barra da batalha (antes triângulo, pentágono a partir de 900 px); ZAV.giult (videos/goku_instinto_ult_dublada_<id>.mp4, 720x720 60 fps, ~-11 LUFS) na ULTV, DUBBR e DUBSO.
- O dono mandou o mesmo arquivo duas vezes (ult); o vídeo da zona do Goku Instinto ainda não veio.
- Testes: testes/verificacao/zona_t.js, zona_vis.js; kf_t.js atualizado (gi também é só dublado).

## v690 (04/12/2026): efeitos de retorno visual da batalha (PARTE A do comando de efeitos)
- antes_efeitos_a.html = v689 (antes da mudança).
- scripts/aplicar_rvx.py aplica sobre a v689. Prefixo rvx. efeitos/: as 7 sprite sheets (ids do /_blob/ no LEIA de baixo), CREDITOS.txt, as 3 prévias e o texto do comando (PARTE B, item 14 e PARTE C ainda não feitos).
- Sprites /_blob/: zfx_barreira f4b8fc17dfa189f0aa192705391e4fa6, zfx_raio_vermelho 094c8ee89838a196ee1cc7cdd158b2ed, zfx_aura_vermelha fc11c5327cd70c2b2d2988cdef41f7f1, zfx_aura_prata 9fa0d5964181fbf30ad46718a0c88ef8, zfx_corte_prata 4c8d9da64d9c86208e525b7213d212a6, zfx_portal_sombra 21936885a04fcd2bd94879fe84903937, zfx_aura_sombra 996d4e4b924d42ccc13a39587fab105c. No site: media/<id>.webp.
- Testes: rvx_t.js (28 efeitos x 6 lugares x 3 telas = 504 casos), rvx_int_t.js (turnos reais, purificar 1/3/6, fila, redesenho, invisível, online, sair, leve, crédito), rvx_perf_t.js (CPU 6x), rvx_film.js (quadros). Precisam do srv.py em 127.0.0.1:8790.
