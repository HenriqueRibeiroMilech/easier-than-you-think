# Arquitetura

O projeto usa um único pacote Node.js com pnpm e TypeScript estrito. Os comandos usam a CLI do Remotion e scripts Node.js com APIs de caminhos e arquivos multiplataforma. O Windows foi validado. A confirmação em macOS 15 ou posterior depende de uma execução nesse sistema. [Auditoria da Etapa 5](editing-audit.md)

## Limites entre as partes

| Caminho                               | Responsabilidade                                                                            |
| ------------------------------------- | ------------------------------------------------------------------------------------------- |
| `brand/`                              | Identidade oficial do pato, cores, tipografia, logos, banners e referências                 |
| `assets/`                             | Personagens, fundos, objetos, músicas e efeitos sonoros reutilizados em mais de um episódio |
| `episodes/`                           | Pesquisa, storyboard e dados de produção por episódio e idioma                              |
| `src/components/` e `src/animations/` | Elementos visuais e movimentos reutilizáveis                                                |
| `src/scenes/` e `src/templates/`      | Cenas personalizadas e modelos opcionais para sequências recorrentes                        |
| `src/compositions/`                   | Montagem das cenas na ordem e tempos definidos para cada idioma e formato                   |
| `src/schemas/`                        | Validação de dados de entrada com Zod                                                       |
| `integrations/`                       | Futuras operações de geração com Higgsfield e ElevenLabs, separadas da renderização         |
| `scripts/` e `output/`                | Operação local e resultados das renderizações                                               |

O motor de edição recebe o storyboard validado, os dados do idioma e os assets locais. Uma cena pode usar elementos declarativos, código React específico ou ambos. Identificadores estáveis permitem revisar, renderizar ou substituir uma cena sem regenerar os insumos das demais. Para corrigir duração em um idioma, ajuste sua sincronização e remonte a composição correspondente.

O [manifesto da marca](../brand/manifest.json) reúne os arquivos oficiais usados pelo motor e pelas skills. Resolva os caminhos a partir da pasta do manifesto, `brand/`. As variações de logo e banner usam as chaves `pt-BR`, `en-US` e `es`.

## Entrada do Remotion

`remotion.config.ts` aponta para `src/index.ts`, que registra as composições. `scripts/storyboard/public-media.ts` prepara a pasta pública temporária com as fontes e imagens da marca usadas pelo motor, as amostras do laboratório e os assets declarados nos storyboards. Cada arquivo conserva seu caminho relativo ao projeto, com uma única cópia por caminho. A cópia aceita arquivos regulares nos caminhos declarados e ignora redirecionamentos por links simbólicos ou junções. `staticFile()` fornece os URLs e as composições esperam o carregamento dos TTF locais.

Os schemas em `src/schemas/` validam a estrutura. `src/compositions/storyboard-plan.ts` resolve as referências, valida as marcas locais e calcula as sobreposições. `calculateMetadata` confere a mídia da renderização pedida e entrega dimensões, FPS e duração ao Remotion. A sequência completa valida as emendas entre cenas. A cena isolada mantém as marcas locais, começa no frame zero e pode ser trabalhada enquanto a edição vizinha ainda está em andamento. [Contrato e decisões](storyboard-engine.md) · [Comandos do motor](../README.md#motor-de-edição)

## Estrutura de um episódio

A abertura `ep-001` já tem storyboard compartilhado, efeitos locais e timing em `pt-BR`. A estrutura prevista para um episódio com todas as versões segue abaixo.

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

## Implementado e planejado

Remotion, React, Zod e SVG gerado em código compõem a edição local. FFmpeg e FFprobe atendem à preparação de mídia, à análise de referências e à inspeção das exportações. Os assets oficiais continuam acessíveis pelas composições de revisão e pelos exemplos da Etapa 5.

A Etapa 6.1 acrescenta a geometria estática do personagem oficial em `src/components/character/`. As vistas frontal, em três quartos e lateral receberam aprovação visual após revisão na composição `CharacterVectorReview`, na pasta Desenvolvimento do Studio. [Construção e validação do personagem](character-vector.md)

A Etapa 6.2 acrescenta o `DuckRig` sobre essas três vistas. Os controles de pose e as expressões são resolvidos em TypeScript, e as composições de desenvolvimento mostram amostras determinísticas por frame. [API e validação do rig](character-rig.md)

A Etapa 6.3 organiza os movimentos e as reações em `src/animations/character/`. Cada cena escolhe as camadas de atuação e define as marcas de objeto, pausa e revelação. A galeria `CharacterMovementGallery` demonstra os gestos, o apoio dos pés e a composição dos controles. [Biblioteca de atuação](character-movement.md)

A Etapa 6.4 acrescenta as oito formas oficiais de bico e o contrato de fala por cena e idioma. As marcas manuais ou importadas controlam o bico em diálogo. A expressão, o olhar e os gestos continuam em canais próprios durante a fala e a escuta. [Formas de boca e trilhas de fala](character-speech.md)

A Etapa 6.5 amplia a amostragem de movimento e os componentes de foco e evidência da Etapa 5. O rig expõe matrizes de ancoragem para adereços e figurinos. As camadas e as transferências entre asa e superfície são decididas na cena React. [Biblioteca de animações e interações](animation-library.md)

Na abertura do piloto, o roteiro localizado fornece as marcas. `compileStoryboard` valida a ordem exigida pelo renderizador e entrega tempos locais. As cenas React em `src/scenes/ai-opening.tsx` escolhem enquadramento por formato e amostram o `DuckRig` nas marcas de diagnóstico, reação, previsão e definição. A composição completa e `StoryboardScene` usam o mesmo plano. A trilha de visemas é opcional por cena e permanece na API de atuação. A abertura usa bico em repouso, efeitos locais e guia estimado. [Auditoria da Etapa 6](character-animation-audit.md)

A expansão da biblioteca, a locução humana da abertura, a adaptação do piloto para os outros idiomas e as integrações externas aparecem no roadmap conforme a etapa. [Roadmap](roadmap.md)
