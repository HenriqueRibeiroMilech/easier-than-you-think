# Easier Than You Think

Sistema semiautomatizado para produzir vídeos educativos, dinâmicos e bem-humorados sobre tecnologia, inteligência artificial, psicologia, comportamento, finanças, produtividade e curiosidades.

| Idioma  | Canal                        |
| ------- | ---------------------------- |
| `pt-BR` | Mais Fácil do Que Você Pensa |
| `en-US` | Easier Than You Think        |
| `es`    | Más Fácil de lo Que Crees    |

A meta é produzir dois temas originais por semana, cada um adaptado aos três idiomas. Cada vídeo longo terá cerca de 6 a 10 minutos e dará origem a três cortes verticais. Em quatro semanas, isso equivale a 24 vídeos longos e 72 cortes.

O personagem oficial dos três canais é um pato antropomórfico, ainda sem nome próprio, com corpo branco, bico e pés amarelos e contornos escuros marcantes. O traço 2D desenhado à mão, as expressões exageradas e o humor sarcástico dão unidade às três versões.

## Ambiente

As Etapas 5 e 6 foram auditadas no Windows com PowerShell. Os comandos de desenvolvimento usam Node.js e a CLI do Remotion. A execução no macOS continua pendente.

- Node.js 26 e pnpm 12.28.0.
- Git para versionamento e FFmpeg e FFprobe no PATH para análise audiovisual e conferência das exportações.
- TypeScript em modo estrito, ESLint e Prettier para as verificações locais.

