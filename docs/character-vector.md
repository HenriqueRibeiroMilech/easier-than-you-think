# Construção vetorial do personagem · Etapa 6.1

As vistas estáticas frontal, em três quartos e lateral receberam aprovação visual em 12/12/2026.

## Referências e decisões de desenho

| Material inspecionado                                                                                     | Decisão                                                                                                                                              |
| --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Pose neutra](../brand/character/character-neutral.png)                                                   | Usar o close para comparar a cabeça arredondada, as pálpebras pesadas, o olhar de canto e a assimetria das sobrancelhas.                             |
| [Turnaround](../brand/character/character-turnaround.png)                                                 | Desenhar curvas próprias para frente, três quartos e perfil. Preservar o bico projetado para a direita, a asa recolhida e a cauda exposta no perfil. |
| [Expressões](../brand/character/character-expressions.png)                                                | Manter o olhar semicerrado, a sobrancelha diagonal e a abertura discreta do bico que aparecem no turnaround.                                         |
| [Poses](../brand/character/character-poses.png)                                                           | Preservar o gesto aberto das asas e a leitura dos dedos em corpo inteiro.                                                                            |
| [Fantasias](../brand/character/character-costumes.png)                                                    | Manter livres as peças que definem a leitura do personagem mesmo com figurino, como bico, olhos e sobrancelhas.                                      |
| [Partes](../brand/character/character-parts.png)                                                          | Definir grupos anatômicos e pontos de encaixe para cabeça, asas, pernas, pés e mandíbula.                                                            |
| [Bocas](../brand/character/character-mouths.png)                                                          | Separar a mandíbula, com a abertura escura em seu grupo, da parte superior do bico, com a narina.                                                    |
| [Cenas](../brand/references/character-scenes.png) e [thumbnails](../brand/references/thumbnail-style.png) | Conferir reconhecimento pelo rosto em close e pela silhueta ao reduzir o personagem sobre fundo escuro.                                              |

O turnaround orienta a geometria das três vistas. A pose neutra avulsa orienta a comparação de personalidade e tem enquadramento, abertura de bico e gesto de asas próprios. O vetor usa o branco, o amarelo e a tinta do manual como cores chapadas. O traço varia pela largura entre feições e pelo desenho de pontas e afunilamentos em sobrancelhas, penas e dedos. [Paleta](../brand/colors/palette.json) · [Manual visual](../brand/guidelines.md) · [Pose, olhar e reação](../references/techniques/animation.md#anim-pose-gaze-reaction)

## Geometria e encaixes

- [`DuckCharacter`](../src/components/character/duck-character.tsx) desenha SVG inline com `viewBox="0 0 450 620"`, fundo transparente e `view` tipada. Os arquivos em [`views/`](../src/components/character/views/) contêm as curvas de Bézier de cada ângulo. Somente a composição de revisão carrega a prancha de vistas, pelo caminho do manifesto.
- Os grupos usam `data-part` com nomes anatômicos estáveis. Esquerda e direita são as do personagem. Os pivôs indicativos em `data-pivot` usam coordenadas do `viewBox`. Na lateral, a asa, a perna, o pé e o olho visíveis são os direitos. A pálpebra carrega a expressão nessa vista, conforme a prancha.
- A ordem de pintura é a ordem do arquivo da vista. Pés e pernas ficam atrás do tronco. A asa distante passa atrás e a próxima em frente. O bico superior cobre a junta da mandíbula. Encaixes com preenchimentos que se sobrepõem evitam frestas no topete e no pescoço. Os pivôs são pontos de partida para revisão em movimento.
- A entrega cobre os três desenhos estáticos do turnaround. Vistas traseiras, variações de expressão, repouso com bico fechado, deformação dos encaixes, sincronia labial, movimentos e integração no piloto ficam para etapas posteriores.

## Comparação visual

| Frame | Quadro         | Diferenças observadas                                                                                                                                                                     |
| ----: | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|     0 | Frontal        | A sobreposição aproxima crânio, bico, olhos e altura dos pés da prancha. As pontas das penas e a divisão dos dedos têm acabamento mais regular no vetor.                                  |
|    60 | Três quartos   | A sobrancelha alta, os olhos parcialmente cobertos e o bico alongado mantêm o olhar de canto. Os encaixes das asas e a borda da boca têm pequenas diferenças locais de curva.             |
|   120 | Lateral        | A cabeça tem uma curva mais regular junto ao topete. O desenho mantém a pálpebra inclinada, a projeção do bico, a asa recolhida, a cauda e o único pé visível.                            |
|   180 | Close do rosto | A pose neutra avulsa tem o crânio ligeiramente maior no quadro, o bico com abertura mais ampla e marcas gráficas junto ao rosto. A versão vetorial segue o ângulo e a boca do turnaround. |
|   240 | Fundo escuro   | A 88% e 22% do tamanho do `viewBox`, a massa branca e o bico amarelo sustentam a leitura. Na redução, a ponta das sobrancelhas que passa sobre o fundo perde contraste primeiro.          |

A primeira renderização expôs uma fresta no topete em fundo escuro e junções abruptas no pescoço em close. Os preenchimentos passaram a se sobrepor nessas áreas, e as curvas do pescoço foram ajustadas para dar continuidade ao contorno. O acabamento chapado dispensa a textura fina do PNG.

## Reprodução e verificações

Ambiente validado em Windows 10 (build 19045), Node.js 26.15.0, pnpm 12.28.0 e Remotion 4.0.549.

- `pnpm studio --no-open --port=3100 --force-new`. A composição `CharacterVectorReview` carregou e percorreu os cinco quadros em 1920 × 1080 a 30 fps. O Studio foi reiniciado para publicar a prancha de vistas na pasta pública temporária.
- `pnpm lint`, `pnpm format:check`, `pnpm typecheck` e `pnpm test:storyboard` passaram. O último executou seis testes.
- A renderização abaixo produziu cinco PNGs em `output/character-vector/`, de `review-000.png` a `review-240.png`. Os quadros foram inspecionados visualmente.

```sh
pnpm exec remotion render CharacterVectorReview output/character-vector '--frames=0,60,120,180,240' --image-format=png '--image-sequence-pattern=review-[frame].[ext]' --concurrency=2 --is-production=false
```
