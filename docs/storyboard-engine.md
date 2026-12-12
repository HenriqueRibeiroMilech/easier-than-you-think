# Motor de composição e storyboard

O contrato da Etapa 5.2 usa JSON para definir a montagem e React para implementar cenas específicas. O arquivo em `episodes/<id>/storyboard.json` mantém a ordem das cenas, seus identificadores estáveis, as camadas, os layouts e o catálogo de mídias compartilhadas. O catálogo em `episodes/catalog.ts` registra os arquivos do episódio para que sejam carregados pelo Studio e pela CLI.

## Versões e formatos

Cada idioma tem seu próprio `storyboard.json` em `pt-BR/`, `en-US/` ou `es/`. Ali ficam o FPS, a narração escrita, os textos de tela e, para cada cena, a duração em frames, os eventos e as referências de áudio. Use `portraitTiming` para fornecer o mapa temporal vertical completo quando houver diferença de tempo. Quando o campo está ausente, o formato vertical usa `timing` daquele mesmo idioma.

Cada elemento declarativo tem geometria em pixels nos layouts `landscape` e `portrait`, com posição no canto superior esquerdo. Cada layout pode informar `scale`, `rotation` em graus e `opacity` de 0 a 1. A escala e a rotação partem do centro do elemento. A composição vertical pode mover, empilhar ou redimensionar os elementos. O `zIndex` organiza a sobreposição. Em caso de empate, o último elemento declarado aparece à frente. O primeiro contrato cobre imagem, vídeo silencioso, forma de fundo e texto.

A pasta `src/scenes/` recebe a implementação React de cenas que pedem desenho ou lógica próprios. Registre-a em `storyboardRenderers` e referencie sua chave em `renderer`. A cena personalizada recebe os textos e os eventos locais e pode coexistir com os elementos declarativos. O registro pode descrever textos, eventos e arquivos exigidos pela cena. Use `orderedEvents` para validar grupos independentes de marcas que precisam ocorrer em ordem estrita. Inclua mídias usadas diretamente em React no registro da cena e na preparação da pasta pública, via catálogo ou conjunto de mídias da marca já preparado. [Componentes de edição](editing-components.md)

## Tempo, emendas e áudio

- Cada cena começa no frame zero de sua própria sequência. `events` associa nomes estáveis a frames locais. `revealAt` mostra um elemento a partir de uma dessas marcas. `camera` move e escala o quadro entre duas marcas, partindo da posição neutra.
- `transitionOut` aceita corte direto e `crossfade`. A dissolução sobrepõe os frames informados e reduz a duração total pela mesma quantidade. O motor valida se a sobreposição cabe nas cenas vizinhas e deixa um trecho exclusivo em cada cena. A mudança de opacidade é visual. As faixas de áudio podem se sobrepor e seus níveis ficam a cargo da edição.
- `narrationAudio` e `soundEffects` aceitam o ID de um arquivo de áudio, o evento de entrada, a duração em frames, o corte inicial e o volume. A validação confere se a duração pedida cabe dentro da cena. O comprimento e a decodificação do arquivo de origem são conferidos durante a reprodução ou renderização.
- Para isolar uma cena, informe seu ID em `sceneId`. O motor valida a estrutura dos arquivos e os identificadores compartilhados, depois checa as referências e os tempos apenas da cena selecionada. O clipe começa no frame zero e conserva duração, quadro, câmera, textos e áudio locais. A sequência completa valida a sincronização das outras cenas e as dissoluções entre elas.

## Mídia e validação

Use IDs de mídia com caminhos relativos ao projeto em `brand/`, `assets/`, `episodes/<id>/assets/` ou na pasta `audio/` de um idioma. Use arquivos regulares com a grafia real do caminho. Catálogos localizados podem adicionar ou substituir um ID de mídia. O Remotion recebe uma cópia temporária das mídias declaradas e das imagens e fontes oficiais usadas pelo motor. Reinicie o Studio depois de adicionar ou substituir arquivos de mídia para atualizar essa cópia.

A validação Zod identifica arquivo e campo em erros de estrutura. Antes de montar o vídeo, o motor confere os IDs e os vínculos entre storyboard e idioma, as marcas e os intervalos de tempo, a chave da cena React e as mídias usadas pela renderização pedida. Se uma referência de mídia estiver ausente, o erro mostra episódio, idioma, formato, cena e caminho.

## Demonstração

A sequência `storyboard-demo` passa da pergunta com a pose oficial do pato a uma comparação de traços e termina num indicador desenhado em React. Em `compare-marks`, um toque de teste coincide com a entrada visual do terceiro traço. O arquivo `demo-tap.wav` é uma amostra original de 200 ms gerada localmente com duas senoides e um envelope de decaimento. Os textos de narração estão nos arquivos de idioma e os tempos são estimados para a demonstração. O primeiro piloto poderá substituir a estimativa pelos tempos da locução. [Comandos de renderização](../README.md#storyboard-e-sequenciamento)
