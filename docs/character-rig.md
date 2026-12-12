# Rig e expressões do personagem · Etapa 6.2

O `DuckRig` aplica controles às partes do [SVG aprovado](character-vector.md) nas vistas `front`, `three-quarter` e `side`. [Prancha de partes](../brand/character/character-parts.png) · [Expressões](../brand/character/character-expressions.png) · [Poses](../brand/character/character-poses.png) · [Turnaround](../brand/character/character-turnaround.png)

## API do personagem

Importe o componente, os tipos e as funções de [`duck-rig.tsx`](../src/components/character/duck-rig.tsx). Informe a vista em `view`. Use `style` e `label` para posicionamento e acessibilidade. Passe uma `expression` e controles parciais em `controls`, ou uma `pose` completa de `resolveDuckPose()`, `sampleDuckPose()` ou `composeDuckMotion()`. `mouth` e `attachments` são opcionais nos dois modos. [Composição de movimentos](character-movement.md) · [Eventos de fala](character-speech.md)

```tsx
<DuckRig
  view="three-quarter"
  expression="confuso"
  label="O pato olha para a esquerda"
  controls={{
    gaze: { x: -0.6 },
    head: { rotation: -8 },
    eyeRight: { opening: 0.82 },
    wingLeft: { rotation: -11 },
  }}
/>
```

Cada controle explícito sobrescreve apenas o campo correspondente do preset. `resolveDuckPose(view, expression, controls)` limita números finitos às faixas e usa o valor do preset ou da vista quando o número é omitido ou não é finito. A pose padrão usa o desenho aprovado do turnaround como repouso do rig, com olhar de canto, abertura de olho `0.52` e bico entreaberto `0.32`. Na prancha de expressões, esse desenho corresponde ao Debochado. O preset Neutro usa bico fechado.

### Controles e limites

Posições usam unidades do `viewBox="0 0 450 620"`, com X para a direita e Y para baixo. Rotações positivas giram no sentido horário, em graus. Escala `1` preserva o tamanho. Esquerda e direita são as do personagem. Os limites abaixo são exportados em [`duckControlRanges`](../src/components/character/rig/controls.ts).

| Grupo                             | Limites e efeito                                                                                                                                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `root`                            | Posição ±620, rotação ±180°, escala 0.15–3. Move todo o personagem em torno da referência de chão.                                                                                                                              |
| `body`                            | Posição ±28, rotação ±14°, escala 0.85–1.15. Move o tronco e as partes ligadas a ele.                                                                                                                                           |
| `neck`, `head`                    | Pescoço com posição ±8, rotação ±8° e escala 0.92–1.08. Cabeça com posição ±12, rotação ±15° e escala 0.92–1.08. O topo do pescoço acompanha o crânio.                                                                          |
| `crest`                           | Posição ±10, rotação ±22°, escala 0.78–1.18. A base do topete permanece presa ao contorno.                                                                                                                                      |
| `eyeRight`, `eyeLeft`             | Posição ±12, rotação ±20°, escala 0.78–1.15. `opening` e `blink` em 0–1. `lidCurve` em ±1 e `lidTilt` em ±20°. A abertura efetiva é `opening * (1 - blink)`.                                                                    |
| `gaze`, `pupilRight`, `pupilLeft` | Olhar compartilhado em ±1 por eixo, em relação ao olhar da vista. Pupila com deslocamento local ±14, rotação ±20° e escala 0.35–1.15. O deslocamento final e o recorte respeitam a abertura individual do olho.                 |
| `browRight`, `browLeft`           | Posição ±24, rotação ±68°, escala 0.5–1.17, `arch` em ±1 e `opacity` em 0–1. Na lateral, a sobrancelha direita é desenhada para as expressões e fica oculta no repouso.                                                         |
| `billUpper`, `billLower`          | Parte superior com posição ±5, rotação ±12° e escala 0.92–1.08. Parte inferior com posição ±6, rotação ±18° e escala 0.82–1.18. A superior orienta o bico inteiro, e a inferior deforma a mandíbula abaixo da linha de contato. |
| `bill`                            | `opening` e `tongue` em 0–1. `curl` em ±1 curva o bico, e `jawCurve` em ±1 modifica o volume inferior nas aberturas.                                                                                                            |
| `wingRight`, `wingLeft`           | Posição ±5, rotação ±28°, escala 0.9–1.1. A vista lateral usa 54% do giro na asa visível recolhida.                                                                                                                             |
| `footRight`, `footLeft`           | Posição ±5, rotação ±22°, escala 0.9–1.12. A base da perna acompanha o pé para manter o tornozelo ligado.                                                                                                                       |
| `accents`                         | `blush`, `sweat`, `question`, `rays` e `thinkingWing` em 0–1. O gesto do Pensativo liga o ombro ao queixo.                                                                                                                      |

