# Inventário (ETAPA 0) — base: site main ec93712 = Postagem 23, jogo v693

## O que existe
| Peça | Onde | Tamanho | Quando carrega |
|---|---|---|---|
| Jogo em arquivo único (link de teste) | trabalho/jogo.html (= /home/claude/fix/v693.html) | 16.723.907 B | inteiro, ao abrir o link de teste |
| Página do site | site/index.html | 2.707.753 B (1.106.545 B com gzip) | ao abrir o site; o menu só aparece depois de o HTML inteiro ser lido |
| Supabase (biblioteca) | site/lib/supabase.min.js | 111.088 B (29.079 gzip) | ao abrir |
| Imagens grandes tiradas do base64 pelo build | site/media/b64/*.webp (317) | 9,7 MB | quando a tela usa (img/url) |
| Sons curtos tirados do base64 | site/media/b64/*.mp3 (44) | 0,78 MB | quando tocam |
| Vídeos (introduções, ultimates, revive, fundos) | site/media/*.mp4 (57) | 137,8 MB | sob demanda; os da partida são pré-carregados em fila (vPreNx) no começo dela |
| Falas e músicas | site/media/*.webm (31; 29 só áudio opus, 2 vp9 com música) | 12,2 MB | sob demanda |
| Imagens grandes (arte, fundos, splash) | site/media/*.webp (197) | 27,8 MB | sob demanda |
| Motor sem imagens (só para a Edge conferir partida contra bot) | site/motor/*.js (6 versões) | 7,5 MB | nunca no navegador do jogador |
| Ícones do app | site/icons | 316 KB | manifest/ícone |
| Service worker | site/sw.js | 6,3 KB | página sempre da rede; mídia em cache próprio (nome = md5 do conteúdo) |
| Fonte "src" do site | site/src/projeto-anima.html | 16 MB | só o build lê; **está na Postagem 21, não é o v693** |

- Imagens ainda em base64 dentro do index (menores que 4 KB): 240, 624 KB.
- Dentro do jogo.html: webp 554 (13,61 MB), png 6 (49 KB), mp3 44 (1,04 MB); código sem base64 2.028.381 B (JS 1.320.996, CSS 706.734). 1128 funções, 173 innerHTML, 87 localStorage, 729 catch vazios.
- Nomes de mídia no site já são o md5 do conteúdo (versão no nome).

## Referências
- 288 refs /_blob no jogo, todas existem em media/. 650 refs em index.html, todas existem.
- Nenhuma referência a arquivo inexistente.
- 15 arquivos em site/media sem referência em código, CSS, index, src, motor, sw.js, testes, nem em tabelas e funções do Supabase (consulta só leitura):
  - 12 ícones 160×160 no estilo dos Desafios (chama, baú, calendário, poção, dados, espadas, espelho, demônio, lista, hexágono, montanha, torre), entraram na Postagem 19 e nunca foram usados no index; 1 retrato 96×96 da Mikasa (cbecaaec), que saiu do index em 23/11;
  - 478f470d….webp (arte da Mikasa 330×440, 59 KB) e 8cbd4900….mp4 (fundo antigo do menu, 1,2 MB), saíram do index em 23/11.
  - Nenhum jogador baixa esses arquivos. Ficam para decisão (PENDENTES).

## Vídeos e áudio (ffprobe, rel/videos.json)
- 88 arquivos, 149,9 MB. h264: 56 (50 High, 6 Constrained Baseline). vp9: 2 (músicas com imagem 500×500). 30 só áudio opus.
- Todos os mp4 com faststart (moov no começo).
- 22 mp4 com AAC a 96 kHz (o ouvido humano não precisa de mais que 44,1/48 kHz; isso pesa à toa, mas trocar é reencode de áudio).
- 6 mp4 Constrained Baseline com taxa alta (2,0 a 4,2 Mbps para 540×720/720×720): candidatos a reencode H.264 High com prova SSIM/PSNR.
- 1a931dc5… e 319d6d6a… (Eren, ultimate titã) têm o mesmo tamanho mas conteúdo diferente (2.559.681 bytes diferentes): não são duplicados.
- Nenhum arquivo duplicado (md5) em media/.
