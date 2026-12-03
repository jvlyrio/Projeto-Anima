# Backup 03/12/2026: molduras da Temporada 1 (link de teste v672)

- `antes_t1.html`: o arquivo de antes (v671, md5 71143eef…).
- `z-arena.html`: o arquivo novo (v672, md5 fded7444…).
- `scripts/`: como o arquivo foi montado. `reconstroi_pm.sh` parte de `backups/antes_desafios.html` e aplica, em ordem: motor e telas dos Desafios, espaço, Desafios do mês e `aplicar_t1_ui.py` (Temporada 1).
- `scripts/t1_demo.js`: demonstração do link de teste (no link: `/_blob/11dfdea9d98f00003074007d9aab23e2`). O site nunca carrega.
- `molduras_t1/`: as 8 molduras dos Desafios em 384 px (arte do dono, reduzida de 1254 px).
- `testes/`: SQL (réplica local), telas (réplica local), demonstração e desfazer.

O SQL (Conquistas e Desafios) e a Edge Function não ficam no GitHub.
