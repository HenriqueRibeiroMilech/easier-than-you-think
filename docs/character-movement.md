# Biblioteca de atuação · Etapa 6.3

A biblioteca aplica movimentos determinísticos ao [`DuckRig`](character-rig.md). A cena escolhe a vista, o preset inicial, os movimentos e suas marcas. Uma lista vazia mantém a pose de base. Uma camada personalizada lê a pose acumulada e devolve sua contribuição sem alterar os valores recebidos. [Módulo TypeScript](../src/animations/character/index.ts)

## Movimentos disponíveis

| Movimento                  | Uso e desenho                                                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `naturalBlink`             | Fechamento mais rápido que a reabertura. Pode coincidir com qualquer expressão ou gesto.                                                               |
| `breathe`                  | Pequena expansão em torno do chão e flexão no pescoço. Ative para o plano em que o repouso precisa parecer vivo.                                       |
| `changeGaze` e `tiltHead`  | Mudança de foco por pupilas e inclinação com retorno. É possível iniciar o olhar antes da inclinação.                                                  |
| `waveWing`                 | Uma asa sobe e faz dois acenos curtos, com antecipação e retorno.                                                                                      |
| `pointWing`                | A asa forma uma ponta alongada e sustenta a indicação para a leitura do objeto.                                                                        |
| `explainWithWings`         | Duas ênfases de amplitude diferente. A segunda entra quando a primeira está cedendo.                                                                   |
| `crossWings`               | As duas asas se recolhem e se sobrepõem no peito.                                                                                                      |
| `shrug`                    | Ombros e asas sobem enquanto a cabeça recua um pouco entre eles.                                                                                       |
| `wingsOnHips`              | Cotovelos abrem e as pontas repousam na cintura.                                                                                                       |
| `walk`                     | Cada pé alterna apoio, passagem, balanço e contato. O tronco avança enquanto o pé de apoio permanece no lugar durante a parte central do ciclo.        |
| `run`                      | Apoios mais curtos e suspensão entre eles. A inclinação aumenta e as asas se recolhem.                                                                 |
| `jump`                     | Compressão, decolagem, arco, contato e recuperação. `height` e `distance` controlam o arco em unidades do SVG.                                         |
| `sit`                      | A bacia baixa e os pés avançam, com joelhos recolhidos. A pose sentada é sustentada por padrão.                                                        |
| `enterScene` e `exitScene` | O ciclo de passos carrega o personagem da borda até a posição de cena, ou da posição de cena para fora do recorte. Ajuste `distance` ao enquadramento. |

As poses oficiais de explicação, apontar, braços cruzados e ombros, caminhada, corrida, salto e postura sentada orientam a silhueta. As formas de asa são curvas da própria peça, com interpolação de contorno nos gestos dobrados. Os tornozelos acompanham os pés. A lateral ganha uma segunda perna somente quando o movimento a expõe. `direction` muda o eixo do movimento e do apontar no quadro. A orientação do rosto vem da vista escolhida pela cena. [Prancha de poses](../brand/character/character-poses.png) · [Turnaround](../brand/character/character-turnaround.png)

## Atuação humorística

| Movimento             | Marca e ação                                                                                                                                        |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `judgmentLook`        | O olhar chega antes da cabeça e sustenta o julgamento.                                                                                              |
| `delayedReaction`     | A pose aguarda `delay` frames após o início do movimento. Recebe um preset facial opcional.                                                         |
| `doubleReaction`      | Reação pequena em `first`, intervalo em repouso, reação mais forte em `second`. As duas marcas são relativas ao início do movimento.                |
| `exaggeratedSurprise` | Recuo com bico, olhos e asas, seguido de recuperação.                                                                                               |
| `indignation`         | Cabeça avança e as asas reforçam o acento facial.                                                                                                   |
| `disappointment`      | Olhar desce, pescoço cede e os gestos diminuem.                                                                                                     |
| `lookAtCamera`        | Centraliza o olhar ajustando as pupilas por vista. Use a vista frontal para um olhar direto à câmera.                                               |
| `awkwardPause`        | Sustenta a troca de olhar com uma piscada tardia. Use o trecho sem camadas de agitação quando a imobilidade carregar a piada.                       |
| `reactToObject`       | O objeto deve estar visível em `visibleAt`. O olhar busca `target` em coordenadas do SVG transformado e a expressão entra depois de `delay` frames. |
| `anticipateReveal`    | Prepara a expectativa antes de `revealAt` e muda a pose no frame da revelação. A cena sincroniza o que será mostrado naquele frame.                 |

