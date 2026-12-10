# Arquitetura

O projeto usa um único pacote Node.js com pnpm e TypeScript estrito. O ambiente principal é Windows com PowerShell, com suporte previsto para macOS. Utilize caminhos relativos nos dados e as APIs de caminho e arquivos do Node.js quando houver scripts.

## Limites entre as partes

| Caminho                               | Responsabilidade                                                                            |
| ------------------------------------- | ------------------------------------------------------------------------------------------- |
| `brand/`                              | Identidade oficial do pato, cores, tipografia, logos, banners e referências                 |
| `assets/`                             | Personagens, fundos, objetos, músicas e efeitos sonoros reutilizados em mais de um episódio |
| `episodes/`                           | Pesquisa, storyboard e dados de produção por episódio e idioma                              |
| `src/components/` e `src/animations/` | Elementos visuais e movimentos reutilizáveis                                                |
| `src/scenes/` e `src/templates/`      | Cenas personalizadas e modelos opcionais para sequências recorrentes                        |
| `src/compositions/`                   | Montagem das cenas na ordem e tempos definidos para cada idioma e formato                   |
| `src/schemas/`                        | Futura validação dos dados de produção com Zod                                              |
| `integrations/`                       | Futuras operações de geração com Higgsfield e ElevenLabs, separadas da renderização         |
| `scripts/` e `output/`                | Operação local e resultados das renderizações                                               |

O motor de edição receberá o storyboard validado, os dados do idioma e os assets locais. Uma cena poderá usar componentes reutilizáveis ou código específico. Identificadores estáveis permitirão revisar, renderizar ou substituir uma cena sem regenerar os insumos das demais. Para corrigir duração em um idioma, ajuste sua sincronização e remonte a composição correspondente.

O [manifesto da marca](../brand/manifest.json) reúne os arquivos oficiais para uso futuro pelo motor e pelas skills. Resolva os caminhos a partir da pasta do manifesto, `brand/`. As variações de logo e banner usam as chaves `pt-BR`, `en-US` e `es`.

## Estrutura de um episódio

O exemplo descreve como organizar o primeiro piloto quando sua produção for autorizada.

```text
episodes/
└── ep-001/
    ├── research.md
    ├── storyboard.json
    ├── assets/
    ├── pt-BR/
    ├── en-US/
    └── es/
```

- `research.md` concentra pauta, fontes e fatos checados.
- `storyboard.json` descreve a ordem das cenas, seus identificadores, a intenção visual e os assets compartilhados.
- `assets/` dentro do episódio reúne os visuais usados em mais de um idioma. Materiais aproveitados entre episódios ficam na pasta `assets/` da raiz.
- As pastas dos idiomas concentram roteiro, textos de tela, narração, legendas e sincronização da respectiva versão. Cada versão pode adaptar a duração e as referências culturais.

## Reprodução e armazenamento

Versione fontes, dados, identificadores, caminhos relativos, licenças e assets leves. Para cada insumo pesado necessário, registre a origem, o local de recuperação e o caminho em que ele deve ser restaurado. A pasta ignorada `.local-media/` está disponível para mídia pesada fora dos formatos já cobertos pelo Git. Guarde cópias recuperáveis dos insumos usados na edição e grave as exportações em `output/`.

## Tecnologias previstas

Remotion, React e SVG comporão a edição programática. FFmpeg será usado na preparação de mídia e nas exportações que precisarem de conversão. Higgsfield fornecerá imagens e clipes sob demanda. ElevenLabs fornecerá narração. Codex, skills e MCP poderão apoiar etapas específicas. Notion servirá à organização editorial externa, Git e GitHub ao versionamento e DaVinci Resolve a ajustes manuais ocasionais.
