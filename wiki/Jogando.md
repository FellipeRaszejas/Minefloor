# Jogando

## Objetivo
Abra todas as células **sem bomba**. O número numa célula aberta diz quantas bombas existem nas **8 células vizinhas** (horizontais, verticais e diagonais).

## Tamanhos e dificuldades

| Tamanho | Células |
|---|---|
| Pequeno | 9x9 |
| Médio | 16x16 |
| Grande | 30x16 |
| Personalizado | de 5x5 até 100x100 (no celular, até 2.500 células) |

| Dificuldade | Bombas (% das células) | Multiplicador de pontos |
|---|---|---|
| Fácil | ~12% | 1,0 |
| Médio | ~16% | 1,5 |
| Difícil | ~21% | 2,0 |
| Extremo | ~25% | 3,0 |

O **primeiro clique nunca explode**: a célula clicada e suas vizinhas ficam livres de bombas.

## Controles

### Computador
| Ação | Padrão | Com "Inverter botões" |
|---|---|---|
| Abrir célula | botão esquerdo | botão direito |
| Marcar bandeira | botão direito | botão esquerdo |
| Abrir os vizinhos de um número (*chording*) | clicar no número já aberto | idem |
| Reiniciar com a mesma configuração | tecla **R** | idem |

*Chording:* clicar num número aberto cujas bandeiras ao redor são **iguais** ao número abre automaticamente todos os outros vizinhos. Se alguma bandeira estiver errada, você perde.

### Celular
- Uma **barra no rodapé** alterna **⛏️ Cavar** e **🚩 Bandeira**.
- **Segurar** o dedo faz a ação contrária à do modo atual.
- **Modo canhoto** (em "Controles", na tela inicial) move a barra para a esquerda.
- Arrastar com o dedo rola o tabuleiro.

## Modos
- **Clássico:** cronômetro que sobe; vence quem limpa no menor tempo.
- **Contra o Tempo:** você tem um limite; se chegar a 00:00 antes de limpar, perde.
  - Limite = células seguras × segundos por célula (0,6 / 0,8 / 1,0 / 1,2 conforme a dificuldade), mínimo de 30 s.
  - Exemplos: 9x9 Fácil = 0:43 · 16x16 Médio = 2:52.

## Pontuação
```
base  = células reveladas × 10 × multiplicador da dificuldade
bônus = 1 + (tempo de referência − seu tempo) / tempo de referência   (só se vencer; mínimo 1)
total = base × bônus
```
O tempo de referência é o limite do Contra o Tempo para o mesmo mapa. Quanto mais rápido, maior o bônus (até o dobro). Na derrota vale só a base.

## Moedas
- Vitória: **1 moeda a cada 100 pontos** (mínimo 1). Derrota não dá moedas.
- Primeira vitória do Desafio Diário no dia: **+25 de bônus**.
- As moedas são do jogo (não existe compra com dinheiro real).

## Desafio Diário
Um mapa por dia, **igual para todos**, com a célula inicial segura destacada em verde. O "dia" muda à meia-noite **UTC**. **Só a primeira tentativa conta** (a que começa no primeiro clique); as seguintes são treino e não dão recorde nem moedas.

## Jogar por código
Todo mapa de seed tem um código, por exemplo `S16x16-D2-CL-d20261214`:

| Parte | Significa |
|---|---|
| `S16x16` | tamanho |
| `D2` | dificuldade (1 a 4) |
| `CL` ou `TA` | Clássico ou Contra o Tempo |
| `d20261214` | a semente do mapa |

Cole o código de um amigo para jogar **exatamente o mesmo mapa**. Partidas por código não contam para recordes nem dão moedas (o mapa pode ser repetido e decorado).

## Recordes
O jogo guarda, **por formato** (tamanho + dificuldade + modo), suas melhores pontuações e o melhor tempo. Ficam apenas no seu aparelho.

## Salvamento automático
Se você fechar a aba no meio de uma partida, ao voltar aparece **Continuar partida**, de onde parou. O cronômetro não corre enquanto a aba está fechada.

## Fim de jogo
- **Derrota:** a tela treme, a bomba que explodiu é destacada e as bombas que você não marcou aparecem uma a uma (da mais próxima para a mais distante); por último, as bandeiras erradas recebem um **✕**.
- **Vitória:** todas as bombas ganham bandeira.
- Em ambos: **Compartilhar** (resumo em emojis para colar no WhatsApp ou X) e **Salvar imagem** (PNG do tabuleiro com estatísticas).