### Hierarquia e âncoras

Raiz → tronco → pescoço e crânio, pernas, pés, cauda e asas. Olhos, pupilas, pálpebras, sobrancelhas, topete e bico acompanham o crânio. Os pivôs seguem os desenhos de cada vista. Em perfil, olho e asa distantes ficam ocultos. `legLeft.profileVisibility` pode expor a segunda perna e o pé em movimento. Os grupos pintam pernas e pés atrás do tronco e a asa próxima na frente dele. Pupilas são recortadas antes do traço das pálpebras. A parte superior do bico cobre a mandíbula.

As pernas aceitam deslocamento de tornozelo de ±132 em X, de −125 a 42 em Y e `bend` de −1 a 1. As asas aceitam `point`, `cross`, `hip` e `tuck` de 0 a 1. A forma dominante é escolhida por asa. `pointDirection` controla o lado da ponta do gesto.

`getDuckAnchors(view, pose)` retorna pontos no sistema do SVG já transformados pela pose, antes da escala externa definida em `style`. Retorna `ground`, `neck` no encaixe da cabeça, `chin`, `bill`, `wingRight`, `wingLeft`, `footRight` e `footLeft`. Pontos de membros ocultos na vista lateral valem `undefined`. Os pontos das asas correspondem à geometria da asa regular. O gesto do Pensativo usa `chin` como ponto de contato.

