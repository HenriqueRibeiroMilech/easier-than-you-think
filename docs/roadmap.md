# Roadmap

## Fundação

Concluída. Git e pnpm inicializados, TypeScript estrito e verificações locais configurados, diretórios organizados e arquitetura, produção e orçamento documentados.

## Etapa 3 — Identidade visual oficial

Documentação e organização concluídas. O pato antropomórfico é a identidade compartilhada pelos três canais. O [manual de marca](../brand/guidelines.md), a [paleta](../brand/colors/palette.json), as [diretrizes tipográficas](../brand/typography/guidelines.md) e o [manifesto](../brand/manifest.json) estão definidos. As fontes oficiais foram incluídas com suas licenças e conferidas nos três idiomas. As 16 imagens fornecidas foram verificadas. A ficha geral em WebP segue pendente e a prancha de cenas está disponível em seu caminho original.

## Etapas propostas

Cada etapa depende de autorização antes de começar.

1. **Piloto local.** Definir o storyboard mínimo com Zod, implementar a primeira composição em Remotion e testar uma cena curta com assets locais. Verificar a edição isolada de uma cena e a montagem do resultado.
2. **Episódio e localização.** Produzir um piloto em `pt-BR`, adaptá-lo para `en-US` e `es` e conferir o reaproveitamento de visuais com sincronização própria por idioma. Experimentar três cortes verticais por versão.
3. **Geração assistida.** Conectar Higgsfield e ElevenLabs em incrementos, com estimativa de custo, registros, cache e limites de novas tentativas antes de autorizar chamadas pagas.
4. **Rotina de produção.** Implementar as skills que reduzam trabalho repetitivo, medir custos e tempo por episódio e ajustar o fluxo antes de aumentar a frequência.

## Skills planejadas

Os arquivos das skills serão adicionados a `.agents/skills/` conforme as etapas de produção.

| Skill                 | Responsabilidade                                                               |
| --------------------- | ------------------------------------------------------------------------------ |
| `channel-identity`    | Manter a identidade visual e editorial dos três canais                         |
| `creative-direction`  | Definir abordagem visual, ritmo e linguagem de um episódio                     |
| `script-writer`       | Transformar pesquisa checada em roteiro narrável                               |
| `storyboard`          | Organizar cenas, intenção visual e necessidades de mídia em dados estruturados |
| `image-generation`    | Preparar e acompanhar a geração de imagens aprovadas                           |
| `video-generation`    | Preparar clipes curtos e reaproveitar materiais de aprovação anterior          |
| `character-animation` | Aplicar poses, expressões e movimentos do personagem em SVG                    |
| `voiceover`           | Preparar narração, pronúncia e arquivos de áudio por idioma                    |
| `video-editor`        | Montar cenas, composições e renderizações                                      |
| `sound-design`        | Selecionar, sincronizar e mixar música e efeitos                               |
| `localization`        | Adaptar linguagem, referências culturais, textos e sincronização               |
| `shorts-editor`       | Selecionar e remontar trechos no formato vertical                              |
| `thumbnail`           | Planejar e produzir miniaturas alinhadas à identidade                          |
| `quality-check`       | Revisar conteúdo, licenças, legibilidade, áudio e sincronização                |
| `cost-control`        | Estimar, registrar e acompanhar gastos, cache e novas tentativas               |
