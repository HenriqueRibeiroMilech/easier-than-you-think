# Biblioteca de referências audiovisuais

A biblioteca reúne metadados e análises originais de técnicas de narrativa, edição, humor, retenção, animação e som. O [catálogo](catalog.json) lista os canais e vídeos registrados. Complete a procedência e o alcance da permissão de cada referência com evidência verificável.

## Armazenamento por canal

Em `channels/<channel-id>/`, use `videos/` para mídia de referência autorizada já fornecida, `frames/` para os materiais preparados, `transcripts/` para transcrições integrais e `analysis/` para análises originais em Markdown. `videos/`, `frames/` e `transcripts/` ficam fora do Git, com exceção dos arquivos `.gitkeep`. As faixas de áudio extraídas e os arquivos de trabalho também ficam em `frames/`. O bloqueio dos comandos fica em `.local-media/`.

Versione o catálogo sem dados sensíveis e as análises originais em `analysis/`. Cite fontes e marcas de tempo nas análises. Mantenha arquivos de terceiros, credenciais, URLs privadas e transcrições integrais fora da documentação versionada. Registre o alcance da permissão antes de analisar ou reutilizar uma fonte. Nesta etapa, trabalhe apenas com referências fornecidas, sem baixar vídeos.

## Preparação local

Use o Node.js 26, o pnpm do projeto e o FFprobe 8 ou mais recente no `PATH` do Windows ou macOS. A preparação também exige FFmpeg 8 ou mais recente com o filtro `drawtext` para as folhas de contato. A varredura usa apenas o FFprobe para inspecionar a mídia. Os comandos executam TypeScript diretamente com o Node.js e as folhas usam a fonte Inter que já acompanha o projeto.

Coloque os arquivos autorizados em `references/channels/<channel-id>/videos/`. Os comandos também percorrem subpastas de `videos/`. Use IDs de canal com letras minúsculas, números e hífens. Os formatos aceitos são MP4, MOV, M4V, MKV, WebM, AVI, MPEG e MPG. Use nomes adequados a um catálogo versionado, pois o caminho e o nome inicial do título são registrados.

```sh
pnpm reference:scan
pnpm reference:prepare
pnpm reference:prepare --id ref-001
pnpm reference:prepare --channel fireship --interval 1.5 --scene-threshold 0.42 --audio
```

- `reference:scan` atualiza apenas o catálogo e indica se uma transcrição local está disponível. `reference:prepare` atualiza o catálogo e gera os materiais.
- Ambos aceitam `--id <id>` ou `--channel <canal>`. Sem filtro, processam toda a biblioteca. `--help` mostra a sintaxe. Em um lote, falhas por vídeo são relatadas com código de saída diferente de zero e os demais vídeos continuam sendo processados.
- A preparação amostra o primeiro frame em cada intervalo ou logo depois. `--interval` tem padrão de 2 segundos e aceita valores a partir de `0.001`. `--scene-threshold` tem padrão de `0.35` e aceita valores de 0 a 1. Valores mais baixos tendem a detectar mais mudanças visuais.
- `--audio` extrai cada faixa em um WAV PCM de 16 bits separado. A extração é opcional e pode ocupar bastante espaço em disco.

Se o arquivo tiver um nome único como `ref-001.mp4`, a varredura aproveita esse ID. Para os demais arquivos, ela atribui IDs sequenciais e reencontra entradas pelo caminho já cadastrado. Se mover um vídeo com outro nome, atualize o `localPath` da entrada existente antes da próxima varredura para manter o ID. Você pode completar o título, origem, permissões e status da análise no catálogo. A varredura preserva esses campos e mantém entradas cuja mídia está ausente.

### Transcrições locais

Em `transcripts/`, use o ID ou o nome-base do vídeo, com extensão `.txt`, `.srt` ou `.vtt`, para fornecer uma transcrição própria. Um sufixo de idioma antes da extensão é opcional, como `ref-001.pt-BR.srt`. Se usar o nome-base de um vídeo em uma subpasta, espelhe a subpasta em `transcripts/`. A preparação associa esses caminhos sem copiar o conteúdo. A [transcrição automática local](../docs/reference-transcription.md) também associa JSON, SRT e TXT. Quando nenhum arquivo correspondente existe, `transcriptStatus` fica como `pending`.

Use `pnpm reference:transcribe --id ref-001` para transcrever no Whisper.cpp e `pnpm reference:timeline --id ref-001` para cruzar a fala transcrita com a timeline visual e as medições da mixagem. O [guia de transcrição](../docs/reference-transcription.md) descreve a instalação, seleção de idioma e modelo, cache, base de tempo e revisão humana.

### Arquivos gerados e cache

Cada preparação informa o caminho de `channels/<channel-id>/frames/<id>/<chave>/timeline.json`. A mesma mídia, versão do FFmpeg e configuração reutilizam aquele diretório quando a identificação, os caminhos da timeline e os arquivos esperados conferem. O comando refaz a preparação quando um arquivo esperado está ausente ou vazio. A chave considera o caminho, tamanho e data de modificação do vídeo. Alterar a mídia ou as opções cria outro diretório. As associações de transcrições são atualizadas também no reaproveitamento. Para recuperar espaço, você pode remover diretórios de preparações antigas dentro de `frames/<id>/`.

