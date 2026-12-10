# Projeto Ânima

Jogo de navegador por turnos de Dragon Ball, no estilo do Naruto Arena.

**Jogar:** https://jvlyrio.github.io/Projeto-Anima/

## Como o repositório está organizado

- `index.html` — o site publicado (gerado, não editar à mão).
- `src/projeto-anima.html` — o jogo (fonte). É o mesmo arquivo da versão que roda no Claude.
- `src/zsb.js` e `src/zsb.css` — ligação com o Supabase: login (convidado, e-mail, Google, Discord), salas online, chat e progresso salvo.
- `media/` — vídeos e imagens grandes.
- `build.py` — gera o `index.html` a partir de `src/projeto-anima.html`.
- Os testes automáticos (Playwright) ficam fora do site publicado, junto das cópias de trabalho.

## Atualizar o site

```
python3 build.py src/projeto-anima.html
git add -A && git commit -m "..." && git push
```

O GitHub Pages publica sozinho em cerca de 1 minuto.
