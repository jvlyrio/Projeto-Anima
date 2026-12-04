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
- [x] ETAPA 1: auditoria (04/12)
- [x] ETAPA 2: correção (04/12)
- [x] ETAPA 3: tamanho (04/12)
- [x] ETAPA 4: celular (04/12)
- [x] ENTREGA FINAL (04/12): RELATORIO.md (também em outputs/revisao), manifesto.csv, ramo local revisao-completa (commit 5d7c46b) em trabalho/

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

## ETAPA 1 — resultado
Registro completo: rel/BUGS.md. Total 13: crítico 0, alto 0, médio 3, baixo 10.
- Médios (motor): B01 golpe em alvo já derrotado roda a derrota e o reviver de novo (Gohan SSJ2 fica derrotado com 100 de HP); B02 aliado em Fôlego final recebe cura e dano (Turles "revive" e sai de campo com 75 de HP); B03 Energia do bot negativa no Boss rush (raro, ainda sem causa).
- Baixos: B04 botões flutuantes cobrem o menu no celular estreito; B05 "Missões" 11 px fora a 320 px; B06 13 textos de habilidade com o nome do personagem; B07 src do site parado na Postagem 21; B08 nick aceita < >; B09 15 funções sem search_path; B10 esquema de backup com dados de 28/11; B11 painel de demonstração (só link de teste) espreme o editor de perfil em pé; B12 2 raios agendados nascem com a aba escondida; B13 erro de propósito no console na segunda aba.
Como foi feito: 405 partidas bot × bot nos 9 modos; varredura de 33 telas × 10 tamanhos com cliques; cópia de diagnóstico do jogo (dbg.html) que registra os 729 catch vazios (só apareceu o navegador recusando som antes do toque); 18 baterias de testes antigas; robustez; RLS e funções do Supabase só por leitura; textos e ícones dos 29 personagens.

## Bugs corrigidos (ETAPA 2)
Scripts em /home/claude/revisao/aplicar (cada um troca trechos exatos do jogo e para se não achar o trecho).
- B01 (a01_motor.py): hit() não faz nada em alvo já derrotado; die() não roda de novo em quem já caiu. Antes: Gohan SSJ2 derrotado "revivia" morto, com 100 de HP, e a derrota rodava de novo (sombra do Jin Woo, abate do Levi, melhoria do Boss rush). Depois: fica derrotado com 0 de HP, sem a mensagem falsa.
- B02 (a01_motor.py): quem está sem corpo (Fôlego final) não recebe dano nem cura. Antes: Goku SSJ Deus se curava sem corpo e saía de campo com HP; Turles "revivia" e saía com 75. Depois: fica com 0 e sai normalmente.
- B03 (a03_custo.py): a fila só muda de ordem se continuar cabendo na Energia e na Essência. Jogador: a troca volta e aparece "Nessa ordem falta Energia ou Essência para todas as habilidades." Bot: as permutações caras são descartadas, e a fila final do bot passa por qAjusta (outra ordem que caiba; se não houver, tira golpes do fim).
- B12: investigado e retirado. Rastreando a criação dos raios com a aba escondida, nenhum raio novo nasce; o teste conta como "novo" um raio que já existia e só muda de lugar na página. A correção a02 foi desfeita para não mexer sem necessidade.
- B08: script para o servidor, NÃO aplicado: /mnt/user-data/outputs/revisao/servidor/B08_nick_sem_tags.sql (testado num Postgres local; tem o desfazer no fim).
- Não mexi: B09 (funções SQL simples; fixar search_path nelas desliga a otimização de inline do Postgres e elas não ficam expostas), B13 (o erro da segunda aba é a parada de propósito do script), B11 (falso alarme: o painel vinha do script de teste t1_demo.js, não do jogo).
- Ficam para a ETAPA 4: B04 e B05 (celular). Ficam para a entrega: B07 (src do site recebe o jogo final).
Testes depois das correções: 540 partidas bot × bot no jogo corrigido, 0 estados impossíveis (o v693, na mesma simulação, teve 3 em 270); pve_motor 25/25, Torre 11/11, Boss rush 17/17; conferência do servidor aceitou 8 de 8 partidas reais (conf_audit). Baterias de tela no jogo corrigido: Erga-se 13/13, ordem do começo 15/15, Parte A 14/14, balões 19/19, Kefla 13/13, som 17/17, zona 7/7, tutorial até o fim, Zonas 21/22 (a mesma falha de teste do original). Capturas: as diferenças com a base são só animação em andamento, nick e times sorteados.
Montagem: aplicar/aplica_tudo.sh refaz o jogo corrigido a partir do v693 original.

