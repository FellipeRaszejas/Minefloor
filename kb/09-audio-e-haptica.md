# 09 — Áudio e vibração

## Áudio procedural
- Sem arquivos `.mp3` obrigatórios: sons gerados por **Web Audio API** (SFX simples) e **Tone.js** (música e timbres mais ricos).
- Eventos com som: clique, bandeira, abertura em cadeia, vitória, explosão.
- **Combo musical:** aberturas em sequência rápida sobem de tom numa escala musical (não aleatório), voltando ao tom base quando o combo quebra.
- O áudio só inicia após a primeira interação do usuário (exigência dos navegadores).

## Volume
- Sliders separados: **música de fundo** e **efeitos (SFX)**.
- Botão de mute global sempre visível.
- Preferências salvas localmente.

## Vibração (háptica)
- Leve ao fincar bandeira; intensa na explosão.
- Usa `navigator.vibrate`.
- **Limitação conhecida:** o Safari do iPhone não suporta vibração por web. Funciona no Android; no iPhone fica sem vibração (sem erro).
- Opção para desligar nas configurações.
