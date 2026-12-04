# Revisão completa do Projeto Ânima — relatório (04/12/2026)

Base: site na Postagem 23 (ec93712, versão f5de157d3c41) e jogo v693.
Nada foi publicado no GitHub Pages e nada foi alterado no Supabase de produção (só consultas de leitura).

## Onde está cada coisa
- Site pronto para publicar: `/home/claude/revisao/trabalho`, ramo git local `revisao-completa` (repositório de trabalho, sem push).
- Jogo corrigido (arquivo único, o mesmo do link de teste): `trabalho/src/projeto-anima.html`. Ele é refeito a partir do v693 original por `aplicar/aplica_tudo.sh` (scripts a01, a03, a04, a05, a06).
- Manifesto de arquivos (antes e depois, com tamanho e sha1): `outputs/revisao/manifesto.csv`.
- Scripts para o servidor, NÃO aplicados: `outputs/revisao/servidor/`.
- Vídeos reencodados para você decidir: `outputs/revisao/videos_propostos/`.
- Registro de bugs: `rel/BUGS.md`. Andamento: `PROGRESSO.md`. Medidas: `rel/medidas_*.json`, `rel/celular_*.json`.
- Original intacto: `/home/claude/revisao/original` (cópia do site em ec93712 e o v693).

## a) O que foi encontrado, por gravidade
Nenhum bug crítico ou alto.

Médios (motor da partida):
- B01. Golpe em alvo já derrotado rodava a derrota de novo. Onde: `hit()` e `die()`. Reproduzir: Mikasa líder de um lado; do outro, Gohan SSJ2 com 3 de HP e PARALISIA; Kefla usa Impacto Veloz! nele. O Gohan ficava derrotado com 100 de HP e IMUNIDADE, e o histórico dizia "reviveu com o HP completo". O abate também contava de novo (sombra do Jin Woo, bônus do Levi, melhoria "Abate revigorante" do Boss rush).
- B02. Aliado em Fôlego final (líder Jin Woo, sem corpo) recebia cura e dano. Onde: `heal()` e `hit()`. Efeito: o Goku SSJ Deus se curava sem corpo e saía de campo com HP; o Turles "revivia" e saía com 75 de HP.
- B03. Energia negativa. O 2º golpe do Mini Goku SSJ4 sai de graça, então o custo da fila depende da ordem. Mudar a ordem na janela "Ordem das habilidades", ou o bot Extremo testando permutações, podia deixar a fila mais cara do que a Energia, e a cobrança na hora de executar deixava a Energia em −1 ou −2. Reproduzir: Kamehameha (Essência) e depois Chuva de Energia com 1 de Energia; trocar a ordem fazia a fila custar 2.

Baixos:
- B04. Celular em pé estreito (320 a 390 px): os botões flutuantes "Lista de amigos" e "Chat geral" cobrem parte do menu.
- B05. 320 px: o botão "Missões" do topo começava 11 px fora da tela.
- B06. 13 textos de habilidade citam o próprio personagem (Arale, Kefla, Goku Instinto Superior, Turles, Android 17 + 18, Sasuke ×3, Naruto ×3, Levi, Eren).
- B07. `src/projeto-anima.html`, que o README chama de fonte do site, estava na Postagem 21.
- B08. O nick aceita `<` e `>`. O jogo escapa o nick em todas as telas conferidas; não achei XSS.
- B09. 15 funções auxiliares (pve.*, conq.*) sem search_path fixo (aviso do Supabase).
- B10. O esquema `backup_20261128_convidados` guarda cópia de dados de jogadores de 28/11.
- B13. Na segunda aba, o jogo para o script com um erro de propósito, que aparece no console.
- Tema dos Equipamentos (Call of Silence): 22 s de silêncio no fim do arquivo; como a música repete, a tela ficava muda 22 s a cada volta.
- Celular: modo leve ligado em todo celular (toque ou tela até 820 px), mesmo em aparelho que aguenta; página podia ser puxada para recarregar no meio da partida; zoom de toque duplo ligado; som e vídeo sem pausa ao ir para segundo plano.
- "Encerrar turno" (26 px de altura), "Mais opções" (27 px), Som e Aa do topo (36 × 28 px) e as setas do menu (26 px) abaixo de 44 px.