## ETAPA 3 — resultado
Site montado em trabalho/ (build.py novo + src/minifica.js + src/primeira_tela.txt). Nada publicado.
- Mídia fora do HTML: tudo de 1 KB para cima sai do index (antes só acima de 4 KB): +238 arquivos em media/b64; fica 1 imagem de 812 bytes embutida. Nomes já são o hash do conteúdo (versão no nome). Conferido: 888 referências, todas existem; as 604 mídias embutidas no jogo estão no site idênticas; media/ fora de b64 é a mesma do original (menos os PNG abaixo).
- Primeira tela: 26 imagens do menu entram como preload no <head>.
- Falha de rede: imagem que não carrega tenta de novo em 1,5 s, 4 s e 9 s, com o aviso "Algumas imagens não carregaram. Tentando de novo…" (a04_midia.py). Teste: 29 imagens falhando na primeira vez, 0 quebradas no fim.
- PNG sem perda (oxipng, pixel por pixel igual): 465 KB → 275 KB (ícones do app e 17 PNG de media/).
- Código: JS minificado com terser sem renomear nada global (1,37 MB → 1,15 MB); CSS com csso sem reordenar (712 KB → 664 KB). O lightningcss foi descartado: ele mudava a ordem de font e font-variant-numeric e alterava os números do Tutorial. Conferido: estilos calculados de 38 mil elementos em 15 telas × 3 tamanhos iguais (só mudam animações em andamento); 6 partidas jogadas no site minificado, conferidas pelo motor legível no Node (o mesmo da Edge): 6 de 6 aceitas. O motor do servidor sai do código legível.
- Código morto e CSS sem uso: não removi. Sem prova segura (nomes de classe montados em tempo de execução) e o ganho depois do gzip seria pequeno.
- Áudio: o tema dos Equipamentos (Call of Silence) termina com 22 s de silêncio e repete; agora volta ao começo em 177 s, sem mexer no arquivo (a06_som.py). Nenhum som repetido com outro nome.
- Vídeos: ficam onde estão (media/, carregados sob demanda, todos com faststart e playsinline). Reencode testado nos 6 mais pesados: −13% a −20% com SSIM 0,993 a 0,996 (outputs/revisao/videos_propostos). Não apliquei (PENDENTE 4).
Tamanho (o que o jogador baixa):
- index.html: 2,71 MB → 1,82 MB; com gzip 1,107 MB → 0,538 MB (−51%).
- Até o menu aparecer: 1,08 MB → 0,68 MB. Em 10 s no menu: 2,49 MB → 2,0 MB.
- Tempo até o menu: pc 4G rápido 1,36 s → 0,90 s; celular CPU 4x 4G rápido 2,09 s → 1,25 s; CPU 4x 4G lento 6,85 s → 4,47 s; CPU 6x 4G lento 7,71 s → 4,94 s.
- Repositório inteiro: 205,9 MB → 205,3 MB (a mídia só mudou de lugar; os WebP já são com perda e não dá para recomprimir sem perda).
- jogo.html (link de teste, arquivo único): continua com tudo dentro, 16,7 MB, como o build sempre tratou.

## ETAPA 4 — resultado
a05_celular.py: modo leve só liga sozinho quando o aparelho mede lento (abertura e quando uma Zona abre), respeitando a escolha do jogador; som e vídeo pausam em segundo plano; sem puxar para recarregar, sem zoom de toque duplo, sem menu do sistema ao segurar imagem, sem seleção de texto na partida; setas do menu com área de toque maior; topo do menu cabe em 320 px (B05).
Testado em 320×568, 360×640, 390×844, 412×915, 844×390, 915×412, 768×1024, 1024×768 e girando no meio da partida com as duas Zonas: nenhuma camada cobre botões, Zonas continuam depois de girar, sem rolagem lateral, sem erro.
Pendentes novos: 5 (área de toque de Encerrar turno, Mais opções, Som/Aa: o recorte diagonal impede aumentar sem mudar o visual), 6 (B04, botões flutuantes no menu estreito), 7 (aplicar o script do nick).
Medidas finais: rel/medidas_final_gzip.json (menu em 4,6 a 4,9 s no 4G lento com CPU 4x/6x; antes 6,9 a 7,7 s).

## PENDENTES DE DECISÃO
1. 15 arquivos de mídia sem uso (site/media): 12 ícones de Desafios nunca usados, 2 artes antigas da Mikasa e 1 vídeo antigo de fundo do menu (1,3 MB no total). Ninguém baixa esses arquivos hoje, então tirar não muda nada para o jogador. Opções: manter (recomendo; podem ser ícones guardados para uso futuro) ou apagar do repositório. Sem resposta: ficam.
2. Textos de habilidade que citam o próprio personagem (B06, 13 textos). Regra: sem nome no texto. Opções: (a) trocar pelo padrão neutro (ex.: "O efeito acaba se Kefla for derrotada" → "O efeito acaba se a usuária for derrotada"), listando antes e depois no relatório e no Patch; (b) deixar como está. Recomendo (a), mas a escolha das palavras é sua. Sem resposta: textos ficam iguais.
3. Esquema backup_20261128_convidados no Supabase (B10): cópia de dados de jogadores de 28/11. Opções: apagar (script pronto para você rodar) ou manter. Recomendo apagar se a migração dos convites já está confirmada. Sem resposta: fica.
4. Reencode dos 6 vídeos H.264 mais pesados (CRF 20, áudio intacto): 17,9 MB → 15,2 MB, SSIM 0,993 a 0,996, PSNR 46 a 49,5 dB. Arquivos prontos em outputs/revisao/videos_propostos. Recomendo não aplicar agora: ganho pequeno e exige subir os vídeos de novo no link de teste. Sem resposta: ficam os originais.
5. Área de toque de "Encerrar turno" (26 px de altura), "Mais opções" e Som/Aa: têm recorte diagonal (clip-path), então só aumentando o botão. Recomendo aumentar o "Encerrar turno" para 44 px no celular. Sem resposta: fica igual.
6. B04: no celular em pé estreito, "Lista de amigos" e "Chat geral" cobrem parte do menu. Recomendo mostrar só o ícone deles abaixo de 420 px. Sem resposta: fica igual.
7. Aplicar outputs/revisao/servidor/B08_nick_sem_tags.sql (tira < e > do nick). Recomendo aplicar. Sem resposta: não aplica.

## Link de teste
Continua na v693 (1796379133-45db). A tentativa de subir o jogo corrigido foi negada pela permissão automática; fica para quando o dono pedir.

## O que achei estranho e não mexi
- site/src/projeto-anima.html (que o README chama de fonte) está na Postagem 21; as Postagens 22 e 23 foram montadas direto do arquivo de trabalho.
