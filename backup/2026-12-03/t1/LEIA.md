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
