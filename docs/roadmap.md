# Roadmap

## Fundação

Concluída. Git e pnpm inicializados, TypeScript estrito e verificações locais configurados, diretórios organizados e arquitetura, produção e orçamento documentados.

## Etapa 3 — Identidade visual oficial

Documentação e organização concluídas. O pato antropomórfico é a identidade compartilhada pelos três canais. O [manual de marca](../brand/guidelines.md), a [paleta](../brand/colors/palette.json), as [diretrizes tipográficas](../brand/typography/guidelines.md) e o [manifesto](../brand/manifest.json) estão definidos. As fontes oficiais foram incluídas com suas licenças e conferidas nos três idiomas. As 16 imagens fornecidas foram verificadas. A ficha geral em WebP segue pendente.

## Etapa 4 — Skills e identidade audiovisual

Concluída e aprovada. As 19 [skills de produção](../.agents/skills/) consultam o [manual de identidade audiovisual](../brand/audiovisual-guidelines.md) e as técnicas pertinentes ao seu trabalho. O [fluxo entre skills](skills-workflow.md) define responsabilidades, entradas e entregas. O [backlog de animação](animation-backlog.md) prioriza os itens para o primeiro piloto, a produção regular e as melhorias futuras.

A [biblioteca de referências](../references/README.md) reúne 15 análises parciais em seis canais e um [catálogo de 22 técnicas](../references/techniques/catalog.json). O [fluxo de transcrição local](reference-transcription.md) foi validado com dois modelos em `ref-001` e aplicado aos 15 vídeos em lotes. Os complementos comparam a fala estimada, os quadros, anotações da revisão visual e medições da mixagem. A revisão auditiva continua necessária para caracterizar entonação, efeitos e timing fino. As referências de ritmo, narrativa e atuação documentadas são suficientes para orientar a primeira cena da Etapa 5.

## Etapa 5 — Motor de edição com Remotion

### Etapa 5.1 — Fundação do motor de edição

Implementada e validada no Windows. A fundação inclui Remotion, React, Zod, acesso aos assets oficiais e composições de desenvolvimento em 1920 × 1080 e 1080 × 1920, ambas a 30 FPS. A demonstração técnica de cinco segundos passou pelo Studio, pela exportação local e pela conferência do MP4 com FFprobe. [Comandos](../README.md#motor-de-edição)

### Etapa 5.2 — Motor de composição e storyboard

O contrato inicial em Zod alimenta a composição completa e a renderização de cenas isoladas. O storyboard compartilha os visuais e define a geometria de cada formato. Os arquivos de idioma trazem textos, narração e tempos próprios. A demonstração inclui três cenas e exercita uma entrada sincronizada com áudio, um movimento de câmera, uma transição e uma cena React. [Contrato e decisões](storyboard-engine.md)

### Etapa 5.3 — Componentes fundamentais de edição

O motor reaproveita os componentes de quadro, camadas, mídia, texto, câmera, revelação, transição e áudio. As demonstrações acrescentam painel de evidência e marcações para experimentar a hierarquia de leitura, com um seletor de exemplos e controles por propriedade no Studio. [Componentes e comandos](editing-components.md)

### Etapa 5.4 — Primeira cena audiovisual

O piloto usa os primeiros 15 segundos de «Como a inteligência artificial realmente funciona?» em `pt-BR`. O trecho vai do diagnóstico sobre a impressora à primeira definição de token. A prévia testa a reação provisória do pato, dois enquadramentos e o sincronismo visual dos efeitos. A locução humana pode ser adicionada com o contrato de áudio do storyboard. [Montagem e mapa de som](../episodes/ep-001/README.md)

### Etapa 5.5 — Auditoria do motor de edição

Concluída no Windows. O motor passou pelas verificações estáticas, seis testes do storyboard e onze exportações locais, incluindo as nove composições padrão e duas variações de idioma. A auditoria corrigiu o isolamento de cenas, a validação das marcas em React e a preparação das mídias. A base está pronta para a Etapa 6 quando autorizada. A execução no macOS e a conferência da montagem com locução humana permanecem pendentes. [Relatório e evidências](editing-audit.md)

## Etapas propostas

Cada etapa abaixo depende de autorização antes de começar.

### Etapa 6 — Biblioteca de animações e personagem oficial

Implementar o personagem animável de acordo com o manual da marca e priorizar as poses, expressões e movimentos exigidos pelo piloto. Reaproveitar os componentes da Etapa 5 e validar a atuação nos dois formatos. [Requisitos da marca](../brand/guidelines.md#requisitos-para-futuras-animações-svg) · [Backlog de animações](animation-backlog.md)

### Continuação do piloto local

Conferir a edição com uma leitura humana e ajustar as marcas de fala. A partir da primeira prévia, escolher o subconjunto de poses, gestos e componentes que a continuação realmente exigir. [Essenciais do piloto](animation-backlog.md#essenciais-para-o-primeiro-piloto) · [Exemplo de planejamento](examples/ai-video-plan.md)

### Depois do piloto local

1. **Episódio e localização.** Produzir um piloto em `pt-BR`, adaptá-lo para `en-US` e `es` e conferir o reaproveitamento de visuais com sincronização própria por idioma. Experimentar três cortes verticais por versão.
2. **Geração assistida.** Conectar Higgsfield e ElevenLabs em incrementos, com estimativa de custo, registros, cache e limites de novas tentativas antes de autorizar chamadas pagas.
3. **Rotina de produção.** Experimentar as skills em episódios autorizados, medir custos e tempo e ajustar o fluxo antes de aumentar a frequência. Ampliar a biblioteca e as ferramentas de análise quando houver novos materiais, evidência e autorização.
