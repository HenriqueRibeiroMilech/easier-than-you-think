# Transcrição e timeline audiovisual local

Os comandos usam Node.js 26, pnpm, FFmpeg e FFprobe. A transcrição também requer o executável do Whisper.cpp e um modelo multilíngue GGML. A instalação baixa ferramentas e pesos. O processamento roda offline e mantém as mídias no computador.

## Instalação

### Windows

Para Windows x64, extraia o pacote oficial `whisper-bin-x64.zip` da versão 1.9.2 em `.local-media/whisper/` e conserve as DLLs ao lado do executável. Essa combinação dispensa compilador. Confirme o SHA-256 do ZIP com `Get-FileHash` e compare com o valor publicado. No Windows ARM64, procure um pacote ARM64 oficial ou siga o procedimento de compilação oficial. [Pacotes oficiais da versão 1.9.2](https://github.com/ggml-org/whisper.cpp/releases/expanded_assets/v1.9.2) · [Compilação oficial](https://github.com/ggml-org/whisper.cpp#quick-start)

No PowerShell, aponte para a pasta que foi extraída. O caminho a seguir é um exemplo.

```powershell
$env:WHISPER_CPP = (Resolve-Path './.local-media/whisper/cpu-1.9.2/Release/whisper-cli.exe').Path
& $env:WHISPER_CPP --version
```

Para a RTX 2060 deste projeto, o pacote `whisper-cublas-11.8.0-bin-x64.zip` funcionou com o redistribuível cuBLAS 11.11.3.6 para Windows x64. Extraia os dois arquivos ZIP em `.local-media/whisper/`. Aponte `WHISPER_CPP` para o binário do pacote CUDA e inclua a pasta `bin` do cuBLAS no `PATH` da sessão. Confirme que `--version` mostra o carregamento do backend CUDA. O modo padrão permite a aceleração. Se o processo falhar, o comando tenta outra vez com `--no-gpu`. Prefira `--cpu` ou o pacote sem CUDA quando precisar diagnosticar inicialização. [Suporte oficial a NVIDIA](https://github.com/ggml-org/whisper.cpp#nvidia-gpu-support) · [Manifesto de redistribuição CUDA 11.8](https://developer.download.nvidia.com/compute/cuda/redist/redistrib_11.8.0.json)

```powershell
$toolsDir = (Resolve-Path '.local-media/whisper').Path
$cublasDir = Join-Path $toolsDir 'nvidia-redist/libcublas-windows-x86_64-11.11.3.6-archive/bin'
$env:Path = "$cublasDir;$env:Path"
$env:WHISPER_CPP = Join-Path $toolsDir 'cuda-1.9.2/Release/whisper-cli.exe'
& $env:WHISPER_CPP --version
```

### macOS

Use `brew install whisper.cpp` e confirme `whisper-cli --version`. A compilação padrão do Whisper.cpp em Apple Silicon suporta Metal. Se a fórmula não estiver disponível para sua máquina, compile com CMake pelo procedimento oficial e aponte `WHISPER_CPP` para o binário obtido. [Fórmula do Homebrew](https://formulae.brew.sh/formula/whisper.cpp) · [Plataformas e aceleração](https://github.com/ggml-org/whisper.cpp)

### Modelo e precisão

Obtenha `ggml-small.bin` na distribuição oficial de pesos e armazene-o em `.local-media/whisper/`. O modelo ocupa cerca de 488 MB e é o ponto de partida multilíngue. A página do arquivo e seu ponteiro LFS publicam tamanho e SHA-256. Use `--model <caminho>` ou `WHISPER_MODEL` para selecionar outro modelo. Quando nomes, gírias ou frases decisivas saem incorretos, compare com a faixa de áudio e experimente um modelo multilíngue maior, como `medium`. Preserve as saídas completas somente no armazenamento local. [Peso small](https://huggingface.co/ggerganov/whisper.cpp/blob/main/ggml-small.bin) · [SHA-256 publicado](https://huggingface.co/ggerganov/whisper.cpp/raw/main/ggml-small.bin) · [Modelos e formatos](https://github.com/ggml-org/whisper.cpp/blob/master/models/README.md)

No `ref-001`, `large-v3-turbo-q5_0` recuperou frases omitidas pelo `small` e ainda trocou termos técnicos. O modelo maior ocupou cerca de 574 MB. Use as saídas para localizar e comparar trechos antes da revisão humana. [Peso large-v3-turbo-q5_0](https://huggingface.co/ggerganov/whisper.cpp/blob/main/ggml-large-v3-turbo-q5_0.bin) · [Comparação do piloto](../references/channels/bem-facil-na-real/analysis/ref-001.md#complemento-de-fala-e-mixagem)

## Uso

```sh
pnpm reference:transcribe --id ref-001
pnpm reference:transcribe --channel bem-facil-na-real --language pt
pnpm reference:transcribe --id ref-009 --language en --threads 8
pnpm reference:transcribe --id ref-001 --model /caminho/ggml-medium.bin --language pt --cpu
pnpm reference:timeline --id ref-001
```

Sem filtro, `reference:transcribe` ou `reference:timeline` percorre a biblioteca. Para revisão editorial, prefira lotes de dois ou três IDs. O idioma padrão é `auto`. `--language` aceita `pt`, `en`, `es`, `pt-BR` e `en-US`. Use o idioma manual se o início tiver música, pouca fala ou outro idioma. Por padrão, os dois comandos usam a faixa de áudio marcada como padrão ou a primeira faixa disponível. Use `--audio-track <índice>` nos dois comandos quando precisar selecionar outra. O índice é o da faixa informado pelo FFprobe e registrado em `media.audioTracks[].index`.

O FFmpeg entrega ao Whisper um WAV temporário mono de 16 kHz em PCM de 16 bits. O Whisper gera JSON com segmentos, SRT e TXT em `transcripts/<id>/<chave>/`. A chave considera mídia, faixa, idioma, modelo e versões das ferramentas. A configuração mais recente que terminou com sucesso fica em `transcripts/<id>/current.json`. Uma configuração disponível é reutilizada. Remova somente a pasta de saída daquela chave, com os comandos encerrados, se precisar forçar nova inferência com as mesmas opções. O WAV temporário é removido ao terminar. [Opções oficiais do Whisper CLI](https://github.com/ggml-org/whisper.cpp/tree/master/examples/cli)

O comando informa falhas por ID, grava a última falha de transcrição desse ID em `.local-media/reference-transcribe-errors/`, prossegue com os itens seguintes e devolve um código de saída diferente de zero se houver falhas. Repita o mesmo comando para retomar. As saídas anteriores bem-sucedidas continuam disponíveis. Se o processo foi interrompido à força, confira se ele encerrou antes de remover o diretório vazio `.local-media/reference-lock`. A varredura e a preparação encontram os arquivos ativos e atualizam o catálogo. Legendas fornecidas manualmente continuam associadas na timeline visual. A timeline sincronizada interpreta os segmentos do JSON gerado pelo Whisper.

## Leitura da timeline

`reference:timeline` reaproveita a preparação visual para as mesmas opções de intervalo e limiar de cena. Ao lado de `timeline.json`, grava `audiovisual.json`. Os quadros e folhas usam caminhos relativos à pasta do arquivo. A fonte e os arquivos da transcrição usam caminhos relativos ao repositório. A transcrição está presente quando existe uma saída ativa da mesma fonte e faixa.

| Campo                         | Como ler                                                                                                                                                                                                      |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `visual.frames`               | Quadros amostrados e seus tempos relativos ao início do vídeo.                                                                                                                                                |
| `visual.possibleSceneChanges` | Candidatos registrados por diferença visual, com score e índices dos quadros vizinhos.                                                                                                                        |
| `speech.segments`             | Texto e tempos estimados pelo Whisper. Cada segmento aponta para índices de quadros, candidatos e anotações entre seu início e fim, com 1 s adicional em cada direção. Essa janela serve à busca de contexto. |
| `acoustics.levels`            | RMS e pico, em dBFS, da faixa decodificada a 16 kHz. Cada janela tem 0,5 s, salvo o último bloco. Um valor `null` indica nível sem valor finito.                                                              |
| `acoustics.lowLevelIntervals` | Trechos em que o sinal na faixa ficou abaixo de −45 dBFS por pelo menos 0,20 s.                                                                                                                               |
| `acoustics.abruptChanges`     | Limites entre janelas com variação de RMS de ao menos 12 dB, com piso de comparação de −80 dBFS. São pontos para escuta.                                                                                      |
| `humanReview`                 | Observações manuais e índices explícitos de mudanças visuais revisadas.                                                                                                                                       |

O áudio e sua medição são posicionados pelo tempo inicial da faixa de vídeo informado pelo FFprobe. Quando esse dado falta, o comando assume zero e registra a suposição. Pode haver diferença entre o início declarado da faixa e o primeiro quadro decodificado. A timeline limita o fim dos segmentos ao último ponto disponível entre a duração do vídeo e o áudio medido. Se a estimativa inteira ficar além desse ponto, o segmento deixa de aparecer na timeline. O JSON, o SRT e o TXT gerados pelo Whisper preservam as saídas originais. As marcações podem juntar frases, deslocar limites, omitir fala ou gerar palavras durante música e silêncio. Para conferir timing fino, escute o trecho junto dos quadros adjacentes.

## Revisão humana

Abra o vídeo local e compare a abertura, as passagens com gírias e ao menos dois pontos posteriores com os segmentos e quadros. Marque início e fim aproximados e escreva o que foi percebido. Quando o texto parecer irônico, separe a interpretação da escolha de palavras da entonação ou pausa ouvida. Um intervalo de baixo nível descreve a mixagem. Mudanças de RMS não identificam música, efeitos, locutor ou emoção.

Se desejar associar as anotações ao comando, salve `review-notes.json` ao lado da timeline preparada. As anotações acompanham aquela versão da fonte e das opções de análise visual. Cada bloco tem `startSeconds`, `endSeconds`, `kind`, `reviewer`, `evidence` e `note`. Os tipos aceitos são `visual-change`, `voice`, `music`, `sound-effect`, `mix` e `comic-timing`. Um exemplo fictício de registro segue abaixo.

```json
[
  {
    "startSeconds": 12.6,
    "endSeconds": 13.2,
    "kind": "comic-timing",
    "reviewer": "Pessoa que revisou o trecho",
    "evidence": "Reprodução local com áudio, em duas velocidades",
    "note": "A segunda palavra recebe ênfase antes do novo plano."
  }
]
```

Ao concluir a revisão, registre no Markdown versionado os tempos e achados originais, sem copiar a transcrição. Identifique observações visuais, medições acústicas, conteúdo transcrito, interpretações, hipóteses de entonação e trechos que ainda exigem escuta. A qualidade da precisão das palavras, das pausas e da sincronia auditiva deve ser indicada separadamente da geração bem-sucedida dos arquivos.
