# Biblioteca de animações e interações

A Etapa 6.5 amplia os componentes da Etapa 5 e o rig com movimentos por frame. A cena React decide as marcas, o corte, a câmera, a intensidade e o conteúdo que recebe os efeitos. Os exemplos vivem na pasta Desenvolvimento do Studio. [Backlog](animation-backlog.md) · [Componentes da Etapa 5](editing-components.md) · [Manual audiovisual](../brand/audiovisual-guidelines.md)

## Movimento e leitura

| Recurso                                        | Uso                                                                                                                                                                                                                                                        |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sampleLayerMotion` e `sampleLayerKeyframes`   | Amostram o mesmo modelo de transformação de `VisualLayer`. Use chaves em ordem crescente para entrada, repouso, antecipação e saída. Cada chave usa os eixos fornecidos e os valores da base para os demais. A curva pertence à chave de destino.          |
| `sampleImpact` e `mergeLayerTransforms`        | Aplique vibração amortecida entre marcas e combine com a trajetória. Deslocamentos e rotação somam. Escala e opacidade multiplicam. O pico pode reforçar contato ou mudança de escala.                                                                     |
| `LayeredReveal` e `FocusOverlay`               | Combine camadas nas marcas que já usa na Etapa 5. `wipe` revela por recorte e aceita direção, duração em frames e curva. `spotlight` escurece o entorno de uma caixa. Contorno e sublinhado continuam disponíveis.                                         |
| `MotionLines` e `ArrowMark`                    | Insira no SVG com coordenadas do quadro local. A seta avança pelo segmento e a ponta acompanha o traço. Nas linhas de movimento, a direção em graus aponta para o percurso e o traço fica atrás do objeto.                                                 |
| `ProgressDiagram`                              | Revele nós no frame `at`. As arestas usam `draw` para traçar a seta e `flow` para marcar o fluxo com um ponto temporário. Caixas, textos e posições são definidos pela cena.                                                                               |
| `ComparisonPanel` e `sampleCounter`            | O painel usa `EvidencePanel` para unidade, fonte e rótulos. Forneça uma escala fixa compartilhada, dados e função de formatação local. Use a amostragem numérica diretamente em um contador ou indicador específico.                                       |
| `DetailInset`                                  | Ligue uma ampliação a uma origem explícita e forneça o conteúdo do recorte. O insert usa a mesma seta de `FocusOverlay`.                                                                                                                                   |
| `sampleParallax`, `SceneImage` e `CameraFrame` | Desloque fotografias ou colagens dentro de caixas recortadas com `VisualLayer`. Aplique profundidades distintas a partir da mesma trajetória. Use o quadro de câmera para o reenquadramento e mantenha em outra camada as marcas que precisam ficar fixas. |

A janela comum tem `startFrame`, `endFrame` e `easing` (`linear`, `ease-out` ou `ease-in-out`). Valores fora da janela ficam presos aos extremos. Uma janela de tamanho zero troca no frame da marca. No `wipe`, a amostragem usa frames locais à entrada da camada. Nas poses e em `samplePropTransfer`, use a mesma unidade de frame da cena. [Revelação em camadas](../references/techniques/editing.md#edit-layered-reveal) · [Foco guiado](../references/techniques/editing.md#edit-guided-focus) · [Comparação com base comum](../references/techniques/storytelling.md#story-aligned-comparison) · [Ampliação vinculada](../references/techniques/animation.md#anim-detail-inset)

## Adereços e superfícies

`getDuckAnchorFrames(view, pose)` devolve matrizes no espaço do SVG do rig. As origens `wingRight` e `wingLeft` acompanham a ponta deformada da asa, o pivô, o tronco e a raiz. `face`, `crown` e `bill` acompanham a cabeça. `torso` acompanha o corpo. No perfil, o lado distante fica indisponível. As âncoras de ponto da Etapa 6.2 continuam disponíveis em `getDuckAnchors`.

Forneça `attachments` a `DuckRig`. Cada item tem ID, camada, elemento SVG e posicionamento. `placement.anchor` liga a peça ao rig e aceita `offset`, `rotation`, `scale` e `upright`. Com `upright`, o adereço mantém sua orientação em relação ao quadro e conserva a escala da âncora. Use `placement.stage` para fornecer uma matriz nas coordenadas de todo o SVG.

- `behind` fica atrás do pato. `front` cobre o conjunto.
- `over-body` é pintada depois do tronco. Use-a para peças de roupa.
- `under-wing-right` e `under-wing-left` são pintadas imediatamente antes da respectiva asa. A posição acompanha a asa mesmo quando ela cruza o tronco. O slot da asa distante não aparece no perfil.
- Na mesma camada os itens são pintados na ordem da lista.

Adereços que usam uma âncora de asa ou uma matriz da cena em `under-wing-right` ou `under-wing-left` reservam a asa correspondente para o contato. Durante a pose Pensativo, a asa disponível mantém a forma regular e o rosto mantém a expressão. A reserva começa e termina com o item.

Em uma transferência, defina o ponto de contato do cenário no mesmo SVG da âncora. Desenhe a geometria do adereço em relação ao seu ponto de pega. `samplePropTransfer` interpola entre a pose da superfície e a pose da asa, com elevação opcional. Use a mesma transformação de câmera no adereço, no cenário e no pato. A cena escolhe em qual frame a peça passa a ficar sob a asa.

```tsx
const pose = composeDuckMotion('three-quarter', frame, [
  trackObject({ target: (f) => sampleMeterCenter(f), start: 8, duration: 48 }),
  pointAtObject({ target: [450, 398], side: 'left', start: 35, duration: 62 }),
]);
const hand = getDuckAnchorFrames('three-quarter', pose).wingLeft!;
const placement = samplePropTransfer(
  frame,
  { startFrame: 55, endFrame: 72, easing: 'ease-in-out' },
  propPlacement([440, 445]),
  attachTo(hand, { upright: true }),
  10,
);