## Idiomas
Português, inglês e espanhol, na tela inicial. A escolha fica salva.

## Aparência (Sprint 3)
Em **Aparência, som e atalhos**, na tela inicial:
- **Tema:** Clássico retrô, Neon, Glassmorphism, Pastel, Flat ou Alto contraste. Troca na hora, sem recarregar.
- **Cores dos números:** do tema, vivas, oceano ou monocromático.
- **Estilo dos números:** dígito, **dominó** (pontos, para daltonismo; funciona até 24) ou **padrões** (texturas de fundo, além da cor).
- **Bandeira e bomba:** escolha entre os símbolos disponíveis.
- **Fundo que acompanha o mouse:** liga ou desliga o efeito de profundidade (só com mouse).

**Modo Zen** (tecla **Z** ou botão): esconde cabeçalho e dicas; só o tabuleiro fica na tela. Para sair, clique no botão do canto ou tecle Z de novo.

**Ferramenta bandeira** (tecla **F** ou botão, no computador): com ela ativa, o botão esquerdo marca bandeira e o direito abre. O cursor muda para indicar a ferramenta.

**Destaque de vizinhos** (computador): ao passar o mouse sobre um número, as células ao redor ganham contorno.

## Som e vibração (Sprint 4)
- O som é gerado pelo próprio jogo, sem arquivos. Ele começa depois do primeiro clique (exigência dos navegadores).
- **Combo musical:** aberturas seguidas em menos de 1,2 segundo sobem de tom, numa escala. Quando o combo quebra, o tom volta ao início.
- **Música de fundo** baixa e em loop.
- Controles separados para **música** e **efeitos**, e um botão para **silenciar tudo** (tecla **M**).
- **Vibração** (Android): pulso ao colocar bandeira e vibração forte na explosão. No iPhone, o navegador não permite.

## Atalhos personalizáveis (Sprint 4)
Em **Atalhos**, toque em "Alterar" e pressione a nova tecla. O jogo avisa se a tecla já for de outra ação ou se for reservada pelo navegador. "Restaurar atalhos padrão" volta ao original.

| Ação | Padrão |
|---|---|
| Reiniciar | R |
| Ferramenta bandeira | F |
| Modo Zen | Z |
| Silenciar | M |
| Voltar ao menu | Esc |

## Efeitos visuais
- **Explosão:** partículas saem da bomba que explodiu, e a tela treme.
- **Vitória:** chuva de confete.
- **Revelação na derrota:** as bombas aparecem uma a uma, e as bandeiras erradas recebem um ✕.
- Quem pediu "reduzir movimento" no sistema vê animações mais curtas e sem partículas.

## Mapas grandes (Sprint 5)
- Mapas com mais de 2.500 células só mostram as linhas da tela. Você não percebe a diferença, só que a rolagem fica fluida.
- **Zoom:** Ctrl + roda do mouse, ou os botões − / + / 100% acima do tabuleiro. No celular, use a pinça com dois dedos.
- **Minimapa** (canto inferior direito): mostra o mapa inteiro e onde você está. Toque nele para ir até aquele ponto.

## Loja, conquistas e estatísticas (Sprint 6)
Em **🏪 Loja, conquistas e estatísticas**, na tela inicial:
- **Loja:** compre com moedas do jogo (não há dinheiro real). Depois de comprar, toque em **Equipar** para usar. Temas Natureza, Espaço e Terminal hacker; bandeiras e bombas extras; e a **paleta personalizada**, em que você escolhe as cores do tema Personalizado.
- **Conquistas:** sete no total (sem bandeiras, relâmpago, azar total, mestre do chording, desarmador de Extremo, diário em dia e veterano). Os selos aparecem no resultado da partida.
- **Estatísticas:** partidas, vitórias, taxa, tempo médio das vitórias por dia, vitórias por dificuldade e um mapa de calor das suas partidas nas últimas 12 semanas.

Temas e skins gratuitos: Clássico, Neon, Glassmorphism, Pastel, Flat, Alto contraste, bandeira clássica e bomba padrão. Os efeitos (partículas, confete, parallax) continuam gratuitos.