O princípio de ação e consequência vem dos cortes para reação de `ref-001` entre 18,400 s e 20,400 s. A orientação do olhar e o gesto recortado ajudam a distinguir o objeto da reação. O intervalo da dupla reação e da espera é autoral, inspirado pela ordem visual da revelação tardia de `ref-009` e `ref-010`. O choque com o objeto só entra depois de sua leitura, conforme a técnica de contraste e a organização do foco documentadas no projeto. [Pose, olhar e reação](../references/techniques/animation.md#anim-pose-gaze-reaction) · [Contraste de material e escala](../references/techniques/humor.md#humor-material-and-scale-contrast) · [Revelação tardia](../references/techniques/humor.md#humor-delayed-second-reveal) · [Revelação em camadas](../references/techniques/editing.md#edit-layered-reveal) · [Pergunta visual](../references/techniques/retention.md#retention-visual-question)

## Composição por frame

`composeDuckMotion(view, frame, layers, base)` devolve a pose usada em `<DuckRig pose={pose} />`. `base` pode incluir `expression` e `controls`. As camadas são lidas na ordem do array. Cada uma recebe a pose já composta pelas anteriores.

- `add` soma deslocamentos, rotação ou diferenças de escala. `set` escreve apenas as propriedades presentes, de forma direta ou ponderada por `weight`. Uma escrita posterior na mesma propriedade opera sobre o valor anterior. Os limites do rig são aplicados a cada camada.
- `face` mistura o preset nos canais faciais. O eixo do olhar, a piscada, o gesto com a asa, a cabeça e o corpo continuam disponíveis às outras camadas. `set` e `add` da mesma camada atuam após a mistura facial.
- As formas de asa de um gesto ocupam a asa escolhida. Apontar, cruzar, pôr na cintura e recolher escrevem a forma completa dessa asa. Coloque um gesto específico depois da locomoção quando o gesto deve prevalecer sobre a asa recolhida. Para preservar o apoio calculado, coloque a translação junto do ciclo ou deixe os canais de raiz e pés para a locomoção.
- `start` e `duration` usam frames inteiros. `visibleAt` e `revealAt` usam o mesmo referencial do frame recebido, normalmente local à `Sequence`. `intensity` vai de 0 a 1 e `amplitude` vai de 0 a 2. `direction` aceita `-1` ou `1`. `curve` aceita `linear`, `smooth`, `ease-out` ou uma função de progresso. As marcas de visibilidade e reação conservam seus frames quando a curva muda.
- Em `after: 'release'`, a contribuição termina com o intervalo. Em `after: 'hold'`, ela conserva a amostra final. Entrada, saída, caminhada, corrida e salto preservam seu deslocamento final por padrão. A entrada contribui com a posição fora de cena antes de começar. Use o recorte da cena para esconder a área externa.

### Exemplo com olhar, expressão e gesto simultâneos

```tsx
const frame = useCurrentFrame();
const target = [410, 210] as const;
const revealAt = 42;
const pose = composeDuckMotion(
  'three-quarter',
  frame,
  [
    breathe({ start: 0, duration: 90, intensity: 0.35 }),
    reactToObject({ target, visibleAt: revealAt, delay: 12, duration: 95 }),
    pointWing({ start: 65, duration: 26 }),
    naturalBlink({ start: 76 }),
  ],
  { expression: 'neutro' },
);

return <DuckRig view="three-quarter" pose={pose} />;
```

Renderize o objeto a partir de `revealAt` no mesmo quadro. A reação facial começa depois que o olhar teve tempo de chegar ao objeto.

### Movimento próprio de uma cena

Uma função `DuckMotion` pode ler a pose acumulada ou as marcas específicas da cena. `motionClip` cuida do intervalo e do progresso quando você precisar reaproveitar essas convenções.

```ts
const followMarker = motionClip(
  { start: 20, duration: 30 },
  30,
  ({ time, pose }) => ({
    add: { head: { rotation: 6 * Math.sin(Math.PI * time) } },
    set: { gaze: { x: Math.max(-1, Math.min(1, (180 - pose.root.x) / 300)) } },
    weight: Math.sin(Math.PI * time),
  }),
);
```

## Galeria e verificação

`CharacterMovementGallery` tem 600 frames a 30 fps em 1920 × 1080. Os cinco trechos começam nos frames 0, 120, 240, 360 e 480 e mostram rosto e postura, gestos de asa, locomoção, reações e pausa e revelação. A respiração, o olhar e os gestos combinados são amostras deliberadas.

Ambiente em Windows 10 (build 19045), Node.js 26.15.0, pnpm 12.28.0 e Remotion 4.0.549. A galeria abriu no Studio e a navegação entre gestos, locomoção e revelação ocorreu sem erro. O MP4 H.264 de 20 s foi decodificado por completo, com 600 frames confirmados pelo `ffprobe`. Foram exportados 20 PNGs. A inspeção dos frames e da folha de passadas conferiu contorno das asas, encaixe das pálpebras, apoio, suspensão e ordem da revelação. A amostra padrão de `CharacterRigPlayground` teve o mesmo SHA-256 do PNG aprovado na Etapa 6.2. As renderizações locais ficam em `output/character-movement/`.

Lint, formatação e checagem de tipos passaram. Os 6 testes de storyboard e os 14 testes de personagem passaram, incluindo 9 casos adicionados para composição, poses, locomoção e reações.

```sh
pnpm studio --no-open --port=3100
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test:storyboard
pnpm test:character
pnpm exec remotion render CharacterMovementGallery output/character-movement/gallery.mp4 --codec=h264 --concurrency=4 --is-production=false
pnpm exec remotion render CharacterMovementGallery output/character-movement/frames '--frames=0,26,39,55,147,163,180,240,274,286,303,316,389,405,434,514,537,549,568,599' --image-format=png '--image-sequence-pattern=review-[frame].[ext]' --concurrency=3 --is-production=false
pnpm exec remotion still CharacterRigPlayground output/character-movement/rig-neutral.png --is-production=false
```
