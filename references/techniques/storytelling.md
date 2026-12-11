# Narrativa

O percurso mais útil para o projeto liga uma pergunta a um objeto, caso ou fonte e usa um modelo para esclarecer a relação. Bem Fácil fornece estudos de caso e demonstrações. The Paint Explainer mostra passagens da referência visual para a ilustração, e OverSimplified oferece um caso de reapresentação de mapa ao longo da narrativa. [Comparação da amostra](editing.md#comparação-da-amostra)

## Técnicas

### story-evidence-to-model

**Da evidência ao modelo explicativo.** Recorrente entre canais · P1 · complexidade média · confiança alta.

Apresente um registro concreto, destaque o elemento relevante e passe para uma representação que deixe a relação mais visível. Se necessário, retorne ao registro para mostrar a consequência da leitura.

**Finalidade e uso.** Converter uma ocorrência documentada em uma explicação que o espectador possa acompanhar e conferir. Quando o mecanismo é menor, mais complexo ou menos visível do que o acontecimento observado.

**Referências e timestamps**

- `04:34`–`04:45,167`. O quadro alterna o objeto inteiro e suas peças para representar o todo e as partes. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `04:38,567`–`04:51`. Tabela de lacunas, busca ilustrada e retorno à tabela. [`ref-006`](../channels/bem-facil-na-real/analysis/ref-006.md)
- `00:08,967`–`00:24,500`. A foto antecede um desenho em perfil e um corte ilustrado. [`ref-008`](../channels/the-paint-explainer/analysis/ref-008.md)
- `09:22,028`–`09:52,025`. Documento e mapa funcionam juntos antes de o resultado ganhar a tela inteira. [`ref-015`](../channels/oversimplified/analysis/ref-015.md)

**Exemplo com o pato.** O pato mostra uma foto original de uma esquadria que deixa entrar água. Em seguida, o corte vetorial mostra o caminho da gota. Na volta à foto, ele aponta a saída que o modelo ajudou a localizar.

**Implementação possível.** React compõe evidência e modelo como estados explícitos. SVG representa cortes, percurso e rótulos. Remotion define a ordem e relaciona as entradas à ação. Use FFmpeg apenas para preparar captações ou inserts locais.

**Biblioteca futura.** `EvidencePanel` (componente).

**Geração externa.** Prefira captação e diagrama revisado. Só considere mídia gerada para uma visualização inacessível com função ilustrativa identificada. Uma geração não serve como prova do mecanismo.

**Limites e confiança.** A regra de correspondência entre as partes do modelo e o fenômeno precisa ser explicada. Indique onde a analogia deixa de valer. Há transições documentadas de dado ou objeto para representação em quatro vídeos. Em `ref-008`, o cotejo com segmentos de fala confirma a ordem do percurso apresentado. A sincronização de palavras individuais ainda depende de escuta. [Complemento de `ref-008`](../channels/the-paint-explainer/analysis/ref-008.md#complemento-de-fala-e-mixagem)

### story-aligned-comparison

**Comparação com escala e variáveis explícitas.** Recorrente entre canais · P1 · complexidade média · confiança alta.

Dê a duas opções posições e unidades consistentes. Mude uma variável por vez, usando objetos, tabela ou ícone para preservar a correspondência entre categorias.

**Finalidade e uso.** Ajudar o espectador a perceber uma diferença e entender o que a produz. Comparações de condições, desempenho, custos, medidas ou estados de um mesmo processo.

**Referências e timestamps**

- `01:19,800`–`01:32`. Tela dividida combina figuras distintas, relógios e etiquetas na mesma comparação. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `08:22`–`08:42,433`. Dois objetos e seus painéis distinguem categorias de custo. [`ref-003`](../channels/bem-facil-na-real/analysis/ref-003.md)
- `00:02`–`00:07,633`. Figuras ocupam alturas semelhantes com valores de ordens de grandeza diferentes. [`ref-010`](../channels/casually-explained/analysis/ref-010.md)
- `00:23,375`–`00:29,500`. Duas duplas sucessivas reaproveitam posição e seta. [`ref-014`](../channels/sam-onella-academy/analysis/ref-014.md)

**Exemplo com o pato.** O pato mede o tempo para duas canecas esfriarem. O gráfico compartilha eixo e unidade, e a cena explicita que só uma caneca recebeu tampa.

**Implementação possível.** React reutiliza o arranjo e recebe os dados e unidades do conteúdo. SVG mantém eixos e ambientes alinhados. Remotion sincroniza os estados de revelação. FFmpeg prepara as duas captações na proporção prevista.

**Biblioteca futura.** `ComparisonPanel` (componente).

**Geração externa.** A técnica usa dados da pauta, desenho e medições verificáveis.

**Limites e confiança.** Sem unidade ou base comum, a simetria visual pode sugerir equivalência indevida. Em formato vertical, o empilhamento ainda precisa manter a correspondência entre pares. A comparação paralela ou repetida é inequívoca em vários vídeos. A escolha de unidade e variável é uma decisão de produção para o projeto.

### story-revisit-state

**Retorno a um modelo com estado atualizado.** Recorrente entre canais · P2 · complexidade média · confiança alta.

Reapresente o mesmo mapa, objeto, cenário ou tabela em pontos distantes. Preserve a identidade visual do modelo e altere a variável que a história acaba de explicar.

**Finalidade e uso.** Mostrar transformação e fechar uma relação que a audiência já viu ser estabelecida. Processos em que reconhecer a base ajuda a comparar antes e depois ou a reunir arcos longos.

**Referências e timestamps**

- `04:34`–`04:45,167`. A oficina apresenta o carro e suas peças. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `12:39`. O carro reaparece como âncora visual da explicação. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `22:00`. Novo retorno ao carro durante o segmento de estúdio. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `16:56,983`–`17:16,002`. Alternância entre mapa regional e personagem no terreno. [`ref-015`](../channels/oversimplified/analysis/ref-015.md)
- `36:14,939`–`36:30,588`. O mapa volta, muda de estado e retorna a uma cena no terreno. [`ref-015`](../channels/oversimplified/analysis/ref-015.md)

**Exemplo com o pato.** O pato monta uma bancada para explicar equilíbrio térmico. No retorno, os mesmos recipientes ocupam os mesmos lugares e apenas suas temperaturas são atualizadas. Ele aponta o que mudou e por quê.

**Implementação possível.** Mantenha um identificador de modelo e estados explícitos no conteúdo da cena. React reutiliza a base visual. Remotion recebe a versão em cada sequência e SVG mantém coordenadas e escalas.

**Biblioteca futura.** `ComparisonPanel` (componente), `ModelState` (estrutura de dados).

**Geração externa.** Renderize os estados a partir do mesmo conjunto de assets locais.

**Limites e confiança.** Repetição só acrescenta valor quando o novo estado é relevante. O carro recorrente confirma retomadas visuais, enquanto a mudança de estado fica mais diretamente verificável no mapa de OverSimplified. Há recorrência documentada. A proposta combina o retorno de um objeto em Bem Fácil com atualização verificável de um mapa no segundo canal.

### story-answer-returning-objection

**Retomada de uma objeção com resposta.** Observação isolada · P2 · complexidade baixa · confiança média.

Formule no início uma dúvida concreta que o espectador poderia ter. Retome a mesma dúvida depois de apresentar a informação que permite respondê-la. Volte ao objeto, à situação ou ao quadro em que ela apareceu, caso isso ajude a lembrar a premissa.

**Finalidade e uso.** Demonstrar o que a explicação mudou e dar um ponto de fechamento. Funciona quando a nova resposta exige um passo que o espectador já viu. Para uma dúvida que bloqueia o entendimento, resolva a parte imediata e guarde o desdobramento para o retorno.

**Referências e timestamps**

- `00:53,860`–`01:05,280`. A transcrição contém objeções sobre emprego e experiência. Em `24:04,780`–`24:19,720`, o assunto retorna com um encaminhamento e a fala dá outra função a essas objeções. Os limites são estimados pelo Whisper. [Complemento de fala de `ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md#complemento-de-fala-e-mixagem)

**Exemplo com o pato.** No começo, o pato pergunta se vidro de janela entra no mesmo cesto que garrafas. No fim, volta aos dois objetos e aponta a regra de recebimento do local que acabou de explicar.

**Implementação possível.** Mantenha o mesmo identificador de objeto nas duas cenas. React e SVG reaproveitam o quadro e deixam a nova informação entrar em camada própria. Remotion liga o retorno ao texto e à locução de cada versão. FFmpeg prepara uma foto ou um som local quando necessário.

**Biblioteca futura.** Use `EvidencePanel` e `SceneCue`, já previstos. A técnica é uma relação entre partes do roteiro.

**Geração externa.** Dispensável. Use objetos do episódio ou desenhos próprios conferidos.

**Limites e confiança.** A estrutura aparece no conteúdo transcrito em dois trechos de um episódio. Gírias e limites de fala ainda requerem escuta. Uma retomada repetitiva ou tardia pode atrasar a resposta ao público. A evidência ainda não mostra frequência entre canais ou efeito sobre retenção.
