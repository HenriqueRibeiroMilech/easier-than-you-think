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

O ambiente principal é Windows com PowerShell e VS Code. Os comandos de desenvolvimento também se aplicam ao macOS.

- Node.js 26 LTS e pnpm 12.28.0.
- Git para versionamento e FFmpeg no PATH quando começar a produção audiovisual.
- TypeScript em modo estrito, ESLint e Prettier para as verificações locais.

Se precisar instalar a versão de pnpm usada pelo projeto, execute `npm install -g pnpm@12.28.0`. No diretório do projeto, execute os comandos abaixo.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm format:check
pnpm typecheck
```

Use `pnpm format` para aplicar a formatação. A fundação funciona sem configurar credenciais. O arquivo `.env.example` reserva os nomes das variáveis para as futuras integrações.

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
| `.agents/skills/` | Skills de produção e revisão                                            |
| `references/`     | Catálogo e análises originais de referências audiovisuais               |
| `docs/`           | Decisões técnicas e procedimentos                                       |

- [Arquitetura](docs/architecture.md)
- [Roadmap](docs/roadmap.md)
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
