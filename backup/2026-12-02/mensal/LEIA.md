# Desafios do mês (02/12/2026)

Arquivo do jogo: refeito do zero por `reconstroi_pm.sh` a partir de `../desafios/antes_desafios.html`
(motor e telas dos Desafios, espaço, e depois `aplicar_pm_motor.py` + `aplicar_pm_ui.py`).
`antes_mensal.html` = link de teste v669 (antes desta mudança).

- aplicar_pm_motor.py: o resumo por personagem (evPc) ganha mk, dano, deb e cura. Só lê a partida.
- aplicar_pm_ui.py: lobby (item e painel), moldura do mês (pfMoSrc), módulo pm_ui.js/.css.
- pve_ui.js: tirou o modo "Desafios por personagem" do menu Desafios; carrega a demonstração nova.
- pve_demo.js: demonstração (só no link de teste) com os Desafios do mês locais.

Testes (testes/): réplica local do banco (reset.sh precisa de 01_tabelas.sql, 02_rls.sql, 03_funcoes.sql e
04_gatilhos_cfg_grants.sql, tirados da produção só por leitura com extrai.py + monta.py; esses SQL e os SQL
de entrega NÃO ficam no GitHub).