Retirados depois de investigar: B11 (o painel que espremia o editor de perfil vinha do script de teste, não do jogo) e B12 (os "2 raios" com a aba escondida eram raios que já existiam mudando de lugar, não raios novos).

## b) O que foi corrigido e como
- B01: `hit()` não faz nada em alvo derrotado; `die()` não roda duas vezes. (a01_motor.py)
- B02: quem está sem corpo não recebe dano nem cura. (a01_motor.py)
- B03: a fila só muda de ordem se continuar cabendo na Energia e na Essência. O jogador vê "Nessa ordem falta Energia ou Essência para todas as habilidades." e a troca volta. O bot descarta permutações caras e a fila final passa por `qAjusta`. (a03_custo.py)
- Tema dos Equipamentos: volta ao começo em 177 s, sem mexer no arquivo. (a06_som.py)
- Rede: imagem que falha tenta de novo em 1,5 s, 4 s e 9 s, com o aviso "Algumas imagens não carregaram. Tentando de novo…". (a04_midia.py)
- Celular (a05_celular.py): o modo leve só liga sozinho quando o aparelho mede lento (a medida que já existia no pc, agora também no celular, e uma segunda medida quando uma Zona abre). Quem escolheu na opção "Modo desempenho" continua mandando. Som e vídeo pausam em segundo plano e voltam juntos. Sem puxar para recarregar, sem zoom de toque duplo (a pinça continua), sem menu do sistema ao segurar imagem, sem seleção de texto ao segurar na partida. Setas do menu com área de toque maior. B05: topo do menu cabe em 320 px.
- B07: `src/projeto-anima.html` recebeu o jogo corrigido.
- Site (build.py, src/minifica.js, src/primeira_tela.txt): mídia de 1 KB para cima fora do HTML; 26 imagens do menu em preload; JS minificado (terser, sem renomear nada global) e CSS minificado (csso, sem reordenar); o motor do servidor continua saindo do código legível.
- PNG sem perda: ícones do app e 17 PNG de media/, pixel por pixel iguais.
- B08: script `servidor/B08_nick_sem_tags.sql` (tira `<` e `>` do nick), testado num Postgres local, com o desfazer. Não aplicado.

Nenhum número, kit, texto de habilidade, versão do jogo ou aba Patch de Balanceamento foi alterado. Mudança de comportamento: B03 (a troca de ordem que não cabe na Energia é recusada) e o padrão do modo leve no celular.

## c) Pendentes de decisão
1. 15 arquivos de mídia sem uso (12 ícones de Desafios, 2 artes antigas da Mikasa, 1 vídeo antigo do menu; 1,3 MB). Nenhum jogador baixa. Recomendo manter.
2. Os 13 textos que citam o personagem (B06). Recomendo trocar pelo padrão neutro, com antes e depois no Patch; a escolha das palavras é sua.
3. Apagar o esquema de backup de 28/11 no Supabase (B10). Script pronto: `servidor/B10_apagar_backup_convidados.sql`. Recomendo apagar se a migração dos convites está confirmada.
4. Reencode dos 6 vídeos H.264 mais pesados: 17,9 MB → 15,2 MB, SSIM 0,993 a 0,996. Recomendo não aplicar agora.
5. Áreas de toque de "Encerrar turno", "Mais opções" e Som/Aa: esses botões têm recorte diagonal (clip-path), então não dá para aumentar a área de toque sem aumentar o botão. Opções: aumentar a altura no celular para 44 px (muda o visual da partida) ou deixar. Recomendo aumentar só o "Encerrar turno".
6. B04 (botões flutuantes cobrindo o menu no celular estreito). Opções: mostrar só o ícone deles abaixo de 420 px de largura ou deixar. Recomendo só o ícone.
7. B08: aplicar o script do nick (segunda proteção contra HTML no nick). Recomendo aplicar.

Sem resposta: tudo fica como está hoje.

## d) Arquivos removidos
Nenhum arquivo do jogo foi removido. O build guarda os 6 motores mais recentes do servidor; mantive os 6 originais e o novo fica como 7º (o próximo build normal tira o mais antigo, como sempre).

## e) Tamanho antes e depois
O que o jogador baixa:
| | antes | depois |
|---|---|---|
| index.html | 2,71 MB | 1,83 MB |
| index.html com gzip | 1,107 MB | 0,54 MB |
| baixado até o menu aparecer | 1,08 MB | 0,68 MB |
| baixado em 10 s no menu | 2,49 MB | 2,0 MB |

