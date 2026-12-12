# Componentes fundamentais de edição

A biblioteca da Etapa 5.3 usa os recursos que atendem à primeira montagem. O storyboard reaproveita o quadro, as camadas, o texto estático, a reprodução de mídia, o sequenciamento e a câmera. Use painel, marcação e animações explícitas numa cena React que peça esses recursos. [Backlog do piloto](animation-backlog.md#essenciais-para-o-primeiro-piloto) · [Contrato de storyboard](storyboard-engine.md)

## Componentes e propriedades

| Componente        | Propriedades                                                                    | Responsabilidade                                                                                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SceneFrame`      | `background`, `style`, `children`                                               | Cria o quadro com fundo, recorte de bordas e contexto de sobreposição. O padrão usa o papel da marca.                                                                                                                  |
| `VisualLayer`     | `box` com `x`, `y`, `width`, `height`, `zIndex`, `style`, `transform`, `motion` | Posiciona e empilha conteúdo. Sem `box`, segue o layout do pai. Aceita deslocamento, escala, rotação e opacidade estáticos ou animados.                                                                                |
| `SceneImage`      | `path`, `alt`, `fit`, `position`, `style`                                       | Carrega imagem ou ilustração local. `contain` preserva a figura inteira e `cover` ocupa a caixa. `position` define a âncora do encaixe.                                                                                |
| `AnimatedText`    | `text`, `font`, `fontSize`, `color`, `align`, `style`, `entrance`               | Renderiza texto localizável com Bangers, Inter ou Kalam. A entrada opcional recebe `startFrame`, `endFrame`, `distance` e `opacityFrom`.                                                                               |
| `EvidencePanel`   | `title`, `source`, `children`, `tone`, `style`                                  | Enquadra evidência com título e atribuição visíveis. O conteúdo pode ser um recorte, uma medição ou uma comparação. Informe a unidade e o recorte de origem quando aplicáveis.                                         |
| `FocusOverlay`    | `mark`, `color`, `thickness`, `opacity`                                         | Usa coordenadas locais do pai. `outline` e `underline` recebem `box`. `arrow` recebe os pontos `from` e `to`. O contorno preserva a leitura do conteúdo.                                                               |
| `LayeredReveal`   | `name`, `from`, `durationInFrames`, `children`                                  | Introduz uma camada no frame indicado e a mantém até o fim da cena ou do intervalo informado. Combine instâncias para revelar elementos em sequência sobre uma base estável.                                           |
| `CameraFrame`     | `view`, `move`, `origin`, `children`                                            | Reenquadra o grupo com `x`, `y` e `scale`. `view` define um recorte estático e `move` descreve zoom ou pan explícito com a mesma janela de `motion`. Posicione texto fora do grupo quando precisar que ele fique fixo. |
| `SceneTransition` | `transition`, `children`                                                        | Aplica corte direto ou dissolução. Na dissolução, mantenha o quadro anterior por `durationInFrames` e aplique a opacidade ao quadro de entrada. O storyboard calcula essa sobreposição.                                |
| `SceneAudio`      | `path`, `name`, `from`, `durationInFrames`, `trimBefore`, `volume`              | Reproduz uma faixa local no frame indicado, com recorte inicial e ganho linear de 0 a 1. Use instâncias separadas para locução e efeitos.                                                                              |

`motion` recebe `startFrame` e `endFrame` da sequência local, estados parciais `from` e `to` e uma curva `linear`, `ease-out` ou `ease-in-out`. Um eixo omitido usa o valor estático de `transform` ou o valor neutro. Deslocamento e dimensões usam pixels, rotação usa graus e opacidade usa 0 a 1. Quando os dois frames coincidem, o estado troca naquele frame. O movimento é calculado a partir do frame atual. [Sequenciamento do Remotion](https://www.remotion.dev/docs/sequence) · [Interpolação](https://www.remotion.dev/docs/interpolate)

O corte direto, a câmera estática e o texto estático são os pontos de partida. Escolha movimento ou dissolução quando a ação, a leitura ou a emenda pedir. Use `SceneAudio` com a mesma marca de `LayeredReveal` quando o som precisar coincidir com a ação. No storyboard, essa marca continua nos dados do idioma. [Foco guiado](../references/techniques/editing.md#edit-guided-focus) · [Revelação em camadas](../references/techniques/editing.md#edit-layered-reveal) · [Eventos de som](../references/techniques/sound-design.md#sound-scene-cue-map)

## Demonstrações no Studio

Execute `pnpm studio` e abra a pasta `EditingComponents`. `EditingLandscape` usa 1920 × 1080 e `EditingPortrait` usa 1080 × 1920. Ambos usam 30 FPS. O vertical empilha o título e a demonstração. No painel de propriedades, escolha `example` para visualizar uma amostra isolada. `all` encadeia as 11 amostras.

| Controle                              | O que muda                                                                                                                               |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `example`                             | `scene`, `layers`, `image`, `text`, `evidence`, `focus`, `reveal`, `transform`, `camera`, `transition`, `audio` ou `all`.                |
| `exampleFrames` e `effectFrames`      | Duração de cada exemplo e dos movimentos ou dissoluções, em frames. Os efeitos são contidos na janela disponível da cena.                |
| `intensity`, `offsetX`, `offsetY`     | Intensidade de 0 a 1 e desvios em percentual da área da demonstração. Afetam movimento, posição, recorte ou marcação conforme o exemplo. |
| `tone`, `imageFit`, `annotationStyle` | Variação clara ou escura, encaixe da imagem e estilo da marcação.                                                                        |
| `text`, `textEntrance`, `transition`  | Conteúdo do título, entrada estática ou animada e comparação entre corte direto e dissolução.                                            |
| `narrationVolume`, `effectVolume`     | Ganho independente da locução sintética e do toque. Coloque um deles em zero para escutar a outra faixa isoladamente.                    |

Use `pnpm render:editing` para exportar `output/editing-landscape.mp4` e `pnpm render:editing:vertical` para exportar `output/editing-portrait.mp4`. Para renderizar uma amostra específica, forneça um JSON com as alterações via `--props=./editing-props.json`. Por exemplo, `{"example":"focus","annotationStyle":"underline","intensity":0.8}`.

## Materiais da demonstração

A imagem vem da pose neutra oficial. O painel usa valores sintéticos de 12 e 18 segundos com atribuição em tela. O exemplo de áudio usa a frase «Veja o segundo valor», sintetizada localmente em `pt-BR` com Microsoft Maria Desktop, e reaproveita o toque original da demonstração da Etapa 5.2. O toque e a marcação do segundo valor compartilham o mesmo frame. [Asset visual oficial](../brand/character/character-neutral.png) · [Amostra de locução](../assets/demo/editing-narration.wav) · [Origem do toque](storyboard-engine.md#demonstração)
