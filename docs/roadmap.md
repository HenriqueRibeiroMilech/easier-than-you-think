# Roadmap

## Fundação

Concluída. Git e pnpm inicializados, TypeScript estrito e verificações locais configurados, diretórios organizados e arquitetura, produção e orçamento documentados.

## Etapa 3 — Identidade visual oficial

Documentação e organização concluídas. O pato antropomórfico é a identidade compartilhada pelos três canais. O [manual de marca](../brand/guidelines.md), a [paleta](../brand/colors/palette.json), as [diretrizes tipográficas](../brand/typography/guidelines.md) e o [manifesto](../brand/manifest.json) estão definidos. As fontes oficiais foram incluídas com suas licenças e conferidas nos três idiomas. As 16 imagens fornecidas foram verificadas. A ficha geral em WebP segue pendente.

## Etapa 4 — Skills e identidade audiovisual

As 19 [skills de produção](../.agents/skills/) consultam o [manual de identidade audiovisual](../brand/audiovisual-guidelines.md) e as técnicas pertinentes ao seu trabalho. O [fluxo entre skills](skills-workflow.md) define responsabilidades, entradas e entregas. O [backlog de animação](animation-backlog.md) prioriza os itens para o primeiro piloto, a produção regular e as melhorias futuras.

A [biblioteca de referências](../references/README.md) reúne 15 análises parciais em seis canais e um [catálogo de 22 técnicas](../references/techniques/catalog.json). O [fluxo de transcrição local](reference-transcription.md) foi validado com dois modelos em `ref-001` e aplicado aos 15 vídeos em lotes. Os complementos comparam a fala estimada, os quadros, anotações da revisão visual e medições da mixagem. A revisão auditiva continua necessária para caracterizar entonação, efeitos e timing fino. As referências de ritmo, narrativa e atuação documentadas são suficientes para orientar a primeira cena da Etapa 5.

## Etapas propostas

Cada etapa depende de autorização antes de começar.

### Etapa 5 — Motor de edição com Remotion

Definir o storyboard mínimo com Zod e desenvolver uma primeira composição em Remotion. Usar uma cena curta com materiais locais e locução humana temporária. Começar com pose, olhar e reação do pato, ancoragem de um adereço, painel de evidência e reenquadramento. Conferir a cena isolada e remontada, a leitura nos formatos horizontal e vertical e a sincronização do som. Escolher o subconjunto de componentes que a cena realmente exigir. [Essenciais do piloto](animation-backlog.md#essenciais-para-o-primeiro-piloto) · [Exemplo de planejamento](examples/ai-video-plan.md)

### Depois do piloto local

1. **Episódio e localização.** Produzir um piloto em `pt-BR`, adaptá-lo para `en-US` e `es` e conferir o reaproveitamento de visuais com sincronização própria por idioma. Experimentar três cortes verticais por versão.
2. **Geração assistida.** Conectar Higgsfield e ElevenLabs em incrementos, com estimativa de custo, registros, cache e limites de novas tentativas antes de autorizar chamadas pagas.
3. **Rotina de produção.** Experimentar as skills em episódios autorizados, medir custos e tempo e ajustar o fluxo antes de aumentar a frequência. Ampliar a biblioteca e as ferramentas de análise quando houver novos materiais, evidência e autorização.