Se precisar instalar a versão de pnpm usada pelo projeto, execute `npm install -g pnpm@12.28.0`. No diretório do projeto, execute os comandos abaixo.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm typecheck
```

Use `pnpm format` para aplicar a formatação. A fundação funciona sem configurar credenciais. O arquivo `.env.example` reserva os nomes das variáveis para as futuras integrações.

## Motor de edição

A Etapa 5 entrega um motor local em Remotion com storyboards por idioma, cenas React personalizadas, composições horizontais e verticais e exportação de cenas isoladas. A auditoria da Etapa 5.5 conferiu as composições originais no Windows e a exportação da demonstração nos três idiomas. [Auditoria do motor de edição](docs/editing-audit.md)

A prévia técnica tem cinco segundos a 30 FPS e usa a pose neutra do pato, a paleta e as fontes Bangers, Inter e Kalam de `brand/`.

| Comando                        | Resultado                                                            |
| ------------------------------ | -------------------------------------------------------------------- |
| `pnpm studio`                  | Abre o motor e as composições de desenvolvimento no Remotion Studio. |
| `pnpm render:preview`          | Gera `output/preview-landscape.mp4` em 1920 × 1080.                  |
| `pnpm render:preview:vertical` | Gera `output/preview-portrait.mp4` em 1080 × 1920.                   |

O idioma padrão é `pt-BR`. Alterar `language` no painel de propriedades do Studio atualiza o padrão da composição no código. Para renderizar em outro idioma sem alterar o padrão, crie um arquivo JSON com `{"language":"es"}` ou `{"language":"en-US"}` e passe seu caminho, como em `pnpm render:preview --props=./preview-props.json`.

Na primeira renderização, a CLI pode baixar o Chrome Headless Shell. O macOS precisa ser 15 ou posterior para o Remotion. [Requisitos do Remotion](https://www.remotion.dev/docs/) · [Navegador de renderização](https://www.remotion.dev/docs/options/browser-executable)

As skills oficiais em `.agents/skills/remotion-*/` cobrem o uso técnico do Remotion. Os manuais da marca e as 19 skills personalizadas continuam a orientar a identidade e a produção audiovisual. [Skills oficiais do Remotion](https://www.remotion.dev/docs/agents/skills)

### Storyboard e sequenciamento

No Studio, a pasta `Storyboards` abre a sequência de três cenas em `StoryboardLandscape` e `StoryboardPortrait`. Abra `StoryboardScene` para conferir uma cena isolada. Os arquivos em `episodes/storyboard-demo/` controlam os visuais, os enquadramentos e a sincronização em cada idioma. [Contrato do storyboard](docs/storyboard-engine.md)

| Comando                           | Resultado                                               |
| --------------------------------- | ------------------------------------------------------- |
| `pnpm render:storyboard`          | Gera `output/storyboard-landscape.mp4` em 1920 × 1080.  |
| `pnpm render:storyboard:vertical` | Gera `output/storyboard-portrait.mp4` em 1080 × 1920.   |
| `pnpm render:scene`               | Gera `output/storyboard-scene.mp4` com `compare-marks`. |
| `pnpm test:storyboard`            | Verifica o contrato e os cálculos da sequência.         |

Para renderizar outra cena, idioma ou formato, passe um arquivo JSON de propriedades com `--props=./storyboard-props.json`. Para a cena isolada, um exemplo é `{"sceneId":"read-signal","language":"es","format":"portrait"}`.

### Componentes de edição

No Remotion Studio, abra `EditingLandscape` ou `EditingPortrait` na pasta `EditingComponents`. Selecione `example` no painel de propriedades para ver uma demonstração isolada ou `all` para percorrer os exemplos. Os controles ajustam quadros, posição, intensidade, estilos e volume. As alterações feitas nesse painel são salvas como padrões da composição.

Use `pnpm render:editing` e `pnpm render:editing:vertical` para exportar as demonstrações locais. [Propriedades dos componentes e exemplos](docs/editing-components.md)

### Primeira cena audiovisual

Abra `AiOpeningLandscape` ou `AiOpeningPortrait` na pasta `Storyboards/Piloto-IA` do Studio. A montagem usa os primeiros 15 segundos da abertura de «Como a inteligência artificial realmente funciona?» em `pt-BR`.

| Comando                           | Arquivo                           |
| --------------------------------- | --------------------------------- |
| `pnpm render:ai-opening`          | `output/ai-opening-landscape.mp4` |
| `pnpm render:ai-opening:vertical` | `output/ai-opening-portrait.mp4`  |

A abertura usa o rig vetorial, reações ligadas às marcas do storyboard, um guia de fala com tempos estimados e dois efeitos locais. As duas cenas podem ser exportadas isoladamente por `StoryboardScene`, com `episodeId: "ep-001"` e o ID da cena. [Storyboard, mapa de eventos e locução temporária](episodes/ep-001/README.md)

## Personagem e animação

Na pasta Desenvolvimento do Studio, abra `CharacterVectorReview`, `CharacterRigControls`, `CharacterExpressions` ou `CharacterRigPlayground` para revisar vistas, articulação e expressões. `CharacterMovementGallery` cobre o repertório de atuação. `CharacterSpeechDemo` mostra oito formas de bico e eventos de fala fornecidos. `AnimationLibraryDemo`, `ObjectInteractionDemo` e `ObjectInteractionPortrait` demonstram foco, diagramas, adereços e figurino.

Execute `pnpm test:character` para verificar pose, atuação, âncoras e eventos de fala. A sincronização com locução humana permanece pendente. O reconhecimento fonético automático é trabalho futuro. [API do rig](docs/character-rig.md) · [Atuação](docs/character-movement.md) · [Eventos de fala](docs/character-speech.md) · [Biblioteca de animações](docs/animation-library.md)

## Organização

| Diretório         | Responsabilidade                                                        |
| ----------------- | ----------------------------------------------------------------------- |
| `brand/`          | Identidade visual, manual audiovisual e referências                     |
| `assets/`         | Materiais reutilizáveis entre episódios                                 |
| `src/`            | Componentes, animações, cenas, composições, modelos e schemas           |
| `episodes/`       | Pesquisa, storyboard e materiais de cada idioma, agrupados por episódio |
| `integrations/`   | Futuras conexões com Higgsfield e ElevenLabs                            |
| `scripts/`        | Comandos locais de produção e manutenção                                |
| `output/`         | Renderizações e exportações locais                                      |
| `.agents/skills/` | Skills de produção e revisão e guias técnicos do Remotion               |
| `references/`     | Catálogo e análises originais de referências audiovisuais               |
| `docs/`           | Decisões técnicas e procedimentos                                       |

- [Arquitetura](docs/architecture.md)
- [Roadmap](docs/roadmap.md)
- [Auditoria da Etapa 5](docs/editing-audit.md)
- [Auditoria da Etapa 6](docs/character-animation-audit.md)
- [Fluxo de produção](docs/production-workflow.md)
- [Fluxo entre skills](docs/skills-workflow.md)
- [Biblioteca de referências](references/README.md)
- [Catálogo de técnicas audiovisuais](references/techniques/catalog.json)
- [Orçamento](docs/budget.md)
- [Diretrizes de marca](brand/guidelines.md)
- [Manual de identidade audiovisual](brand/audiovisual-guidelines.md)
- [Manifesto dos materiais oficiais](brand/manifest.json)
- [Backlog de animação](docs/animation-backlog.md)
- [Exemplo de planejamento criativo](docs/examples/ai-video-plan.md)
- [Regras operacionais](AGENTS.md)
