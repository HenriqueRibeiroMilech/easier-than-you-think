# Animação

Priorize movimentos que mudam a leitura do quadro. As referências sustentam pose, escala e encadeamento visual. As pranchas oficiais determinam anatomia, silhueta, expressões, bocas e âncoras do pato. [Manual da marca](../../brand/guidelines.md#requisitos-para-futuras-animações-svg) [Manifesto](../../brand/manifest.json) [Critérios de classificação](editing.md#classificação-e-consulta)

## Técnicas

### anim-pose-gaze-reaction

**Pose-chave, olhar e reação.** Recorrente entre canais · P1 · complexidade média · confiança alta.

Organize a atuação em repouso, foco do olhar, pose de ação e reação. Comece pelos estados que mudam o sentido da cena e articule cabeça, pupilas, pálpebras, sobrancelhas, bico e asas conforme as pranchas oficiais.

**Finalidade e uso.** Dar intenção ao pato com movimentos legíveis e facilitar o ajuste de timing por cena. Dúvida, descoberta, surpresa e gestos de apontar. Também serve para o retorno a repouso entre ações.

**Referências e timestamps**

- `00:19,267`–`00:20,400`. Mudança de feições e direção frontal formam um close de reação. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `00:27,833`–`00:29,600`. Braço junto à cabeça e nova entrada em primeiro plano. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `00:04,500`–`00:13,208`. Boca, inclinação e gesto mudam na aproximação. [`ref-004`](../channels/bem-facil-na-real/analysis/ref-004.md)
- `00:07,542`–`00:10,667`. A figura muda o estado do braço mantendo a silhueta no quadro. [`ref-014`](../channels/sam-onella-academy/analysis/ref-014.md)

**Exemplo com o pato.** O pato espera uma leitura no visor, move primeiro a pupila e em seguida inclina a cabeça. Uma sobrancelha sobe quando o número se estabiliza. A asa fica em repouso até apontar o valor.

Use uma marca para a descoberta do objeto e outra para a reação esperada. Em `ref-001`, a imagem já mostra um close entre `00:19,267` e `00:20,400` enquanto o segmento estimado ainda prepara a conclusão. Isso ajuda a distinguir a função do olhar da próxima virada verbal. [Fala e imagem](../channels/bem-facil-na-real/analysis/ref-001.md#fala-estimada-e-evidência-visual)

**Implementação possível.** SVG com `viewBox`, pivôs e ordem de camadas estáveis. React recebe poses semânticas e o alvo do olhar. Remotion interpola entre marcas aprovadas e aceita estados de bico por versão. Comece com repouso, olhar lateral, apontar e uma reação discreta.

**Biblioteca futura.** `DuckRig` (componente), `DuckReaction` (animação).

**Geração externa.** Use as pranchas gráficas aprovadas como base para a futura produção vetorial.

**Limites e confiança.** As referências mostram poses e mudanças visuais, com técnica de origem e sincronização labial indeterminadas. Reveja proporções, contorno, encaixe e leitura em movimento. A expressão por estados é diretamente verificável em obras distintas. Alta confiança na técnica visual, independentemente de ferramenta.

### anim-prop-anchoring

**Objeto em camada com ponto de contato.** Recorrente em um canal · P1 · complexidade média · confiança alta.

Ancore um objeto ao gesto ou ao cenário. Defina seu ponto de contato, escala, perspectiva e ordem de camada para a composição parecer uma só.

**Finalidade e uso.** Fazer adereços 2D ou realistas participarem da ação e preservarem continuidade quando a câmera muda. Telefone, ferramenta, lupa ou aparelho que o pato segura, aponta ou apoia sobre uma superfície.

**Referências e timestamps**

- `00:18,400`–`00:19,233`. Telefone central com braço desenhado por cima da vista de mesa. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `00:07,500`–`00:17,400`. O insert vertical fica preso à moldura do telefone enquanto a ação segue atrás. [`ref-003`](../channels/bem-facil-na-real/analysis/ref-003.md)
- `00:00`–`00:02,900`. A figura divide o plano noturno com um copo e um gesto em destaque. [`ref-006`](../channels/bem-facil-na-real/analysis/ref-006.md)

**Exemplo com o pato.** O pato segura um medidor de ruído por baixo. A asa passa na frente da carcaça e o visor permanece livre. O plano de detalhe preserva o ponto de apoio e aproxima o valor medido.

**Implementação possível.** Defina âncoras no SVG da pose. React coloca o objeto e suas máscaras nos grupos corretos. Remotion anima posição ou escala do conjunto. FFmpeg pode preparar captação com recorte e proporção previsíveis.

**Biblioteca futura.** `PropAnchor` (componente).

**Geração externa.** Captação própria, acervo e recorte programático cobrem as poses básicas. Considere imagem externa apenas quando ângulo ou objeto indispensável estiver indisponível.

**Limites e confiança.** Contato e oclusão precisam de teste visual. Reservar espaço para rótulos longos localizados junto ao objeto. Integração de desenho e objeto aparece em diferentes vídeos do canal principal. O método de composição original é desconhecido.

### anim-detail-inset

**Ampliação com vínculo à cena.** Recorrente entre canais · P2 · complexidade média · confiança alta.

Mostre uma parte ampliada em uma janela ou máscara ligada ao ponto de origem. Mantenha referências de posição e escala quando elas forem necessárias à compreensão.

**Finalidade e uso.** Expor um detalhe sem perder a localização dentro do conjunto. Encaixes, diagramas, instrumentos e partes de interfaces que precisam de aproximação sem corte total de contexto.

**Referências e timestamps**

- `04:40`–`04:50,967`. A lupa desloca o foco entre coluna e interface de busca. [`ref-006`](../channels/bem-facil-na-real/analysis/ref-006.md)
- `00:11,700`–`00:24,500`. Representações em perfil e corte isolam detalhes mantendo o assunto identificado. [`ref-008`](../channels/the-paint-explainer/analysis/ref-008.md)
- `01:54`–`02:05,792`. Um recorte circular ligado ao objeto amplia um detalhe dentro da dramatização. [`ref-014`](../channels/sam-onella-academy/analysis/ref-014.md)

**Exemplo com o pato.** O pato testa uma mola de pregador. No plano geral, uma linha liga o ponto de fixação à janela de detalhe. O insert ilustra a deformação com a escala anotada ao lado.

**Implementação possível.** SVG pode mascarar uma segunda vista e desenhar a ligação. React associa a ampliação a uma parte nomeada. Remotion faz a entrada e indica se fundo e destaque devem permanecer visíveis.

**Biblioteca futura.** `DetailInset` (componente).

**Geração externa.** Use desenho conferido ou foto própria de detalhe. A montagem em si é programática.

**Limites e confiança.** A ampliação deve manter a orientação do original ou indicar a mudança de vista. Não deduza relações técnicas a partir de aparência. Há ampliação e isolamento de detalhes em vários canais. A variante circular com vínculo explícito é mais bem documentada em um dos vídeos.

### anim-group-pose-variants

**Grupo com variantes de pose e destaque.** Recorrente entre canais · P3 · complexidade alta · confiança média.

Distribua figuras secundárias em camadas e mantenha claras as figuras que conduzem uma ação. Varie postura e profundidade conforme a composição pedir, com reações em grupos apenas quando elas tiverem função.

**Finalidade e uso.** Dar escala social à cena e preservar a leitura de quem age ou reage. Demonstrações coletivas e situações em que disposição ou quantidade é parte da explicação.

**Referências e timestamps**

- `00:08,233`–`00:10,967`. Figuras em alturas diferentes organizadas no mesmo plano. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `00:22,500`–`00:29,500`. O grupo permanece em lados do plano e gestos, texto e composição deslocam a ênfase. [`ref-004`](../channels/bem-facil-na-real/analysis/ref-004.md)
- `00:23,457`–`00:44,011`. Uma sala cheia alterna estados de expressão com poucos protagonistas em foco. [`ref-015`](../channels/oversimplified/analysis/ref-015.md)

**Exemplo com o pato.** Numa explicação de evacuação de um auditório por capacidade das saídas, o pato se destaca com o estilo oficial e a plateia aparece como marcadores ilustrados. O movimento do grupo muda apenas quando a rota explicada muda.

**Implementação possível.** Comece como composição específica React com variantes vetoriais e posições revisadas. Remotion encaixa a reação no evento da cena. Extraia um componente só ao confirmar que uma segunda cena pede os mesmos controles.

**Biblioteca futura.** Decisão de storyboard ou composição específica da cena.

**Geração externa.** Use variantes vetoriais quando a geometria das pessoas for parte do argumento. Vídeo externo só teria função para movimento orgânico contínuo essencial que captação ou animação não resolvam.

**Limites e confiança.** Contextos maiores elevam o custo de consistência, oclusão e leitura em vertical. A aparência de geometrias semelhantes não prova reaproveitamento técnico no material original. Grupos e estados são observáveis. A reutilização da construção é hipótese de implementação para o projeto.

## Candidatos à biblioteca de animações

| Prioridade | Itens propostos                              | Primeira verificação                                                                                    |
| ---------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| P1         | `DuckRig`, `DuckReaction` e `PropAnchor`     | Identidade em plano conjunto e close, posição do olhar, retorno a repouso e contato entre asa e objeto. |
| P2         | `DetailInset`                                | Reenquadramento, continuidade com a cena de origem e legibilidade dos rótulos.                          |
| P3         | Variantes de grupo desenvolvidas para a cena | Separação entre protagonista e fundo antes de extrair controles reutilizáveis.                          |
