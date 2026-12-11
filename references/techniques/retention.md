# Retenção

Os quadros permitem reconhecer a abertura, a entrega de informação e os marcos de orientação. O material não inclui dados de audiência. As finalidades abaixo são hipóteses editoriais a testar em cenas próprias, com tempo de leitura e clareza da promessa como critérios de revisão. [Critérios de evidência e prioridades](editing.md#classificação-e-consulta)

Cotejar a fala permite localizar quando a promessa fica explícita. Em `ref-001`, o texto estimado sobre o tema ocupa `00:29,300`–`00:33,180` e coincide com a entrada do título. Em `ref-006`, a lista de objetivos ocupa os primeiros nove segundos e a dificuldade aparece na passagem do calendário. O interesse depende do que cada problema anuncia para o espectador e da entrega observável na prévia do projeto. [Abertura de ref-001](../channels/bem-facil-na-real/analysis/ref-001.md#fala-estimada-e-evidência-visual) · [Abertura de ref-006](../channels/bem-facil-na-real/analysis/ref-006.md#complemento-de-fala-e-mixagem)

## Técnicas

### retention-visual-question

**Pergunta concreta na abertura.** Recorrente em um canal · P1 · complexidade baixa · confiança média.

Abra com uma ocorrência, contradição ou escolha visual que a pauta explicará. Faça a primeira demonstração confirmar a promessa num marco reconhecível.

**Finalidade e uso.** Dar uma razão identificável para acompanhar a explicação. Pautas com um fato, uma decisão cotidiana ou um teste que possa representar a pergunta central.

**Referências e timestamps**

- `00:00`–`00:03,100`. Matéria em tela preparada para leitura. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `00:30,667`–`00:32`. O título em duas linhas completa a formulação escrita do assunto. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `00:05,500`–`00:12,500`. Vários comentários convergem para uma pergunta em destaque. [`ref-002`](../channels/bem-facil-na-real/analysis/ref-002.md)
- `00:02,933`–`00:27,133`. Metas, notificações e avanço dos meses fazem a situação inicial ganhar consequência. [`ref-006`](../channels/bem-facil-na-real/analysis/ref-006.md)

**Exemplo com o pato.** O pato liga dois ventiladores em lados diferentes da sala e o papel de teste se move de um jeito inesperado. A pergunta sobre circulação de ar orienta a próxima tomada, em que uma abertura muda o resultado.

**Implementação possível.** Registre a pergunta, o evento visual e o ponto de entrega no storyboard. Use EvidencePanel ou LayeredReveal apenas quando a pauta precisar. A estrutura da abertura é decisão editorial.

**Biblioteca futura.** Decisão de storyboard ou composição específica da cena.

**Geração externa.** Use demonstração, ilustração ou captação própria de acordo com a pauta.

**Limites e confiança.** A formulação falada e a hora exata de entrega por voz não são conhecidas. Patrocínios e títulos podem ocupar parte da abertura. O efeito sobre retenção é hipótese. O desenho de abertura se repete na amostra de Bem Fácil. A interpretação de curiosidade se apoia nas imagens, sem curva de audiência.

### retention-progress-checkpoint

**Marco visual de progresso.** Recorrente entre canais · P2 · complexidade baixa · confiança média.

Mostre em que parte da explicação o espectador está quando uma etapa se encerrar ou um verbete começar. Expresse o progresso pela informação já entregue.

**Finalidade e uso.** Reorientar o espectador em roteiros com partes reconhecíveis. Vídeos com verbetes ou projetos em fases, sobretudo quando demonstrações separam blocos maiores.

**Referências e timestamps**

- `06:48`. Primeiro estado do mapa de etapas. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `11:57`. Mapa com a primeira etapa concluída. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `13:06`. Mapa com duas etapas concluídas e outra em destaque. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `05:04`–`05:06`. A grade volta entre dois verbetes. [`ref-007`](../channels/the-paint-explainer/analysis/ref-007.md)
- `06:45,400`–`06:48`. O painel reaparece antes do novo verbete. [`ref-008`](../channels/the-paint-explainer/analysis/ref-008.md)

**Exemplo com o pato.** Ao explicar a coleta de água da chuva, o pato acompanha uma calha esquemática com três estações reais do processo. A estação se marca como concluída depois que mostrou seu papel.

**Implementação possível.** React recebe as etapas e o estado ativo. SVG faz o esquema e o estilo de realce oficial. Remotion monta os retornos nos marcos do roteiro. Em vídeo curto, a etapa pode aparecer como parte do próprio diagrama.

**Biblioteca futura.** `ProgressCard` (componente).

**Geração externa.** A representação é programática e específica à pauta.

**Limites e confiança.** A evidência mostra orientação visual, não um efeito de retenção medido. Recitar o mapa sem entregar conteúdo reduz o valor da retomada. Recorrência entre canais com formas diferentes de índice. Seu efeito na audiência não está disponível.

### retention-intermediate-answer

**Resposta intermediária materializada.** Recorrente em um canal · P1 · complexidade baixa · confiança média.

Entregue ao longo do percurso um resultado que responda a uma pergunta menor e continue útil quando a explicação avançar. Pode ser uma medição, uma decisão, uma simulação curta ou uma síntese visual.

**Finalidade e uso.** Tornar perceptível o que o espectador já pode compreender ou fazer antes do desfecho. Temas longos com mais de uma decisão, em que uma resposta local pode ser recuperada e aplicada depois.

**Referências e timestamps**

- `05:30`–`05:38,733`. A situação passa de tela de pagamento a grafismo, terminal e consequência na cena. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `05:48,100`–`06:02,967`. Tabela transforma categorias em contagem e depois em percentuais legíveis. [`ref-002`](../channels/bem-facil-na-real/analysis/ref-002.md)
- `14:36,533`–`14:42,433`. Escolha apresentada no menu e sequência de ações em diagrama. [`ref-006`](../channels/bem-facil-na-real/analysis/ref-006.md)

**Exemplo com o pato.** Em uma pauta sobre composteira, o pato responde primeiro como distinguir um material seco de um úmido usando objetos autorizados. Depois usa essa distinção para justificar o ajuste da mistura.

**Implementação possível.** O storyboard marca a pergunta menor, a prova visual e o ponto em que será retomada. Componentes existentes podem apresentar o resultado, conforme o tema. Evite criar um template de episódio para esta decisão.

**Biblioteca futura.** Decisão de storyboard ou composição específica da cena.

**Geração externa.** A resposta precisa se apoiar em observação, dados autorizados ou diagrama próprio.

**Limites e confiança.** Os recortes mostram entregas visuais. O encadeamento da fala e os pontos reais de abandono permanecem desconhecidos. A leitura se apoia em diferentes vídeos do canal principal, com confiança na estrutura visual e incerteza sobre a recepção.
