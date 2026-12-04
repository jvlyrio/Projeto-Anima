# Registro de bugs (ETAPA 1) — base v693

Gravidade: crítico (trava/perde dados/segurança grave), alto (regra do jogo errada ou função quebrada), médio (estado errado, mas a partida segue), baixo (visual, texto, detalhe).

## Motor (partida)
B01 médio — Golpe em alvo já derrotado roda de novo a derrota e a passiva de reviver.
- Onde: hit() não confere se o alvo ainda está vivo; die() revive o Gohan SSJ2 (e Turles, Pedra Divina) sem conferir u.alive.
- Como reproduzir: Mikasa líder de um lado; Gohan SSJ2 do outro com 3 de HP e PARALISIA; Kefla usa Impacto Veloz! nele. A PARALISIA impede o reviver e ele cai; o mesmo golpe continua (FRAGILIDADE → dano da líder Mikasa) e o Gohan "revive" morto: fica derrotado com 100 de HP, IMUNE e o histórico diz "reviveu com o HP completo". (testes/casos/g2_morto.js; visto 6 vezes em 405 partidas bot × bot)
B02 médio — Aliado em Fôlego final (líder Jin Woo, "sem corpo") recebe cura e dano.
- Onde: heal() e hit() não olham u.jwFs; o comentário do código diz que ele não pode ser alvo.
- Efeitos: fica com HP sem corpo; Turles nesse estado "revive" com 75 de HP e logo "sai de campo" com 75 de HP (derrotado com vida). Visto em 4 de 405 partidas.
B03 médio — Energia negativa. Causa: o 2º golpe do Mini Goku SSJ4 sai de graça, então o custo da fila depende da ordem. Mudar a ordem (janela "Ordem das habilidades" do jogador, ou o bot Extremo testando permutações da fila) podia deixar a fila mais cara do que a Energia do time, e a cobrança na execução deixava a Energia negativa. Reproduzido: Kamehameha (Essência) e depois Chuva de Energia com 1 de Energia; trocar a ordem fazia a fila custar 2. Visto 3 vezes em 945 partidas.

## Telas
B04 baixo — Celular em pé estreito (320 a 390 px): os botões flutuantes "Lista de amigos" e "Chat geral" cobrem parte do menu ("Configurações" a 320 px e a faixa "Escolha como quer jogar").
B05 baixo — 320 px: o botão "Missões" do topo começa 11 px fora da tela (o texto aparece inteiro).

## Textos das habilidades (regra: sem nome do personagem no texto)
B06 baixo — 13 textos citam o próprio personagem: Arale (Toon Force), Kefla (Aura Incontrolável), Goku Instinto Superior (A verdadeira luta começa agora), Turles (Explosão Meteoro!), Android 17 + 18 (Troca), Sasuke (Enton: Ikazuchi, Bomba Elétrica, Susano Perfeito), Naruto (Clones das Sombras, Modo Sábio dos Seis Caminhos, Kuramaaaaa!!!), Levi (Manobra Tridimensional), Eren (Fúria Descontrolada). Mexer no texto é decisão do dono (PENDENTE 2).

B11 (falso alarme) — Só no link de teste: o painel "Demonstração da Temporada 1" espreme o editor "Personalizar perfil" no celular em pé (390 px): título e abas cortados e rolagem para o lado. No site o painel não aparece e o editor cabe (14 a 376 px). (teste antigo img_t, Moldura e Borda em pé)
B12 baixo — Aba escondida: até 2 raios da Aura Incontrolável que já estavam agendados ainda nascem depois de a aba ficar escondida (teste zfx_t 15, repetido sozinho: falha igual).
B13 baixo — Duas abas: a segunda para o script com um erro de propósito ("Projeto Ânima aberto em outra aba"), que aparece como erro no console. O aviso "Jogar aqui" funciona.

## Repositório
B07 baixo — site/src/projeto-anima.html (a fonte do build segundo o README) está na Postagem 21; as Postagens 22 e 23 foram montadas de outro arquivo.

## Servidor (só leitura; nada aplicado)
B08 baixo — nick aceita < e > (nick_limpo não tira). O jogo escapa o nick em todas as telas que conferi (chat, amigos, ranking, perfil), então não achei XSS; tirar no servidor seria uma segunda proteção (script para aprovar).
B09 baixo — 15 funções auxiliares (pve.*, conq.*) sem search_path fixo (aviso do Supabase). Não são SECURITY DEFINER expostas; risco baixo.
B10 baixo — esquema backup_20261128_convidados guarda cópia de dados de jogadores de 28/11 (RLS ligado, fora da API). Apagar é decisão do dono.

## Conferido sem problema (continuação)
- 18 baterias de testes antigas rodadas de novo no v693: Zonas (21 de 22; a que falha é a B12), Erga-se 13/13, ordem do começo 15/15, efeitos Parte A integrados 14/14, balão e diálogos da equipe 7 19/19, Kefla 13/13, zona 7/7, som (PERIGO/BOSS BATTLE, pular para o som) 17/17, narrador 56/56, Mikasa dublada, Byakugou, Torre 15 andares 11/11, Boss rush 17/17, motor PvE 25/25, tutorial "Aprender jogando" até o último passo, ícones (16 chaves, nenhuma quebrada), imagens (12 de 14; as 2 que falham são a B11).
- Robustez: armazenamento cheio (5 MB), recarregar no meio da partida (volta no mesmo turno e HP), duas abas, relógio 400 dias adiantado e atrasado, sem rede: nenhum erro e partida até o fim.
- Música para quando a página fica escondida (volume vai a 0 em menos de 1 s).

## Conferido sem problema
- 405 partidas bot × bot (normal, treino, Torre, Sobrevivência, Boss rush, Mutador, Desafio do dia, Sorteio total, Espelho): nenhuma exceção, nenhuma partida sem fim (máx. 50 turnos), nenhum erro no console.
- Varredura de 33 telas em 10 tamanhos (320×568 a 1920×1080) clicando em botões e abas: 0 erros no console; o único erro engolido é o navegador recusando som antes do primeiro toque (esperado).
- RLS: cada tabela pública só deixa ler o próprio dado (ou passa por função); funções adm_* exigem admin (conq.adm()); convite_admin_* exigem admin; prog_estrito ligado (EXP vem do servidor); fila ranqueada confere nível no servidor.
- Fórmula de EXP (100 + 25 × (N − 1)), Ecos no 5, ranqueada no 10.
- Todos os 136 ícones de habilidade existem e são imagem.