return (
  <DuckRig
    view="three-quarter"
    pose={pose}
    attachments={[
      {
        id: 'meter',
        layer: frame < 72 ? 'front' : 'under-wing-left',
        placement: { stage: placement },
        children: <MeterBody />,
      },
    ]}
  />
);
```

`trackObject`, `pointAtObject` e `reactToObject` aceitam ponto fixo ou função por frame. Retorne `undefined` enquanto o alvo estiver fora de cena. O apontar respeita a amplitude e os limites da vista do rig. Marque retorno, mão ativa, oclusão e contato na cena. O exemplo da mesa usa pontos e tempos autorados, sem simulação física. [Objeto com ponto de contato](../references/techniques/animation.md#anim-prop-anchoring) · [Pose, olhar e reação](../references/techniques/animation.md#anim-pose-gaze-reaction)

## Figurino

`duckCostume(view, ...pieces)` transforma as peças em anexos do rig. Uma `CostumePiece` recebe a vista e devolve um `DuckAttachment`. O chapéu de detetive usa a âncora da cabeça. O jaleco usa a camada do tronco, com as asas visíveis na frente quando a vista permite. Ambos são desenhos vetoriais baseados na prancha. Outras peças podem usar o mesmo contrato conforme a pauta. [Prancha de fantasias](../brand/character/character-costumes.png)

## Demonstrações

| Composição                  | Conteúdo                                                                                                                                                                                            |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AnimationLibraryDemo`      | Diagrama com fluxo, comparação na mesma unidade, recorte progressivo, colagem em profundidade, mudança de foco e detalhe. Os números são sintéticos e os recortes vêm da prancha composta de cenas. |
| `ObjectInteractionDemo`     | Entrada com antecipação e vibração, reação ao objeto, apontar, transferência da mesa à asa, oclusão, devolução e saída do medidor em 1920 × 1080.                                                   |
| `ObjectInteractionPortrait` | A mesma interação em 1080 × 1920, com enquadramento próprio e as mesmas marcas de ação.                                                                                                             |

No Windows 10 (build 19045), com Node.js 26.15.0, pnpm 12.28.0 e Remotion 4.0.549, as três composições abriram no Studio sem erro. A revisão visual conferiu entrada, apoio na asa, oclusão, devolução à mesa, escala comum e vínculo do detalhe com o recorte. O enquadramento horizontal foi ajustado para separar a cena do subtítulo. A trajetória de levantamento foi ajustada para manter a leitura do visor.

Os MP4 foram decodificados por completo. `AnimationLibraryDemo` tem 300 frames em 10 s. As duas interações têm 210 frames em 7 s cada. Os três vídeos usam 30 fps. A amostra neutra de `CharacterRigPlayground` manteve o SHA-256 da Etapa 6.4. A revisão incluiu amostras de marcação, revelação, transformação e câmera de `EditingLandscape`.

Passaram lint, formatação, checagem de tipos, 6 testes de storyboard e 27 testes de personagem. Seis dos testes de personagem foram adicionados nesta etapa. As exportações locais ficam em `output/animation-library/`.

```sh
pnpm studio --no-open --port=3102
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test:storyboard
pnpm test:character
pnpm exec remotion render AnimationLibraryDemo output/animation-library/graphics.mp4 --codec=h264 --is-production=false
pnpm exec remotion render ObjectInteractionDemo output/animation-library/object.mp4 --codec=h264 --is-production=false
pnpm exec remotion render ObjectInteractionPortrait output/animation-library/portrait.mp4 --codec=h264 --is-production=false
pnpm exec remotion render EditingLandscape output/animation-library/editing-regression '--frames=460,545,641,742' --image-format=png '--image-sequence-pattern=review-[frame].[ext]' --is-production=false
pnpm exec remotion still EditingLandscape output/animation-library/editing-regression/review-483.png --frame=483 --is-production=false
pnpm exec remotion still CharacterRigPlayground output/animation-library/rig-regression.png --is-production=false
```
