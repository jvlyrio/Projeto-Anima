# Backup de 28/11/2026 — Partes 1 a 4, Fila Casual e pendências do servidor

- `z-arena.html`: o jogo com tudo desta rodada. **Não publicado no site** (o site segue no commit 9cc79c8).
- `site/zsb.js` e `site/zsb.css`: login do site só com Google (sem convidado). Entram no site junto com a postagem.
- `servidor/`: o que mudou no banco, na ordem em que foi aplicado:
  1. `d1_termos_no_servidor.sql`: termos conferidos no servidor (chaves `termos_versao` e `termos_exigir`).
  2. `d2_fila_casual.sql`: tabela e funções da Fila Casual.
  3. `d3_salas_chave_jogador.sql`: o carimbo do modo servidor passa a reconhecer os jogadores dentro das salas.
  4. `d4_somente_google.sql`: conta de convidado não joga nem grava nada. As 84 contas de convidado foram apagadas
     (os dados delas estão guardados no schema `backup_20261128_convidados` do Supabase).
  5. `d5_salas_sorteio_e_draft.sql`: o servidor sorteia quem começa, quem bane primeiro e o desempate do campo,
     e confere o draft no começo da batalha (chave `salas_sorteio`).
  6. `d6_rk_bot_no_servidor.sql`: ranqueada contra bot aberta pelo servidor, com o MMR do bot decidido lá.
  7. `d7_conferir_partidas_bot.sql`: resultado das partidas contra bot conferido no servidor (chave `conferir_bot`).
     **Aplicada em 28/11/2026** (com a correcao do motivo no fim do arquivo). Fica desligada (`conferir_bot = off`) ate a postagem.
     Testada no banco com contas de teste e tudo desfeito: sem inicio, conta alheia, conferida, recusada, sem conferencia, ranqueada vs bot (o servidor troca a vitoria declarada pela conferida).
  8. `d8_rk_bot_abandono.sql`: ranqueada contra bot. Quem foge no meio leva derrota depois de 90 min (cfg `rk_fuga_min`, varredura `rk-bot-fugas` a cada 5 min no pg_cron); a vitoria conferida que chega depois desfaz; derrota declarada nao precisa de conferencia; empate fecha a partida (`rk_bot_empate`). So vale com `prog_estrito = on`.
     **Aplicada em 28/11/2026** (com a correcao de ordem no fim do arquivo). Testada no banco com conta de teste e tudo desfeito.
- `servidor/funcao/conferir-partida.ts`: a funcao do Supabase que refaz a partida com o motor do jogo (publicada).
- `servidor/motor/dev.js`: o motor desta versao, para testes (no site, o build gera `motor/<versao>.js`).
- `site/build.py`: o build que tambem gera o motor por versao.
- `perfil_originais/`: as bandeiras e molduras enviadas em 28/11 (Aurora, Gelo, Lua Roxa, Magma, Maré, Natal e Violeta), no tamanho original.
  O jogo usa versões reduzidas e medidas (bandeira 512×768, moldura 384×384 com o buraco no centro).
- `midia/`: os 6 vídeos novos de ultimate (Sakura, Turles e Goku Black SSJ Rose, japonês e dublado), já com o nome
  que o site usa em `media/`. Copiar para `media/` antes do build se não estiverem lá.
- `servidor/LIGAR_NA_POSTAGEM.sql`: o que rodar no dia da postagem (liga `prog_estrito`, `termos_exigir` e `salas_sorteio`).
  Hoje as três estão desligadas.
- O estado do banco ANTES destas mudanças está no schema `backup_20261127` do próprio Supabase.
- Sem dados de jogadores neste backup.

## Postagem 2 (29/11/2026, tarde)
- Site: main commit 33efadb, versao cb41c382f886 (anterior: 76808d3 / afc589ce5815).
- Entrou: kit exclusivo Streamersario (servidor/d9_kits_exclusivos.sql ja aplicado; avisos 4 e 5 enviados para Shynkzs e Neemeses),
  cursores por missao (Adaga das Sombras e Lamina da Tropa: 5 ranqueadas ou 10 da Fila Casual com o personagem no time,
  progresso no aparelho em za_cmis), bloqueio da ult grande dentro do quadro, Som e Aa ao lado de Missoes no menu,
  fundo de Missoes, icones do Tutorial e do lobby.
- Artes originais em perfil_originais/ (streamer_*, cursor_solo_leveling.png, cursor_aot.png); versoes do jogo em midia/.
- Opcoes do servidor continuam desligadas (so a etapa A esta feita).

## Postagem (29/11/2026, madrugada)
- Site atualizado: commit 76808d3 no main (versao afc589ce5815, motor/afc589ce5815.js no ar). O commit anterior, para voltar, e 9cc79c8.
- Antes de postar: conferencia completa dos 11 topicos. Corrigido: a escolha do "Morra por mim!" do Boujack do bot ficava fora da gravacao e a conferencia recusava a partida (1 em 130); a apresentacao de uma partida anterior dava erro no console.
- Servidor: so motor_base foi apontado para o site (etapa A). prog_estrito, termos_exigir, salas_sorteio e conferir_bot continuam DESLIGADOS ate o dono mandar (etapas B e C em servidor/LIGAR_NA_POSTAGEM.sql).

## Postagem 3 de 29/11 (noite)
- Site: commit fc428ca, versão 29f98440f614 (Patch 0.0.7 completo). Para voltar: 98dd81d (e8de02671832).
- Restauração conferida: build do backup 1d15ec4 gera index.html, sw.js e versao.json iguais byte a byte aos do commit 98dd81d.
- Postagem 4 de 29/11 (22h50): commit b944b47, versão 973a5a4c5fc5 (nerf do Elo de Dor: +40 de HP, 25% do dano). Voltar: fc428ca.
- Postagem 5 de 30/11 (00h55): commit 7b7fc9f, versão 797b0dc109f4 (tabela do draft v5, bans variados, builds de gu/ab, Zeni fora do histórico, uma conta por aparelho). Servidor: etapas B e C LIGADAS (prog_estrito, termos_exigir, salas_sorteio, conferir_bot = on) e sessao_unica = on. Para desligar, ver servidor/LIGAR_NA_POSTAGEM.sql e servidor/d10_sessao_unica.sql. Voltar o site: be717ba (desligar as opções ANTES).
