# Minefloor

Um campo minado moderno para navegador (computador e celular), com vários modos de jogo, Desafio Diário, mapas por código, pontuação, recordes e moedas.

O projeto é dividido em um **frontend** (React + TypeScript) e um **backend** (Java + Spring Boot) que evoluem juntos.

## Comece por aqui

| Quero... | Página |
|---|---|
| Jogar e entender as regras | [Jogando](Jogando) |
| Rodar o projeto na minha máquina | [Rodando o projeto](Rodando-o-projeto) |
| Ver o desenho geral | [Arquitetura](Arquitetura) |
| Entender o código (lógica e conceitos) | [Guia do Frontend](Guia-do-Frontend) · [Guia do Backend](Guia-do-Backend) |
| Ver o caminho de uma ação de ponta a ponta | [Como as partes se ligam](Como-as-partes-se-ligam) |
| Estudar os conceitos de programação usados | [Conceitos de programação](Conceitos-de-programacao) |
| Saber como os testes funcionam | [Testes](Testes) |
| Saber o estado de segurança e desempenho | [Segurança e desempenho](Seguranca-e-desempenho) |
| Saber o que vem a seguir | [Roadmap](Roadmap) |

## Estado atual

- ✅ Sprint 0 — fundação (monorepo, API, motor, testes, CI)
- ✅ Sprint 1 — núcleo jogável (tamanhos, dificuldades, bandeiras, chording, Clássico e Contra o Tempo, controles de celular, salvamento automático)
- ✅ Sprint 2 — progressão local (pontuação, recordes, moedas, Desafio Diário, jogar por código, compartilhar e exportar imagem)
- ✅ Sprint 3 — temas visuais (6), cores dos números, skins, modo daltônico em dominó, padrões, partículas, confete, parallax, cursor, Zen e destaque de vizinhos
- ✅ Sprint 4 — som procedural com combo musical, música de fundo, volumes separados, mudo, vibração e atalhos personalizáveis
- ✅ Sprint 5 — mapas grandes: virtualização acima de 2.500 células, zoom (Ctrl + roda, botões, pinça), minimapa
- ✅ Sprint 6 — loja (temas Natureza, Espaço e Hacker, paleta personalizada, skins), 7 conquistas, painel de estatísticas com gráficos e mapa de calor

Detalhes no [Roadmap](Roadmap).

## Princípios do projeto

1. **Sem banco enquanto der.** Tudo o que pode rodar só no navegador vem antes; o banco de dados entra na fase online.
2. **Frontend e backend nascem juntos**, já ligados por API quando há API.
3. **O motor do jogo é independente do desenho** e da geometria do tabuleiro.
4. **O celular é um cliente de primeira classe**, com controles próprios.
5. **Multi-idioma desde a primeira tela** (português, inglês, espanhol).
