# Humor verbal e visual

Dê ao pato uma razão para reagir e preserve a clareza da ideia depois da reação. O contraste de acabamento é particularmente útil na amostra de Bem Fácil. Casually Explained contribui com a espera visual e Sam O’Nella com o detalhe tipográfico. Os trechos com transcrição permitem comparar preparação e consequência no texto e nos quadros. A entonação e as pausas finas pedem escuta. [Critérios de evidência e prioridades](editing.md#classificação-e-consulta)

## Técnicas

### humor-literalized-phrase

**Sentido figurado com consequência material.** Recorrente em um canal · P2 · complexidade baixa com objetos simples · confiança média.

Estabeleça uma expressão figurada ou um rótulo usado pela fala. A cena responde com um objeto ou ação que leva a expressão a sério no sentido concreto. Dê à imagem espaço para acrescentar a consequência sem explicar a piada pela segunda vez.

**Finalidade e uso.** Dar imagem memorável a uma contradição ou exagero. Funciona quando a expressão soa natural no idioma e o objeto pode ser reconhecido rapidamente.

**Referências e timestamps**

- `00:21,580`–`00:22,400` na transcrição e `00:20,433`–`00:22,633` nos quadros. Uma conclusão figurada ganha uma lápide em cena. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md#fala-estimada-e-evidência-visual)
- `00:00`–`00:09,120`. Comparações sobre aparência são materializadas com texturas sobre a mesma imagem e a fala passa a nomear sua função como apelidos. [`ref-005`](../channels/bem-facil-na-real/analysis/ref-005.md#complemento-de-fala-e-mixagem)

**Exemplo com o pato.** Em um episódio sobre orçamento, o pato diz que o dinheiro foi por água abaixo. Uma moedinha desenhada passa por um ralo transparente e volta num diagrama que mostra a pequena despesa repetida. O objeto comunica o mecanismo e a reação recai sobre a própria conta.

**Implementação possível.** React escolhe o objeto e seu estado, SVG constrói o recorte e a sobreposição, e Remotion liga a revelação à fala. FFmpeg prepara uma captação própria se a ação pedir textura real.

**Biblioteca futura.** Reaproveite `LayeredReveal` e uma âncora de adereço quando o objeto encostar no personagem.

**Geração externa.** Dispensável com desenho, adereços e captação disponíveis.

**Limites e confiança.** Dois episódios do mesmo canal mostram a ligação do texto com a imagem. Os tempos da fala são estimados. Evite transformar aparência de pessoas em alvo. Na localização, reescreva expressão e imagem juntas quando o sentido figurado mudar.

### humor-material-and-scale-contrast

**Contraste entre o desenho e um objeto realista.** Recorrente entre canais · P1 · complexidade média · confiança alta.

Estabeleça uma situação legível e dê peso à quebra com um objeto de acabamento ou escala diferente. Deixe a reação do pato apontar a incongruência depois que o objeto puder ser entendido.

**Finalidade e uso.** Tornar um erro, uma desproporção ou uma consequência absurda visível em uma única situação. Quando textura, proporção ou peso aparente já são parte do conceito explicado.

**Referências e timestamps**

- `00:03,133`–`00:06,500`. Objeto realista, gesto recortado e efeito gráfico aparecem junto à figura 2D, antes do corte de reação. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `00:11`–`00:16,667`. Uma camada de acabamento e escala diferentes interrompe uma cena com figuras lineares. [`ref-005`](../channels/bem-facil-na-real/analysis/ref-005.md)
- `00:12,262`–`00:18,852`. A entrevista recebe múltiplos recortes e imagens de hardware antes de passar ao gráfico. [`ref-011`](../channels/fireship/analysis/ref-011.md)

**Exemplo com o pato.** Num episódio sobre excesso de embalagem, o pato tira uma arruela de uma caixa real muito maior do que ela. Segura a arruela com as asas junto ao tronco e só então mede a caixa com os olhos.

**Implementação possível.** React compõe o PNG recortado e a pose do pato em slots. SVG preserva a silhueta e o gesto. Remotion sincroniza a entrada do objeto e a reação. FFmpeg pode preparar um insert de captação própria.

**Biblioteca futura.** `DuckReaction` (animação), `PropAnchor` (componente).

**Geração externa.** Acervo ou fotografia própria bastam no exemplo. Avalie imagem gerada apenas para um objeto impossível de fotografar ou obter. Vídeo só se o contato em movimento for indispensável e inviável por captação ou composição.

**Limites e confiança.** Um recorte sem escala ou oclusão coerentes dificulta a leitura. Efeito sonoro e comicidade percebida não foram verificados. A ruptura estética é visível em casos independentes. Confiança alta no contraste, sem medida de resposta cômica.

### humor-delayed-second-reveal

**Revelação tardia com reação contida.** Recorrente em um canal · P2 · complexidade baixa · confiança média.

Deixe a primeira informação formar uma expectativa. Preserve um espaço para a segunda e faça a reação mudar quando o contraste se torna legível.

**Finalidade e uso.** Construir humor seco ou surpresa por ordem de apresentação. Comparações com um segundo elemento decisivo e espaço suficiente no quadro para revelar sem novo contexto.

**Referências e timestamps**

- `03:14,067`–`03:25,333`. A comparação começa com um lado preenchido e ganha o contraste depois. [`ref-009`](../channels/casually-explained/analysis/ref-009.md)
- `07:39,833`–`07:48,733`. A figura mantém pose semelhante entre amostras antes da entrada tardia da foto. O texto estimado prepara a pergunta nesse intervalo. A duração visual pode acomodar fala. [Complemento de `ref-010`](../channels/casually-explained/analysis/ref-010.md#complemento-de-fala-e-mixagem)

**Exemplo com o pato.** O pato apruma uma régua para medir quanto sobraria de uma prateleira. O segundo lado revela um encaixe de dois milímetros. Ele estreita as pálpebras antes de reposicionar a régua.

**Implementação possível.** React mantém a comparação com dois espaços previstos. Remotion marca a revelação e o olhar por cena e idioma. SVG atende à mudança sutil de pálpebras e sobrancelhas.

**Biblioteca futura.** `DuckReaction` (animação).

**Geração externa.** Objetos e medições próprios ou desenhados são suficientes.

**Limites e confiança.** A cobertura indica a ordem visual e um intervalo de exemplo. A pausa da voz, o momento ideal e a reação do público seguem por verificar. Há dois casos no mesmo canal. A classificação não pressupõe uma cadência geral nem recomenda reproduzir o tempo medido.

### humor-annotation-reframes-meaning

**Anotação que altera a leitura.** Recorrente entre canais · P2 · complexidade baixa · confiança média.

Adicione uma nota, risco, etiqueta ou palavra em escala maior quando ela recontextualizar o que o público já viu. Use a reação como consequência do novo sentido.

**Finalidade e uso.** Questionar uma promessa, expor uma contradição ou tornar literal um detalhe absurdo. Momentos em que a situação funciona com dois sentidos sucessivos e o texto consegue marcar o segundo de forma curta.

**Referências e timestamps**

- `00:25,800`–`00:27,800`. Rótulos sucessivos convertem símbolos em cargos num anúncio cômico. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `00:25,500`–`00:27,367`. Riscos negam a leitura anterior antes da passagem ao gráfico. [`ref-009`](../channels/casually-explained/analysis/ref-009.md)
- `06:58,208`–`07:14`. Palavras isoladas ganham escala e a figura passa a apontar para elas. [`ref-013`](../channels/sam-onella-academy/analysis/ref-013.md)

**Exemplo com o pato.** Ao mostrar uma planta que promete iluminação natural, o pato acrescenta o rótulo «claridade em dia de vento» só depois de a cortina abrir por um instante. A anotação comenta a exceção que a cena já demonstrou.

**Implementação possível.** Use texto localizável e o mesmo componente de anotação de edição com marca própria de entrada. SVG posiciona a chamada sem encobrir o detalhe e Remotion alinha o gesto.

**Biblioteca futura.** `FocusOverlay` (componente).

**Geração externa.** Texto, desenho e assets próprios bastam.

**Limites e confiança.** O segundo sentido precisa funcionar em `pt-BR`, `en-US` e `es`. Quadros verificam ordem e conteúdo escrito, com humor falado fora da cobertura. O mecanismo visual recorre entre canais. A leitura como piada e sua eficácia dependem do contexto e da localização.