`getDuckAnchorFrames(view, pose)` devolve posição, escala e orientação para `wingRight`, `wingLeft`, `face`, `crown`, `torso` e `bill`. Um adereço na asa da pose Pensativo mantém disponível a asa regular e ocupa o lugar do gesto no queixo. O rosto conserva a expressão. Alvos de `trackObject` e `reactToObject` usam coordenadas do SVG transformado. A direção do olhar é resolvida no espaço da cabeça. [Slots e transferência de adereços](animation-library.md#adereços-e-superfícies)

Ao passar `mouth`, o componente aplica a articulação de fala. Presets e gestos continuam determinando os demais canais. A anatomia do vetor tem três vistas desenhadas. As vistas traseiras da prancha estão fora da implementação atual. [Auditoria](character-animation-audit.md)

### Presets e animação

| Identificador     | Expressão da prancha | Sinal visual                                                        |
| ----------------- | -------------------- | ------------------------------------------------------------------- |
| `neutro`          | Neutro               | Pálpebras baixas e bico fechado                                     |
| `debochado`       | Debochado            | Sobrancelhas assimétricas, olhar de canto e bico entreaberto        |
| `feliz`           | Feliz                | Olhos fechados em arco ascendente e sorriso aberto                  |
| `rindo-exagerado` | Rindo Exagerado      | Olhos apertados assimétricos, cabeça inclinada e abertura ampla     |
| `irritado`        | Irritado             | Sobrancelhas pressionadas e bico fechado                            |
| `furioso`         | Furioso              | Sobrancelhas em V e mandíbula aberta                                |
| `confuso`         | Confuso              | Olhos abertos para cima, sobrancelha alta e interrogação            |
| `surpreso`        | Surpreso             | Olhos redondos, pupilas pequenas, sobrancelhas curtas e bico aberto |
| `desconfiado`     | Desconfiado          | Olhos estreitos, olhar de canto e bico fechado                      |
| `entediado`       | Entediado            | Linha baixa das pálpebras e sobrancelhas ocultas                    |
| `triste`          | Triste               | Sobrancelhas caídas, olhos para baixo e ponta do bico arqueada      |
| `desesperado`     | Desesperado          | Pupilas pequenas, gotas e abertura ampla com língua                 |
| `convencido`      | Convencido           | Olhos fechados em curva descendente e cabeça inclinada              |
| `pensativo`       | Pensativo            | Olhos assimétricos voltados para cima e asa no queixo               |
| `envergonhado`    | Envergonhado         | Olhar baixo desviado e marcas de rubor                              |
| `indignado`       | Indignado            | Sobrancelhas convergentes, olhos assimétricos e grito               |

`sampleDuckPose(view, keys, frame)` recebe quadros-chave com frames inteiros, crescentes e únicos. Cada chave resolve um preset e controles independentes. `transition: 'smooth'` é o padrão e interpola os canais numéricos até a chave. `transition: 'cut'` mantém a chave anterior até o frame de chegada. Antes da primeira chave e após a última, a pose do extremo é mantida. Uma lista vazia devolve o repouso da vista.

```tsx
const frame = useCurrentFrame();
const blink = blinkAtFrame(frame, 18, 3, 5);
const pose = sampleDuckPose(
  'front',
  [
    { frame: 0, expression: 'neutro' },
    { frame: 24, expression: 'confuso' },
    { frame: 40, expression: 'surpreso', transition: 'cut' },
  ],
  frame,
);

return (
  <DuckRig
    view="front"
    pose={{
      ...pose,
      eyeRight: { ...pose.eyeRight, blink },
      eyeLeft: { ...pose.eyeLeft, blink },
    }}
  />
);
```

Os tempos estão no mesmo referencial de `useCurrentFrame()`, relativo à sequência. `blinkAtFrame(frame, peak, closing, opening)` devolve um fechamento de 0 a 1, com pico no frame indicado. O mesmo frame e as mesmas entradas produzem a mesma pose na prévia e na exportação.

## Validação da Etapa 6.2

As composições ficam em Desenvolvimento, no Remotion Studio. Todas têm 1920 × 1080 a 30 fps.

| Composição               | Cobertura                                                                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CharacterRigControls`   | Oito trechos de dois segundos para raiz e corpo, pescoço e topete, olhar, abertura de olhos e piscada, sobrancelhas, bico, asas e pés, e controles combinados nas três vistas. |
| `CharacterExpressions`   | Prancha com os 16 presets nos primeiros quatro segundos. Dos 4 aos 11 s, comparação de transição suave com corte nos mesmos quadros-chave.                                     |
| `CharacterRigPlayground` | A aba Props permite trocar vista e expressão e aplicar ajustes de inclinação, olhar, abertura de olhos, piscada, mandíbula e asas.                                             |

A revisão de render corrigiu a borda do bico fechado, o encaixe exposto da cauda quando a asa próxima sobe e a sobreposição entre interrogação e raios nos frames intermediários. As expressões reproduzem as características da prancha com as peças do rig. O perfil usa a silhueta e as oclusões do turnaround. A rotação entre vistas, a sincronização de fala e os movimentos complexos pertencem a etapas posteriores.

Ambiente verificado em Windows 10 (build 19045), Node.js 26.15.0, pnpm 12.28.0 e Remotion 4.0.549. Passaram `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, os seis testes de `pnpm test:storyboard` e os cinco de `pnpm test:character`. As três composições abriram no Studio. Os PNGs de revisão ficam em `output/character-rig/`. O frame 60 de `CharacterVectorReview` foi reexportado e apresentou o mesmo SHA-256 da imagem da Etapa 6.1.

```sh
pnpm studio --no-open --port=3100
pnpm exec remotion render CharacterExpressions output/character-rig/expressions '--frames=0,150,180,210,240,270,300' --image-format=png '--image-sequence-pattern=review-[frame].[ext]' --concurrency=2 --is-production=false
pnpm exec remotion render CharacterRigControls output/character-rig/controls '--frames=14,74,104,134,164,196,223,254,314,344,374,404,434,461' --image-format=png '--image-sequence-pattern=review-[frame].[ext]' --concurrency=2 --is-production=false
pnpm exec remotion still CharacterRigPlayground output/character-rig/playground.png --is-production=false
pnpm exec remotion still CharacterVectorReview output/character-rig/vector-regression.png --frame=60 --is-production=false
```
