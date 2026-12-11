---
name: character-animation
description: Planeje poses, movimentos e sincronização labial do pato para futuras cenas em SVG, React, TypeScript e Remotion.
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

Entregue uma especificação para a futura implementação em SVG, React, TypeScript e Remotion, com camadas, poses e marcas de tempo. Confira a intenção do gesto, os encaixes do desenho e a leitura da silhueta nos enquadramentos previstos.

## Restrições e ferramentas indisponíveis

Nesta etapa, a entrega é documental. Sem áudio ou prévia animada, descreva os quadros-chave, use tempos estimados e registre a checagem de continuidade e sincronização como pendente.
