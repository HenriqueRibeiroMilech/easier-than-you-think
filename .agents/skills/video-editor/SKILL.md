---
name: video-editor
description: Planeje a montagem e as exportações do projeto com Remotion, React, TypeScript e FFmpeg, em formato horizontal ou vertical.
---

# Planejamento de montagem

## Objetivo e entradas

Defina como montar o storyboard com o mapa de sincronização, os assets, a direção de edição e o plano de áudio de cada idioma.

## Referências

Siga a [arquitetura](../../../docs/architecture.md) e a [revisão por cena](../../../docs/production-workflow.md#revisão-de-uma-cena).

Consulte os [critérios do manual audiovisual](../../../brand/audiovisual-guidelines.md#critérios-de-qualidade-audiovisual) para planejar a revisão de cada versão. Use as [técnicas de edição](../../../references/techniques/editing.md) para o recorte e as emendas de cenas quando necessário.

## Procedimento

1. Planeje composições de 1920 × 1080 e 1080 × 1920. Use os identificadores do storyboard para dividir cenas reutilizáveis e personalizadas e preparar a revisão de trechos isolados.
2. Mapeie camadas, movimentos, textos, gráficos, legendas, transições, locução, música e efeitos para os tempos de cada versão. Documente o reenquadramento e a posição dos textos e legendas para o corte vertical.
3. Indique o que caberá às composições de Remotion, aos componentes React e TypeScript e ao FFmpeg para conversão ou exportação. Planeje a prévia de bordas de cena e o render completo após a validação do storyboard.

## Saída e critérios de qualidade

Entregue um plano de montagem e exportação com entradas, resoluções, ordem, tempos, dependências e pontos de verificação. Cada cena deve poder ser revisada com o contexto das emendas e seus tempos por idioma.

## Restrições e ferramentas indisponíveis

Nesta etapa, documente a montagem sem implementar o motor. Sem prévia ou render, marque sincronização, enquadramento e qualidade de saída como pendentes de conferência audiovisual.