| Arquivo              | Conteúdo                                                                                                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stills/frame-*.jpg` | Amostras periódicas e os quadros que antecedem, coincidem com e sucedem os candidatos detectados, quando disponíveis. Um quadro usado em mais de um ponto é salvo uma vez.   |
| `sheets/sheet-*.jpg` | Folhas de até 16 quadros em ordem cronológica, com timestamps no formato `HH:MM:SS.mmm`.                                                                                     |
| `timeline.json`      | Timestamps em segundos a partir do primeiro quadro da faixa de vídeo, índices dos quadros decodificados, pontuações das possíveis mudanças visuais e caminhos dos materiais. |
| `audio/track-*.wav`  | Uma faixa por arquivo, quando solicitado e disponível.                                                                                                                       |

Na timeline, `possibleSceneChanges` reúne candidatos automáticos com a pontuação do FFmpeg. `beforeFrame`, `candidateFrame` e `afterFrame` apontam para `frames[].index`. Só registre um corte como confirmado com evidência de revisão. Mudanças detectadas também podem refletir movimento, flashes ou outras variações de imagem. Os caminhos dos JPGs e WAVs são relativos à pasta da timeline. Os caminhos da fonte e de transcrições são relativos à raiz do projeto.

### Inspeção no Codex

Abra as folhas de contato para localizar trechos e consulte os JPGs individuais e a timeline para verificar detalhes. A inspeção dos JPGs pelo Codex foi validada no ambiente Windows. Quando a sessão não oferece visualização de imagens locais, encaminhe a inspeção a uma pessoa ou a uma ferramenta visual disponível. Registre a cobertura em `analysis/` com a skill `reference-analysis`. Quadros isolados sustentam observações sobre composição e ação visível. Movimento, timing, som e fala exigem evidências correspondentes.

## Campos do catálogo

Os identificadores em `channels` correspondem aos nomes das pastas. Cada entrada de `videos` segue este contrato.

| Campo              | Formato e uso                                                                                                                                                                                                   |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`               | Identificador estável e único no catálogo.                                                                                                                                                                      |
| `channelId`        | Identificador presente em `channels`.                                                                                                                                                                           |
| `title`            | Título original conforme a fonte. Uma entrada automática começa com o nome do arquivo sem a extensão.                                                                                                           |
| `originalUrl`      | URL pública original, sem credenciais ou parâmetros privados. Use `null` se não houver URL pública verificável.                                                                                                 |
| `durationSeconds`  | Duração em segundos, ou `null` enquanto desconhecida.                                                                                                                                                           |
| `localPath`        | Caminho com barras `/` relativo à raiz do repositório, ou `null` se a mídia estiver ausente ou a localização não puder ser publicada. O arquivo pode estar ignorado pelo Git.                                   |
| `source`           | Objeto com `origin` e `notes` para registrar procedência e como a referência foi disponibilizada.                                                                                                               |
| `permissions`      | Objeto com `status` (`unknown`, `granted` ou `restricted`), `scope` e `evidence`. Descreva o uso permitido e a base verificável da permissão, como licença ou autorização. Use `null` onde a informação faltar. |
| `analysisStatus`   | `pending`, `partial` ou `complete`. O último indica que o escopo declarado da análise foi coberto.                                                                                                              |
| `timeReferences`   | Lista de objetos com `startSeconds`, `endSeconds`, `evidenceType` e `note`. Use o mesmo valor de início e fim para um ponto verificado. Lista vazia enquanto não houver marcação.                               |
| `analysisPath`     | Caminho relativo à raiz até a análise original em `analysis/`, ou `null` até que exista.                                                                                                                        |
| `media`            | Contêiner, faixa de vídeo selecionada, resolução, codec, FPS informado pelo FFprobe e metadados de todas as faixas de áudio. O FPS médio tem prioridade sobre a taxa nominal, quando disponível.                |
| `transcriptStatus` | `available` quando há correspondência local ou `pending` enquanto falta transcrição. Os caminhos são listados na timeline local.                                                                                |

Em `evidenceType`, use `frame`, `transcript`, `metadata`, `human-note`, `audio` ou `video`, conforme o material efetivamente examinado.

As análises preservam as seções da revisão visual original. Os complementos de fala e mixagem registram os trechos cotejados depois. O estado `available` indica presença de transcrição local, e a cobertura editorial continua registrada em `analysisStatus`.

## Registro de técnicas

Preencha o [documento da técnica](techniques/) com o identificador do catálogo, intervalo e evidência da análise original. Declare a cobertura do material consultado, separe observações de hipóteses e descreva uma aplicação original ao projeto. Um quadro isolado permite descrever a composição daquele momento. Julgamentos sobre ritmo, som ou movimento exigem evidência correspondente. Informe quais trechos foram efetivamente revisados.