Tempo até o menu (servidor local com gzip):
| | antes | depois |
|---|---|---|
| pc, sem limite | 0,36 s | 0,28 s |
| pc, 4G rápido | 1,36 s | 0,85 s |
| celular CPU 4x, 4G rápido | 2,09 s | 1,25 s |
| celular CPU 4x, 4G lento | 6,85 s | 4,90 s |
| celular CPU 6x, 4G lento | 7,71 s | 4,62 s |

Por categoria, no repositório: código do index 2,58 → 1,74 MB; imagens 36,3 → 36,5 MB (as 238 que saíram do HTML viraram arquivo; PNG −190 KB); sons 8,8 MB e vídeos 135 MB sem mudança. Total 205,9 → 206,8 MB (a fonte src/projeto-anima.html agora é o jogo corrigido, e o motor novo do servidor entra ao lado dos 6 antigos). O arquivo único do link de teste continua com 16,7 MB.
Reencode com perda: nenhum aplicado.

## f) Celular e desempenho
- Tamanhos testados com partida e as duas Zonas abertas, girando a tela no meio da partida: 360×640, 390×844, 412×915, 844×390, 915×412, 768×1024 e 1024×768. Em 320×568: as telas do menu (o topo agora começa em 12 px, antes em −11 px). Nenhuma camada de efeito cobre botões; as Zonas continuam depois de girar; a página não rola para o lado; sem erro no console.
- Toque: só as setas do menu e os botões do item 5 dos pendentes ficam abaixo de 44 px.
- Quadros por segundo com as duas Zonas e o Erga-se, navegador sem placa de vídeo (pior caso): antes: modo normal 8 a 21 fps, modo leve 56 a 60 fps; depois: modo normal 9 a 28 fps, modo leve 43 a 61 fps (a renderização não mudou; a variação é da medida). Celular com placa de vídeo deve ficar bem acima; não deu para medir aparelho real daqui.
- Memória: 5 a 6,6 MB de heap, sem crescer depois de partidas.

## g) Estranho, mas não mexi
- Dois testes antigos do Erga-se (10, online, e 11/12, balão com dublagem japonesa) falham de vez em quando no original e no corrigido e passam quando repetidos; dependem de tempo (o aviso de Notícias pode abrir no meio).
- Sem placa de vídeo (como no meu navegador de teste), a medida de abertura sempre põe o jogo no modo leve. Vale conferir num celular real se ele continua no modo normal.
- 22 vídeos têm áudio a 96 kHz (o dobro do necessário).
- O aviso de Notícias pode abrir por cima da partida se ela começar no meio segundo entre o menu aparecer e o aviso chegar (só vi em teste automático).

## Testes finais no jogo corrigido
- 540 partidas bot × bot nos 9 modos: 0 estados impossíveis, 0 exceções, 0 erros no console.
- Zonas 23/23, Erga-se 13/13 (repetido), ordem do começo 15/15, som 17/17, balões da equipe 7 19/19, Kefla 13/13, tutorial até o fim, Torre 11/11, Boss rush 17/17, PvE 25/25.
- Servidor: 8 de 8 partidas reais aceitas (jogo legível) e 6 de 6 partidas jogadas no site minificado aceitas pelo motor legível.
- Site minificado: estilos calculados iguais em 38 mil elementos; capturas iguais ao original (só animações em andamento mudam).

## h) Etapas puladas
Nenhuma. Ficou para conferir num aparelho real: o modo leve automático e a pausa em segundo plano (testados no navegador automatizado).

## Plano de volta atrás
- Antes de publicar, o main do site está em ec93712 (Postagem 23) e há cópia intacta em `/home/claude/revisao/original/site`.
- Se algo der errado depois de publicar: `git revert` do commit da revisão (ou `git push origin ec93712:main --force-with-lease`) volta o site para a Postagem 23. Os arquivos novos de media/b64 não atrapalham a versão antiga, e o service worker troca de versão sozinho (versao.json).
- Servidor: nada mudou. Se o script B08 for aplicado e precisar voltar, o desfazer está no fim do próprio arquivo.
- Link de teste: continua na v693. Tentei subir o jogo corrigido nele e a permissão foi negada; subo quando você pedir (arquivo: `trabalho/src/projeto-anima.html`).
