# Como a inteligência artificial realmente funciona?

**Abertura de 60 segundos · roteiro-base em `pt-BR` · timestamps estimados**

## Direção criativa

O chatbot decreta que a impressora está sem papel. O pato abre a bandeja e encontra uma pilha. Ele trata o papel como testemunha e transforma a própria bancada num teste. A contradição abre uma pergunta que o minuto responde em parte. Como um modelo de linguagem aprende a completar texto, por que a continuação muda com o contexto e o que isso tem a ver com uma resposta errada?

A impressora e a bancada permanecem como referências espaciais. Um trilho de tiras de papel desenhadas sai da moldura da tela e passa a representar o texto. O pato aciona cada mudança com o olhar ou com a asa. A montagem alterna o plano médio do pato, o detalhe da bandeja e uma vista superior do trilho. As palavras entram conforme a cena precisa delas. Fundo de papel quente, contorno escuro e amarelo oficial guiam o olhar. O pato mantém corpo branco, topete, bico e pés amarelos e traço 2D. [Manual visual](../../brand/guidelines.md) · [Manual audiovisual](../../brand/audiovisual-guidelines.md)

## Storyboard

Para a primeira prévia, variações das poses oficiais, máscaras simples e transformações de camada bastam. Os sete intervalos são consecutivos. O texto de locução está escrito para testar ritmo e intenção em um piloto autorizado.

### `ai-print-contradiction` · `00:00`–`00:07` · A bandeja cheia

> A IA diz que a impressora tá sem papel. E essa resma aqui veio depor?

