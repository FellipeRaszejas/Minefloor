# Arquitetura

## Visão geral

```mermaid
flowchart LR
    subgraph Navegador["Navegador (minefloor-frontend)"]
        UI["Telas<br/>(React)"]
        ST["Estado<br/>(Zustand)"]
        EN["Motor do jogo<br/>(TypeScript puro)"]
        LS[("localStorage<br/>IndexedDB")]
        UI --> ST --> EN
        ST --> LS
    end
    subgraph Servidor["Servidor (minefloor-backend)"]
        CT["Controllers<br/>(Spring)"]
        EJ["Motor Java<br/>(geração por seed)"]
        CT --> EJ
    end
    ST -- "GET /api/daily, /api/health, /api/time" --> CT
    FX[("shared/fixtures")]
    EN -. "mesmos casos de teste" .- FX
    EJ -. "mesmos casos de teste" .- FX
```

Na **Fase A** (atual), o servidor não tem banco nem estado. Quase tudo roda no navegador; o servidor existe para o que precisa ser igual para todos (a data e o código do Desafio Diário).

## Decisões principais

| Tema | Decisão |
|---|---|
| Frontend | React + TypeScript + Vite + Tailwind CSS; estado com Zustand; textos com react-i18next |
| Backend | Java 21 + Spring Boot (Maven) |
| Banco | Nenhum na Fase A. Na Fase B: PostgreSQL + Redis |
| Renderização do tabuleiro | Células em DOM com `React.memo`; animações em CSS; virtualização acima de ~2.500 células (desktop) |
| Animações de interface | Framer Motion apenas em menus e modais, nunca por célula |
| Motor do jogo | Independente de geometria (interface `Topology`) e de React |
| Aleatoriedade | PRNG determinístico (cyrb53 + sfc32), idêntico em TypeScript e Java |
| Mapas compartilhados | Gerados a partir de um código; célula inicial segura destacada |
| Persistência local | `localStorage` (preferências, partida salva) e `IndexedDB` (histórico, moedas) |
| Celular | Limite de 2.500 células; controles próprios |

## API (Fase A)

| Rota | Retorno |
|---|---|
| `GET /api/health` | `{ "status": "UP", "phase": "A" }` |
| `GET /api/time` | `{ "epochMs": ..., "iso": "..." }` hora oficial em UTC |
| `GET /api/daily` | `{ "date": "2026-12-14", "seedCode": "S16x16-D2-CL-d20261214", "config": {...} }` |

## Duas implementações do motor: como não divergem
O gerador de mapas existe em TypeScript (no navegador) e em Java (no servidor). Para garantir que gerem **o mesmo mapa**:
1. o algoritmo é especificado com precisão (hash → gerador → sorteio);
2. os arquivos de `shared/fixtures` guardam resultados esperados;
3. os **testes dos dois lados** conferem contra esses arquivos.

Veja o fluxo em [Como as partes se ligam](Como-as-partes-se-ligam#6-o-mesmo-mapa-em-typescript-e-em-java-o-contrato).

## Estrutura de pastas

```
minefloor-frontend/src/
├─ engine/      regras do jogo (sem React)
├─ store/       estado compartilhado
├─ features/    telas (home, game)
├─ render/      tabuleiro, animações, PNG
├─ storage/     gravação local
├─ progress/    lógica dos recordes
├─ api/         cliente do backend
└─ i18n/        textos

minefloor-backend/src/main/java/com/minefloor/
├─ system/      /api/health e /api/time
├─ daily/       /api/daily
└─ engine/      geração de mapa por seed
```

## Fase B (planejada)
- PostgreSQL (com migrações Flyway) para contas, perfis, histórico, replays e rankings.
- Redis para salas, placares ao vivo e limite de requisições.
- Spring WebSocket (STOMP) para partidas em tempo real.
- Spring Security + JWT para autenticação.
- O servidor passa a ser **autoritativo**: valida jogadas e tempos reproduzindo as partidas com o motor Java.

Mais detalhes no [Roadmap](Roadmap).
