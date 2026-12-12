---
name: storyboard
description: Transforme roteiros em storyboards com cenas identificáveis, duração, narração, composição, ação, som e localização.
---

# Storyboard

## Objetivo e entradas

Converta roteiro, direção visual, referências e tempos disponíveis em cenas que possam ser revisadas isoladamente.

## Referências

Siga a [estrutura do episódio](../../../docs/architecture.md), o [fluxo entre skills](../../../docs/skills-workflow.md) e o [manifesto da marca](../../../brand/manifest.json).

Consulte o [manual audiovisual](../../../brand/audiovisual-guidelines.md#estilo-narrativo) ao decidir a função das cenas. Use o [catálogo de técnicas](../../../references/techniques/catalog.json) quando ajudar a escolher uma solução e cite o ID na anotação da cena quando útil.

## Procedimento

1. Divida o roteiro em ações ou ideias. Atribua um identificador estável a cada cena, independente da ordem, e mantenha-o nas revisões da mesma cena.
2. Registre duração estimada, trecho de narração ou referência ao segmento, intenção, composição, pose, expressão, movimentos, textos de tela, assets com caminhos relativos, efeitos e transição de saída.
3. Identifique elementos compartilhados e os que variam por idioma. Mantenha fala, texto e tempos específicos nas pastas `pt-BR`, `en-US` e `es` e associe-os à cena pelo mesmo identificador.
4. Confira ordem, duração total, entradas e saídas. Quando revisar uma cena, identifique as emendas e os tempos afetados em cada versão.

Quando a cena depender do encaixe entre revelação e reação, anote o gatilho visual e a frase ou ação correspondente. Registre como estimados os tempos que ainda dependem da locução. [Timing cômico](../../../brand/audiovisual-guidelines.md#timing-cômico)

Passe as marcas locais de ação ao renderizador React quando a cena usar o rig. Use o mesmo identificador na montagem completa e na cena isolada. Marque a narração externa e reserve eventos de visema para os trechos em que o pato fala. [Motor de storyboard](../../../docs/storyboard-engine.md) · [Contrato de fala](../../../docs/character-speech.md)

## Saída e critérios de qualidade

Entregue `storyboard.json` compartilhado e a ligação com os dados locais por cena. A equipe deve conseguir identificar o que entra, o que acontece e quais materiais ou decisões ainda faltam para cada cena.

## Restrições e ferramentas indisponíveis

Use apenas o contrato de dados disponível na etapa. Sem motor, visor ou validador de storyboard, confira JSON, identificadores e referências manualmente e marque a reprodução e os tempos como pendentes de validação.