- **Objetivo narrativo.** Tornar visível uma resposta convincente que contradiz a situação e abrir a pergunta sobre de onde veio o diagnóstico.
- **Composição visual.** Plano médio do pato ao lado de uma impressora e de uma tela fictícia. Em `00:03`, a bandeja aberta entra no quadro de detalhe com o papel bem iluminado. A tela fica fora do detalhe para isolar a surpresa.
- **Expressão e pose do pato.** `9. Desconfiado` em três quartos, passando a `2. Debochado` depois da revelação. Uma asa repousa junto à bandeja.
- **Movimentos do personagem.** Pupilas da tela para a bandeja, puxão curto de asa, pausa de um olhar para a câmera e fala final. A asa fica à frente da borda da bandeja no contato.
- **Movimentos de câmera.** Corte do plano médio para o detalhe da bandeja. Volta para um close curto que deixa o papel visível no canto.
- **Textos na tela.** `Está sem papel.` e selo discreto `Simulação`, em Inter, na tela fictícia. A frase some durante o payoff.
- **Efeitos sonoros.** Som seco da bandeja alinhado ao batente. Preserve uma pausa breve antes de «veio depor?». Ambiência baixa de bancada.
- **Transição.** Corte no olhar do pato de volta ao monitor. A moldura mantém a posição no início da cena seguinte.
- **Técnica audiovisual.** Contraste de acabamento, revelação em dois tempos e pergunta concreta na abertura. [Contraste](../../references/techniques/humor.md#humor-material-and-scale-contrast) · [Revelação tardia](../../references/techniques/humor.md#humor-delayed-second-reveal) · [Gancho](../../references/techniques/retention.md#retention-visual-question)
- **Assets necessários.** Pose e expressões oficiais, monitor e interface vetoriais, fundo simples, foto própria ou desenho da impressora com estados fechado e aberto, papel em camada separada e som de bandeja gravado ou licenciado.
- **Tecnologia recomendada.** SVG para pato e tela, React para compor o recorte e a máscara, Remotion para os três enquadramentos. Use FFmpeg para preparar foto ou som local se precisarem de conversão.
- **Geração externa.** Dispensável. Se a impressora física estiver indisponível, desenhe bandeja e papel em duas peças, com contraste e sobreposição claros.
- **Complexidade estimada.** Média pelo contato entre asa e bandeja. O piloto pode substituir o puxão contínuo por um corte no início do gesto.

### `ai-token-definition` · `00:07`–`00:15` · O próximo pedaço

> Pra entender essa IA, olha um chatbot por dentro. Ele prevê o próximo pedaço de texto. Isso é um token.

- **Objetivo narrativo.** Delimitar a demonstração a um modelo de linguagem e dar uma definição concreta de token.
- **Composição visual.** A tela continua na bancada. Uma tira com «A impressora está sem…» desliza da moldura para o trilho. Um contorno curto indica onde entrará o próximo pedaço.
- **Expressão e pose do pato.** Pose `2. Explicando um assunto`, sobrancelha relaxada e atenção na ponta do trilho.
- **Movimentos do personagem.** Inclina a cabeça ao ver a tira, acompanha seu deslocamento com as pupilas e aponta para o espaço livre ao dizer «token».
- **Movimentos de câmera.** Aproximação curta do plano da bancada para o trilho. O pato permanece parcialmente no quadro.
- **Textos na tela.** `A impressora está sem…` e, no momento da definição, `Token = pedaço de texto`. O exemplo do trilho é esquemático.
- **Efeitos sonoros.** Roçar discreto de papel durante o deslocamento. Deixe a palavra «token» clara, com o som já encerrado.
- **Transição.** O trilho ocupa a mesma posição no corte para a vista superior do treino.
- **Técnica audiovisual.** Da situação ao modelo e reenquadramento pelo objeto. [Evidência e modelo](../../references/techniques/storytelling.md#story-evidence-to-model) · [Reenquadramento](../../references/techniques/editing.md#edit-motivated-reframe)
- **Assets necessários.** Moldura da cena anterior, trilho SVG, tira, destaque, fonte Inter e pose oficial de apontar.
- **Tecnologia recomendada.** React para reutilizar a tira, SVG para o contorno e Remotion para deslocamento e recorte.
- **Geração externa.** Dispensável. A bancada e a tira são programáticas.
- **Complexidade estimada.** Baixa. O trabalho principal é encaixar texto, gesto e área de legenda.

### `ai-training-adjustment` · `00:15`–`00:25` · O treino altera os pesos

> No treino, o modelo tenta completar textos. Compara a previsão com a continuação do exemplo, ajusta os pesos e repete.

- **Objetivo narrativo.** Mostrar a diferença entre fazer uma previsão durante o treino e ajustar o modelo usando os exemplos. «Pesos» designa os valores internos ajustáveis do modelo.
- **Composição visual.** Vista superior do trilho. Primeiro aparece a tira da previsão, «tinta». A tira com a continuação do exemplo, «papel», chega por baixo no momento da comparação. Um pequeno conjunto de pontos conectados muda de intensidade no quadro de pesos. Duas novas tiras passam parcialmente pelo fundo para sugerir repetição.
- **Expressão e pose do pato.** Na borda, a asa entra ao longo da régua. No retorno ao plano médio, `14. Pensativo`, com uma asa junto ao bico.
- **Movimentos do personagem.** Coloca as tiras lado a lado, acompanha o ajuste com o olhar e solta a asa ao dizer «repete». O desenho dos pesos muda por conta própria.
- **Movimentos de câmera.** Vista superior estável enquanto os dois textos são lidos. Abre um pouco no último segundo para preparar a entrada do pato e do monitor.
- **Textos na tela.** `TREINO`, `Previsão: tinta`, `No exemplo: papel` e `Ajuste dos pesos`, em momentos sucessivos. `Exemplo ilustrativo` identifica a demonstração.
- **Efeitos sonoros.** Uma batida seca de papel na comparação. Ambiência contínua. Os ajustes e as repetições podem permanecer sem efeito.
- **Transição.** Corte na retirada da tira de treino. O trilho volta com a mesma frase curta em modo `RESPOSTA`.
- **Técnica audiovisual.** Revelação em camadas e comparação alinhada. [Camadas](../../references/techniques/editing.md#edit-layered-reveal) · [Comparação](../../references/techniques/storytelling.md#story-aligned-comparison)
- **Assets necessários.** Trilho, tiras de treino, selo e diagrama abstrato de pesos em SVG. Asa em ângulo compatível com a vista superior.
- **Tecnologia recomendada.** React para os estados das tiras, SVG para o diagrama e Remotion para revelar e comparar.
- **Geração externa.** Dispensável. Tiras e conexões são ilustrações próprias.
- **Complexidade estimada.** Média pela hierarquia entre três eventos. Reduza o ajuste a uma mudança de intensidade nos pontos se a leitura ficar apertada.

### `ai-context-shift` · `00:25`–`00:37` · Uma pista muda as chances

> Na hora de responder, o contexto muda as chances. Se eu disser que o Wi-Fi caiu, a continuação mais provável pode mudar.

- **Objetivo narrativo.** Entregar um teste compreensível. O texto de entrada permanece quase igual e acrescentar uma pista muda a ordem das opções ilustradas.
- **Composição visual.** O trilho ocupa o centro de um plano médio. `papel` e `conexão` ficam em duas linhas com barras qualitativas na mesma escala. O pato encaixa `O Wi-Fi caiu.` antes da frase. Só então a barra de `conexão` passa à frente. São duas opções entre muitas.
- **Expressão e pose do pato.** `7. Confuso` no primeiro estado, depois concentrado. Asa aberta sobre a tira recém-chegada.
- **Movimentos do personagem.** Puxa a tira lateral, encosta a ponta na linha, olha para a barra que muda e baixa a asa. A grafia fica visível durante todo o gesto.
- **Movimentos de câmera.** Quadro mantido entre os dois estados. Pequena aproximação depois que a inversão termina, com a mesma escala para as barras.
- **Textos na tela.** `RESPOSTA`, `A impressora está sem…`, `O Wi-Fi caiu.`, `papel`, `conexão` e `Chances ilustrativas`. As chances aparecem por comprimento e rótulo, sem percentuais inventados.
- **Efeitos sonoros.** Roçar curto da tira antes da mudança. Mantenha as barras silenciosas e deixe a ambiência preencher a leitura.
- **Transição.** O campo da frase fica e as barras saem de cena. A tira `conexão` já está na direção da abertura do trilho para o próximo plano.
- **Técnica audiovisual.** Comparação alinhada e resposta intermediária materializada. [Comparação](../../references/techniques/storytelling.md#story-aligned-comparison) · [Resposta intermediária](../../references/techniques/retention.md#retention-intermediate-answer)
- **Assets necessários.** Trilho, tira de contexto, barras SVG, textos por idioma, pose de apontar e versão local do efeito de papel.
- **Tecnologia recomendada.** React para manter posições e estados do exemplo, SVG para as barras e Remotion para a troca.
- **Geração externa.** Dispensável. Os dados visuais são ilustrativos, definidos localmente para o storyboard.
- **Complexidade estimada.** Média. A calibração principal é dar tempo para ler a pista antes de mover as barras.

### `ai-generation-loop` · `00:37`–`00:46` · O texto volta para o trilho

> O sistema escolhe um token, acrescenta ao texto e usa o que acabou de escrever pra prever o próximo.

- **Objetivo narrativo.** Mostrar que a previsão se repete com o texto recém-gerado como parte do contexto.
- **Composição visual.** Detalhe do trilho. A continuação ilustrada começa com `conexão`. O destaque no contexto cresce quando o pedaço entra. O mesmo encaixe reaparece para as próximas partes de `com a rede`. Depois, a frase completa fica estável por um instante.
- **Expressão e pose do pato.** Concentrado, em pose de apontar para o trilho sem encobrir o texto.
- **Movimentos do personagem.** A asa aponta apenas na primeira entrada. Depois, as pupilas seguem os pedaços e o corpo volta ao repouso.
- **Movimentos de câmera.** Deslocamento discreto acompanhando o fim da frase, com as últimas palavras anteriores ainda em quadro. No vertical, o trilho quebra em duas linhas em vez de se afastar.
- **Textos na tela.** `A impressora está sem conexão com a rede.` em construção e selo `Exemplo ilustrativo`. O destaque recai sobre o trecho que acabou de entrar.
- **Efeitos sonoros.** Um clique leve na primeira entrada e outro, se ajudar, na primeira repetição. Deixe a voz guiar o resto.
- **Transição.** Corte por correspondência da moldura do texto para o monitor da primeira cena. A interface volta ao diagnóstico original.
- **Técnica audiovisual.** Revelação dentro de composição estável. [Revelação em camadas](../../references/techniques/editing.md#edit-layered-reveal)
- **Assets necessários.** Tiras, máscara do contexto, componentes reaproveitados das cenas anteriores e clique local.
- **Tecnologia recomendada.** React para a linha de texto, SVG para trilho e máscara, Remotion para deslocar e atualizar o destaque.
- **Geração externa.** Dispensável. A sequência é composta com texto e formas locais.
- **Complexidade estimada.** Baixa após montar o trilho. Ajuste quebras e ritmo para cada idioma.

### `ai-paper-payoff` · `00:46`–`00:54` · O diagnóstico saiu

> Sem papel? A frase encaixa. A pilha discorda. Caso arquivado.

- **Objetivo narrativo.** Responder ao gancho mostrando a diferença entre uma continuação plausível e um fato observado.
- **Composição visual.** A moldura do monitor mantém `Está sem papel.` num canto. O papel já visto domina o outro lado. Quando chega a piada, o pato empurra a resposta para fora do quadro como uma ficha, deixando a bandeja e seu rosto.
- **Expressão e pose do pato.** Pálpebras baixas, uma sobrancelha levantada e postura quase imóvel. Uma asa repousa sobre a borda da bandeja.
- **Movimentos do personagem.** Olha para a pilha em «a pilha discorda», volta o olhar para a câmera e empurra a ficha em «caso arquivado». A pilha continua legível durante a fala.
- **Movimentos de câmera.** Plano médio curto. Se a bandeja e a sobrancelha não lerem juntas, corte para a bandeja antes da última frase e volte ao rosto no fim.
- **Textos na tela.** `Está sem papel.` com `Simulação`. `Plausível ≠ verificado` entra apenas depois da piada, com leitura curta.
- **Efeitos sonoros.** Som de papel no gesto e ambiência baixa. Teste se o gesto e a fala funcionam melhor deixando o papel em silêncio.
- **Transição.** Ao sair do quadro, a ficha deixa o foco na moldura da tela. O pato se vira para ela na próxima cena.
- **Técnica audiovisual.** Retomada do diagnóstico inicial com uma resposta material. A cartela final explicita a diferença entre plausibilidade e verificação depois da piada. [Retomada de uma objeção](../../references/techniques/storytelling.md#story-answer-returning-objection) · [Anotação](../../references/techniques/humor.md#humor-annotation-reframes-meaning)
- **Assets necessários.** Reaproveitar impressora e foto ou desenho do papel, monitor, ficha e sobrancelha da abertura.
- **Tecnologia recomendada.** React para retomar as camadas, SVG para ficha e anotação e Remotion para movimento e timing.
- **Geração externa.** Dispensável. O retorno recompõe os materiais da primeira cena.
- **Complexidade estimada.** Baixa. Preserve o espaço para a frase e uma mudança de olhar.

### `ai-model-bridge` · `00:54`–`01:00` · A pergunta seguinte

> Como esses ajustes ajudam a responder a perguntas novas? Vamos abrir essa caixa.

- **Objetivo narrativo.** Fechar a explicação básica e abrir a pergunta que o bloco seguinte deve responder com um exemplo de generalização.
- **Composição visual.** Volta ao plano médio. O pato alcança a borda da moldura. Atrás dela aparece só o início do diagrama de pontos da cena de treino. A passagem é claramente da interface para uma representação do modelo.
- **Expressão e pose do pato.** Curiosidade, leve inclinação para a tela e asa aberta no gesto de convidar o espectador.
- **Movimentos do personagem.** Segue a borda com as pupilas e desloca a asa uma vez, sem abrir a impressora de novo.
- **Movimentos de câmera.** Aproximação suave da moldura. Escala para que o primeiro plano do bloco seguinte possa continuar o movimento sem salto.
- **Textos na tela.** `Por dentro do modelo`, em Inter, junto ao início do diagrama. A pergunta fica na voz e nas legendas.
- **Efeitos sonoros.** Mesmo roçar curto do trilho quando a moldura se move. Final sobre a ambiência para permitir a emenda.
- **Transição.** O diagrama em movimento continua a partir de `01:00`. O primeiro plano do bloco seguinte deve entregar um exemplo concreto de como padrões aprendidos ajudam numa pergunta nova.
- **Técnica audiovisual.** Reenquadramento motivado e pergunta ancorada no que já foi demonstrado. [Reenquadramento](../../references/techniques/editing.md#edit-motivated-reframe) · [Gancho](../../references/techniques/retention.md#retention-visual-question)
- **Assets necessários.** Moldura e diagrama reaproveitados, expressão pensativa ou pose oficial de explicação e título localizado.
- **Tecnologia recomendada.** SVG em camadas, Remotion para a aproximação e React para reaproveitar o diagrama.
- **Geração externa.** Dispensável. A abertura da moldura se resolve com uma máscara vetorial.
- **Complexidade estimada.** Baixa. Se o bloco seguinte mudar de escala, revisar a emenda com os dois quadros vizinhos.

## Avaliação do gancho e estratégia de retenção

**Avaliação editorial.** A primeira frase cria uma expectativa fácil de ler sem conhecer IA. A pilha na bandeja contradiz a tela antes da piada. A frase «veio depor?» reforça o contraste e cai depois da descoberta. O risco é parecer um vídeo de conserto de impressora. A definição de token no segundo plano resolve a mudança de assunto até `00:15`.

| Marco estimado  | Entrega                                                                                                                     | Ajuste se a prévia perder clareza                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `00:03`–`00:07` | Primeira recompensa. O papel está visível antes da fala sarcástica.                                                         | Amplie o papel e libere a área de leitura antes de encurtar a pausa.                                        |
| `00:07`–`00:25` | O espectador vê o espaço que falta, o que o modelo tentou e o que o exemplo mostrava.                                       | Enxugue etiquetas. Preserve os dois estados essenciais da comparação e a distinção entre treino e resposta. |
| `00:25`–`00:46` | Uma única pista muda as chances. O texto escolhido volta como parte do contexto da previsão seguinte.                       | Separe a chegada da pista, a troca de ordem e o encaixe do texto em marcas diferentes.                      |
| `00:46`–`01:00` | A bandeja fecha a pergunta inicial. A abertura seguinte promete mostrar o que o treino permite fazer com uma pergunta nova. | Se a piada competir com o fechamento, dê prioridade à comparação entre frase e bandeja.                     |

As hipóteses sobre curiosidade e permanência devem ser revistas em prévia e, se houver publicação, com dados de audiência. Use as técnicas de orientação e entrega intermediária de acordo com o tema. [Retenção](../../references/techniques/retention.md)

Na prévia de `00:46`–`00:54`, compare a fala contínua com uma breve pausa depois de «a frase encaixa», mantendo o mesmo enquadramento. Confira se a pessoa consegue dizer o que verificou a resposta antes de avaliar a graça do gesto. Teste o som da ficha em uma comparação separada. [Revelação tardia](../../references/techniques/humor.md#humor-delayed-second-reveal) · [Escuta comparativa](../../references/techniques/sound-design.md#verificação-do-piloto)

## Conceito de thumbnail

**SEM PAPEL?** em Bangers, preto sobre amarelo, no alto. À direita, uma pilha branca ocupa boa parte da bandeja aberta da impressora. À esquerda, o pato em close olha de lado para o papel com uma sobrancelha levantada. Use fundo escuro e simplifique botões e detalhes do equipamento. Preserve a área inferior direita para as sobreposições da plataforma. Teste se o rosto, a pilha e a pergunta são legíveis em tamanho reduzido. O título do vídeo situa IA e a imagem promete a contradição que já aparece na abertura. [Prancha oficial de thumbnails](../../brand/references/thumbnail-style.png)

## Possibilidades de localização

| Versão  | Texto da thumbnail | Adaptação proposta                                                                                                                                                                                                                                                                                                       |
| ------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pt-BR` | `SEM PAPEL?`       | Usar «E essa resma aqui veio depor?» com a pausa depois da abertura da bandeja. As opções são `papel` e `conexão`.                                                                                                                                                                                                       |
| `en-US` | `OUT OF PAPER?`    | Adaptar a piada para `Then what's Exhibit A?` e fazer o pato olhar para a pilha ao dizer `Exhibit A`. Usar `The printer is out of…`, `paper` e uma alternativa natural como `ink`. Para manter o contraste do teste, trocar a pista para a última página ter saído em branco e mostrar que a segunda opção ganhou força. |
| `es`    | `¿SIN PAPEL?`      | Uma opção é `¿Y este papel vino a declarar?`. Usar `A la impresora le falta…`, `papel` e `conexión`, ajustando a pista e a construção da frase ao público.                                                                                                                                                               |

Compartilhe cenário, pose, trilho e estados de composição. Localize a pista, a alternativa que ganha força, as falas, as legendas e as marcações de tempo. Em `en-US`, o trilho pode completar `The printer is out of ink again.` e o monitor volta à resposta original `It's out of paper.`. Confira a naturalidade das frases e mantenha o contraste entre texto plausível e fato observado. As tiras representam pedaços de texto de forma didática. A segmentação exata varia conforme o tokenizador e o idioma. [OpenAI, unidades de texto](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens)

## Estimativa qualitativa de custos

| Frente                         | Estimativa            | Reaproveitamento e escolha                                                                                                                                                                 |
| ------------------------------ | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Cenário e adereços             | Baixo                 | Uma bancada, um monitor e uma impressora para toda a abertura. A disponibilidade de uma impressora para captação será conferida no piloto. O desenho em camadas é a alternativa de escopo. |
| Pato e composição              | Médio no primeiro uso | Pose em três quartos, gesto de asa, troca de expressão e contato com a bandeja. Reutilizar o mesmo pato na bancada e simplificar o puxão se necessário.                                    |
| Gráficos e textos              | Baixo a médio         | Um trilho e duas barras paramétricas, com variantes de texto por idioma. Uma única saída gráfica serve treino, resposta e repetição com estados diferentes.                                |
| Som e voz temporária do piloto | Baixo                 | Ambiência e dois efeitos curtos captados localmente ou de acervo autorizado. Usar uma leitura humana temporária quando o piloto estiver autorizado.                                        |

**Serviços externos.** Previsão de **R$ 0** em geração nesta proposta. O custo interno é principalmente tempo de composição, recorte, ajuste de poses e revisão de leitura. O teto de R$ 700 é mensal. Saldo disponível, horas e custos de produção futura ficam pendentes de apuração quando houver execução. [Política de orçamento](../budget.md)

## Validações do primeiro piloto

| Prioridade | O que precisa ser validado                                            | Evidência de aceitação                                                                                                                                                                                                                      |
| ---------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Crítica    | Gancho em `ai-print-contradiction` e escopo em `ai-token-definition`. | Uma pessoa que veja a prévia consegue explicar a contradição e dizer que o exemplo trata de um chatbot. O papel aparece antes da piada.                                                                                                     |
| Crítica    | Diferença entre treino, resposta e checagem.                          | Depois da prévia, é possível explicar que os pesos são ajustados no treino e que a previsão da resposta usa o contexto, incluindo os pedaços já gerados. O rótulo de simulação é visível e as barras não parecem dados de um modelo medido. |
| Importante | Ritmo, atuação e mixagem.                                             | Leitura temporária em `pt-BR` confirma a janela de `01:00`, com respiro nas piadas e tempo suficiente para ler a pista. Ouvir a cena com e sem o clique e conferir voz clara e emendas.                                                     |
| Importante | Marca, recorte e localização.                                         | Conferir asa e bandeja, contorno, direção do olhar, contraste e legendas em `1920 × 1080` e `1080 × 1920`. Testar textos representativos em `en-US` e `es` sem reaproveitar automaticamente o timing do português.                          |
| Importante | Reprodução isolada e continuidade.                                    | Revisar primeiro `ai-print-contradiction` em isolamento e depois junto a `ai-token-definition`. O objeto e o olhar conservam direção. Rever a emenda de `01:00` quando o próximo plano estiver definido.                                    |
| Opcional   | Variação da thumbnail e da segunda reação.                            | Comparar a leitura em tamanho reduzido e avaliar se a anotação final acrescenta clareza depois da revelação.                                                                                                                                |

**Revisão de mesa realizada.** O roteiro delimita o tipo de IA, apresenta treino e resposta em estados diferentes e recupera o gancho antes da virada de `01:00`. Os horários internos são estimativas. Leitura em voz alta, animação, licenças dos futuros sons, legibilidade renderizada e resposta do público dependem dos materiais do piloto.

## Materiais efetivamente consultados

- **Skills.** [channel-identity](../../.agents/skills/channel-identity/SKILL.md), [creative-direction](../../.agents/skills/creative-direction/SKILL.md), [editing-style](../../.agents/skills/editing-style/SKILL.md), [visual-humor](../../.agents/skills/visual-humor/SKILL.md), [audience-retention](../../.agents/skills/audience-retention/SKILL.md), [storyboard](../../.agents/skills/storyboard/SKILL.md), [cost-control](../../.agents/skills/cost-control/SKILL.md) e [quality-check](../../.agents/skills/quality-check/SKILL.md).
- **Marca.** [Manual visual](../../brand/guidelines.md), [manual audiovisual](../../brand/audiovisual-guidelines.md), [manifesto](../../brand/manifest.json), [paleta](../../brand/colors/palette.json) e [diretrizes tipográficas](../../brand/typography/guidelines.md). Foram inspecionadas as pranchas de [pose neutra](../../brand/character/character-neutral.png), [expressões](../../brand/character/character-expressions.png), [poses](../../brand/character/character-poses.png) e [thumbnails](../../brand/references/thumbnail-style.png).
- **Técnicas e observações de referência.** [Catálogo de técnicas](../../references/techniques/catalog.json), [edição](../../references/techniques/editing.md), [narrativa](../../references/techniques/storytelling.md), [humor](../../references/techniques/humor.md), [retenção](../../references/techniques/retention.md), [animação](../../references/techniques/animation.md) e [som](../../references/techniques/sound-design.md). Foram consultadas as passagens sobre desenho e objeto realista em `00:03,133`–`00:06,500`, mudança de plano em `00:18,400`–`00:20,400` e grafismos em `00:22,667`–`00:27,800` de `ref-001`, leitura guiada em `ref-002` (`05:48,100`–`06:02,967`), passagem do geral ao detalhe em `ref-008` (`00:05,900`–`00:11,700`) e revelação visual em dois tempos em `ref-009` (`03:14,067`–`03:25,333`). [Bem Fácil, na Real? · ref-001](../../references/channels/bem-facil-na-real/analysis/ref-001.md) · [Bem Fácil, na Real? · ref-002](../../references/channels/bem-facil-na-real/analysis/ref-002.md) · [The Paint Explainer · ref-008](../../references/channels/the-paint-explainer/analysis/ref-008.md) · [Casually Explained · ref-009](../../references/channels/casually-explained/analysis/ref-009.md)
- **Planejamento.** [Arquitetura](../architecture.md), [fluxo entre skills](../skills-workflow.md), [backlog de animação](../animation-backlog.md) e [orçamento](../budget.md).
- **Checagem técnica.** O minuto usa como exemplo um modelo de linguagem autorregressivo. A previsão do próximo token é um objetivo de treino comum nesse recorte. Na geração, a previsão usa o texto disponível, incluindo a continuação recém-gerada. A simulação resume o mecanismo e não reproduz pesos, probabilidades ou a saída de um modelo específico. [Brown et al., GPT-3](https://arxiv.org/abs/2005.14165) · [Gloeckle et al., seção 2](https://arxiv.org/html/2404.19737) · [Google, modelos de linguagem](https://developers.google.com/machine-learning/crash-course/llm/transformers)
