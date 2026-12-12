# Animação de fala do personagem

A Etapa 6.4 acrescenta oito formas vetoriais de bico e uma trilha de eventos por frame. A geometria fica no rig. A trilha fica em `src/animations/character/speech.ts` e pode ser usada em qualquer cena React. [Prancha oficial](../brand/character/character-mouths.png) · [Manual audiovisual](../brand/audiovisual-guidelines.md#narração)

| ID       | Forma na prancha                                            | Sinal no desenho                                       |
| -------- | ----------------------------------------------------------- | ------------------------------------------------------ |
| `rest`   | Bico fechado em repouso                                     | Contorno fechado, sem linha interna                    |
| `mbp`    | Bico fechado para M, B e P                                  | Linha fina de contato dentro do bico fechado           |
| `wide`   | Bico amplamente aberto para A                               | Mandíbula baixa e abertura escura triangular           |
| `slight` | Bico levemente aberto para E e I                            | Abertura curta e rasa                                  |
| `round`  | Bico arredondado para O e U                                 | Ponta recolhida e abertura oval                        |
| `fv`     | Bico semiaberto para F e V                                  | Faixa branca estreita, delimitada pelo contorno escuro |
| `smile`  | Bico aberto com sorriso                                     | Canto levantado e curva de sorriso                     |
| `shout`  | Bico exageradamente aberto para gritos e reações dramáticas | Mandíbula mais baixa e língua visível                  |

Os rótulos descrevem a prancha. A frente, o perfil e os três quartos usam a mesma família de curvas, calibrada na base do bico, na inclinação e nas narinas de cada vista. A interpolação mantém o encontro do contorno superior com a mandíbula. O contorno e o preenchimento seguem a paleta do rig.

## Contrato por frame

`compileDuckSpeech(track)` valida `language`, `fps` e os segmentos ordenados. Cada segmento e evento tem `startFrame` inclusivo e `endFrame` exclusivo. Um evento de diálogo precisa caber no segmento. A compilação rejeita intervalos vazios, invertidos, sobrepostos ou fora do segmento. Use os frames locais à cena ou à `Sequence` e o FPS da composição que será renderizada.

- `dialogue` recebe eventos `viseme` com `shape`, intensidade opcional de 0 a 1 e transição. Cada intervalo sem evento usa o bico fechado. Um evento `pause` marca uma pausa intencional e também usa o repouso.
- `narration` dá espaço para olhar, expressão, piscadas e gestos de escuta. A amostragem mantém o bico em repouso durante toda a locução externa.
- `silent` usa o repouso. Frames fora dos segmentos também usam esse modo.

Em `transition`, `inFrames` e `outFrames` aceitam zero para corte seco, ou uma duração inteira em frames. O padrão é até dois frames por borda, mantendo pelo menos um frame na forma escolhida. `curve` aceita `smooth` ou `linear`. Visemas contíguos no mesmo segmento usam a entrada do próximo para interpolar diretamente entre as duas formas. A saída atua na borda de uma pausa, lacuna ou fim do segmento. Para uma interrupção súbita, use `outFrames: 0` no visema anterior à pausa.

`track.sample(frame)` retorna o modo, o evento ativo quando presente e `mouth`. Passe `mouth` ao `DuckRig` junto de `pose` ou de `expression` e `controls`. A fala ocupa a articulação de abertura, contorno e língua. A posição do bico, o pivô da mandíbula, a curvatura do bico e os controles de olhar, piscada e corpo continuam disponíveis. Para uma reação silenciosa com abertura manual de susto, passe temporariamente uma boca explícita com `holdDuckMouth({ shape: 'shout', intensity: 0.65 })`. Omitir `mouth` mantém o comportamento original do rig.

```tsx
const track = compileDuckSpeech({
  language: 'pt-BR',
  fps: 30,
  segments: [
    {
      mode: 'dialogue',
      startFrame: 0,
      endFrame: 42,
      events: [
        { kind: 'viseme', shape: 'mbp', startFrame: 3, endFrame: 8 },
        {
          kind: 'viseme',
          shape: 'wide',
          startFrame: 8,
          endFrame: 17,
          intensity: 0.8,
          transition: { outFrames: 0 },
        },
        { kind: 'pause', startFrame: 17, endFrame: 42 },
      ],
    },
    { mode: 'narration', startFrame: 42, endFrame: 120 },
  ],
});

function DuckShot() {
  const frame = useCurrentFrame();
  const pose = composeDuckMotion('three-quarter', frame, [
    naturalBlink({ start: 21 }),
    changeGaze({ start: 51, target: [0.65, 0.2] }),
  ]);
  return (
    <DuckRig
      view="three-quarter"
      pose={pose}
      mouth={track.sample(frame).mouth}
    />
  );
}
```

## Entrada futura de visemas e timestamps

Guarde a trilha junto da locução e da montagem da respectiva cena em `pt-BR/`, `en-US/` ou `es/`. A geometria é compartilhada. A seleção das formas e seus tempos dependem da gravação, da pronúncia e da montagem de cada versão.

1. Produza uma sequência revisável para o áudio específico da cena. Registre o idioma, a origem da segmentação e a referência temporal do áudio. Se a ferramenta entregar fonemas ou códigos próprios, traduza-os por idioma para os IDs estáveis da prancha antes de montar a trilha.
2. Forneça eventos com `startMs` e `endMs` a `speechEventsFromMilliseconds(events, fps)`. Use milissegundos relativos à mesma origem dos frames da cena, após aplicar cortes, deslocamentos ou mudanças de velocidade ao tempo do áudio. Cada limite é arredondado para o frame mais próximo. Limites compartilhados permanecem compartilhados. Se um evento ficar sem frame após o arredondamento, ajuste ou agrupe a marca na origem.
3. Use os eventos convertidos no segmento `dialogue`. Mantenha a narração externa em um segmento `narration`. Revise o resultado com a gravação, em especial pausas, contatos das consoantes e retomadas.

```ts
const events = speechEventsFromMilliseconds(
  [
    { kind: 'viseme', shape: 'fv', startMs: 100, endMs: 220 },
    { kind: 'viseme', shape: 'round', startMs: 220, endMs: 390 },
    { kind: 'pause', startMs: 390, endMs: 620 },
  ],
  30,
);
```

A implementação recebe marcas prontas. A demonstração usa marcas sintéticas escritas à mão, sem áudio nos trechos de diálogo. Na escuta, usa o WAV sintético local já documentado na Etapa 5.2. O encaixe com voz humana ainda precisa ser validado. Reconhecimento fonético automático fica para uma integração futura. [Origem da locução sintética](editing-components.md#materiais-da-demonstração)

## Demonstração e verificação

`CharacterSpeechDemo` fica na pasta Desenvolvimento do Studio. A prancha mostra as oito formas ao lado da referência oficial em três vistas. A atuação começa no frame 150. O bico fecha de imediato na pausa a partir do frame 184. A narração externa começa no frame 222 enquanto o pato reage com o bico fechado.

A revisão no Windows 10 (build 19045) usou Node.js 26.15.0, pnpm 12.28.0 e Remotion 4.0.549. No Studio, a composição carregou a prancha e passou pelos trechos de pausa, escuta e silêncio. A exportação de 15 frames permitiu conferir as oito formas nas três vistas e os encaixes durante a atuação. O MP4 foi decodificado por completo, com 390 frames em 1920 × 1080 a 30 fps. A análise da trilha confirmou a voz somente no trecho de escuta. A amostra padrão do rig, sem a trilha de fala, manteve o mesmo SHA-256 da Etapa 6.3.

Passaram lint, formatação, checagem de tipos, 6 testes de storyboard e 21 de personagem, incluindo 7 novos casos de fala. As exportações locais ficam em `output/character-speech/`.

```sh
pnpm studio --no-open --port=3101
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test:storyboard
pnpm test:character
pnpm exec remotion render CharacterSpeechDemo output/character-speech/demo.mp4 --codec=h264 --concurrency=4 --is-production=false
pnpm exec remotion render CharacterSpeechDemo output/character-speech/frames '--frames=0,50,100,154,163,179,184,208,222,250,290,308,337,353,383' --image-format=png '--image-sequence-pattern=review-[frame].[ext]' --concurrency=3 --is-production=false
pnpm exec remotion still CharacterRigPlayground output/character-speech/rig-regression.png --is-production=false
```
