---
name: character-animation
description: Planeje, implemente e revise poses, movimentos, adereços e eventos de fala do pato em SVG, React, TypeScript e Remotion.
---

# Animação do personagem

## Objetivo e entradas

Descreva como o pato se move e reage com base na ação do storyboard, nas poses oficiais, no enquadramento e nos tempos da narração.

## Referências

Siga os requisitos para SVG no [manual da marca](../../../brand/guidelines.md). Use as pranchas de vistas, peças, expressões, poses, figurinos e bocas listadas no [manifesto](../../../brand/manifest.json).

Consulte o [manual audiovisual](../../../brand/audiovisual-guidelines.md#movimentos-e-animações) e as [técnicas de animação](../../../references/techniques/animation.md) para escolher movimentos. Ao definir repertório reutilizável, verifique a prioridade no [backlog](../../../docs/animation-backlog.md).

## Procedimento

1. Especifique grupos articulados, identificadores estáveis, camadas, pivôs e `viewBox` compartilhado. Planeje piscadas e movimentos das pupilas, sobrancelhas e bico. Reserve espaço para acessórios e sobreposições.
2. Marque poses-chave, inclinação da cabeça, gestos de asa e reações. Para caminhada e corrida, descreva ciclo, contato dos pés e deslocamento. Separe movimentos reutilizáveis de ações próprias da cena.
3. Associe as formas aprovadas de boca aos marcos principais da fala e reserve forma de repouso para as pausas. Indique onde a animação depende da duração de cada idioma.

## Saída e critérios de qualidade

Use o [rig](../../../docs/character-rig.md), o [repertório de atuação](../../../docs/character-movement.md) e as [âncoras de adereços](../../../docs/animation-library.md#adereços-e-superfícies) nas cenas autorizadas. Parta das marcas locais do storyboard. Confira a intenção do gesto, o apoio e a oclusão nos enquadramentos previstos. Separe a articulação de fala dos canais de expressão e gesto. [Contrato de fala](../../../docs/character-speech.md)

## Restrições e ferramentas indisponíveis

Use as composições de desenvolvimento e renderize amostras de entrada, contato e saída. Compare as amostras com as pranchas. Com áudio ausente, registre as marcas como estimadas. A trilha atual amostra visemas fornecidos por cena e idioma. Alinhamento com voz humana e reconhecimento fonético automático têm validações próprias. [Auditoria](../../../docs/character-animation-audit.md)
