# Como a inteligência artificial realmente funciona?

Primeira prévia audiovisual em `pt-BR`. O trecho ocupa `00:00` a `00:15` do planejamento da abertura e mantém os IDs `ai-print-contradiction` e `ai-token-definition`. O corte entre as cenas cai em `00:07`. O horizontal organiza pato, monitor e bandeja lado a lado. O vertical empilha monitor e ação, com reenquadramentos próprios para o detalhe, a reação e a frase. [Plano de abertura](../../docs/examples/ai-video-plan.md)

## Montagem e marcas provisórias

| Tempo no trecho       | Função na montagem                                                                                                        | Fala ou som de referência                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `00:00`–`00:02,60`    | O diagnóstico «Está sem papel» aparece no monitor identificado como simulação. O pato se inclina para verificar.          | «A IA diz que a impressora tá sem papel.»                                                     |
| `00:02,60`–`00:04,80` | Corte para o detalhe. A bandeja abre, o papel aparece a partir do frame **97** e a câmera se aproxima durante a abertura. | O toque seco entra no batente, no frame **103**.                                              |
| `00:04,80`–`00:07`    | Corte para a expressão debochada da prancha oficial. A pilha fica em quadro e recebe «Testemunha A» no frame **164**.     | Pausa antes de «E essa resma aqui veio depor?». O guia de fala entra no frame **153**.        |
| `00:07`–`00:10,03`    | A frase volta no monitor. A câmera se aproxima enquanto a tira desliza e abre espaço para o próximo pedaço.               | «Pra entender essa IA, olha um chatbot por dentro.» O roçar entra no frame **252** do trecho. |
| `00:10,03`–`00:12,43` | A continuação possível «papel» começa a entrar no frame **332**. O monitor mantém a indicação de exemplo ilustrativo.     | «Ele prevê o próximo pedaço de texto.»                                                        |
| `00:12,43`–`00:15`    | A definição entra e o quadro fica estável para leitura.                                                                   | «Isso é um token.»                                                                            |

A abertura usa a contradição entre tela e bandeja como gancho. A evidência aparece antes da reação e da anotação. A mesma frase reaparece no modelo esquemático, onde «papel» é uma continuação possível. A segmentação depende do tokenizador. [Pergunta concreta](../../references/techniques/retention.md#retention-visual-question) · [Revelação tardia](../../references/techniques/humor.md#humor-delayed-second-reveal) · [Reenquadramento](../../references/techniques/editing.md#edit-motivated-reframe) · [Evidência e modelo](../../references/techniques/storytelling.md#story-evidence-to-model)

A representação provisória usa o PNG oficial de pose neutra com inclinação do conjunto e um recorte da expressão «Debochado». O olhar é sugerido pela pose, pela posição da bandeja e pelo corte. A impressora e o trilho são ilustrações programáticas próprias. Os dois WAVs são efeitos sintéticos locais de 200 e 400 ms, feitos com ruído modulado e um pulso grave no batente. [Marca](../../brand/guidelines.md) · [Atuação](../../references/techniques/animation.md#anim-pose-gaze-reaction) · [Mapa de som](../../references/techniques/sound-design.md#sound-scene-cue-map)

## Usar uma gravação humana temporária

Os MP4 da prévia têm efeitos e um guia de fala em tela marcado como estimado. A revisão do encaixe da voz, das pausas e da mixagem fica pendente até haver locução.

Salve uma leitura humana contínua como `pt-BR/audio/temporary-narration.wav`. O arquivo já tem ID `temporary-voice` no catálogo de assets do [storyboard localizado](pt-BR/storyboard.json). O Git ignora a gravação. Adicione `narrationAudio` ao lado de `soundEffects` dentro de `timing` nas duas cenas. O exemplo assume um WAV já alinhado ao corte aos 7 segundos e ao fim aos 15 segundos.

```json
{
  "asset": "temporary-voice",
  "at": "voice-start",
  "trimBefore": 0,
  "durationInFrames": 210,
  "volume": 0.9
}
```

Para `ai-token-definition`, use `trimBefore: 210` e `durationInFrames: 240`. Ajuste esse corte e as marcas `voice-start`, `punchline`, `prediction` e `definition` depois de ouvir a leitura. Confira também se os eventos visuais continuam na ordem descrita acima. Reinicie o Studio depois de adicionar o WAV ou rode os comandos `pnpm render:ai-opening` e `pnpm render:ai-opening:vertical` para montar as duas versões.
