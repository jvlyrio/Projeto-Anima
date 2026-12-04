# PROGRESSO da revisão completa do Ânima

Comando: /mnt/user-data/uploads/d6e52b9f-attachment.txt (revisão em 3 frentes: bugs, tamanho, celular).
Ao retomar: ler este arquivo primeiro.

## Onde está cada coisa
- Original intacto: /home/claude/revisao/original/site (cópia do repositório do site em ec93712 = Postagem 23) e /home/claude/revisao/original/jogo_v693.html.
- Cópia de trabalho: /home/claude/revisao/trabalho (git, ramo revisao-completa). jogo.html = v693 no início.
- Relatórios e medidas: /home/claude/revisao/rel (INVENTARIO.md, inventario.json, videos.json, medidas_base.json, medidas_base_gzip.json).
- Capturas da base: /home/claude/revisao/capturas/base (87 capturas: pc 1366×768, celular em pé 390×844, celular deitado 844×390).
- Scripts de teste da revisão: /home/claude/revisao/testes (capturas.js, medidas.js, srv_dir.py).
- Produção NÃO foi tocada: Supabase só leitura, site não publicado.

## Etapas
- [x] ETAPA 0: inventário e base (04/12)
- [ ] ETAPA 1: auditoria
- [ ] ETAPA 2: correção
- [ ] ETAPA 3: tamanho
- [ ] ETAPA 4: celular
- [ ] ENTREGA FINAL

## ETAPA 0 — resultado
Tamanho:
- Jogo em arquivo único: 16.723.907 B (código 2,03 MB; base64 14,7 MB).
- Site sem .git: 215,9 MB no repositório. O jogador baixa: index.html 2,71 MB (1,11 MB com gzip) + supabase 111 KB + mídia sob demanda. Em 10 s no menu: 2,49 MB (com gzip).
- Mídia do site: vídeos mp4 137,8 MB, webp 27,8 MB + 9,7 MB (b64), webm 12,2 MB, mp3 0,78 MB. Motor (só servidor) 7,5 MB.
Tempo até o menu jogável (servidor local com gzip, como o GitHub Pages):
- pc sem limite 0,36 s; pc 4G rápido 1,36 s; celular CPU 4x 4G rápido 2,09 s; celular CPU 4x 4G lento 6,85 s; celular CPU 6x 4G lento 7,71 s.
- Sem gzip, o 4G lento leva 15,6 s: o menu só aparece depois que o HTML inteiro chega.
Memória (heap JS): 5 a 6 MB no menu; 5,5 a 6,6 MB depois de uma partida com Zonas e Erga-se. Nós no DOM 900 a 1.100 no menu.
Quadros por segundo com as duas Zonas abertas e o Erga-se (navegador sem placa de vídeo, como celular fraco):
- modo normal: pc 8 fps parado / 10 no turno cheio; celular deitado CPU 4x 21/21; CPU 6x 14/15; celular em pé CPU 6x 16/11.
- modo leve: celular deitado CPU 6x 60 fps parado / 56 no turno cheio.
- No celular o modo leve já liga sozinho (toque ou tela até 820 px). No pc liga sozinho se a página medir menos de 40 fps nos primeiros 2,5 s.
Capturas: 29 telas × 3 tamanhos, sem erro no console.
Inventário detalhado: rel/INVENTARIO.md.

## Bugs achados
(ETAPA 1 preenche)

## Bugs corrigidos
(ETAPA 2 preenche)

## PENDENTES DE DECISÃO
1. 15 arquivos de mídia sem uso (site/media): 12 ícones de Desafios nunca usados, 2 artes antigas da Mikasa e 1 vídeo antigo de fundo do menu (1,3 MB no total). Ninguém baixa esses arquivos hoje, então tirar não muda nada para o jogador. Opções: manter (recomendo; podem ser ícones guardados para uso futuro) ou apagar do repositório. Sem resposta: ficam.

## O que achei estranho e não mexi
- site/src/projeto-anima.html (que o README chama de fonte) está na Postagem 21; as Postagens 22 e 23 foram montadas direto do arquivo de trabalho.
