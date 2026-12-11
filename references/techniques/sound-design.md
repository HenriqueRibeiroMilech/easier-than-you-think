# Design de som

As timelines sincronizadas permitem aproximar medidas da mixagem, trechos transcritos e mudanças de ação. Em `ref-001`, o intervalo de baixo nível em `00:14,880`–`00:15,107` fica entre dois segmentos estimados. É um ponto para escuta de voz, música e efeitos. As três entradas abaixo descrevem propostas para a revisão do áudio do piloto próprio. [Complemento de ref-001](../channels/bem-facil-na-real/analysis/ref-001.md#medições-acústicas) · [Critérios de evidência e prioridades](editing.md#classificação-e-consulta)

## Técnicas

### sound-scene-cue-map

**Mapa de eventos sonoros por cena.** Proposta para o projeto · P1 · complexidade baixa · confiança baixa.

Anote cada evento com função, gatilho de cena, duração, posição relativa, asset e origem. Relacione a fala a marcas próprias de cada idioma e mantenha identificadores compartilhados da cena.

**Finalidade e uso.** Dar à montagem pontos verificáveis para voz, gesto, revelação e passagem de cena. Cenas em que um gesto ou uma mudança visual pode pedir sincronização. O mapa de eventos também serve para passagem intencional sem efeito.

**Referências e timestamps**

- `00:18,400`–`00:19,267` · contexto visual. A troca de enquadramento e a volta ao rosto são marcos visuais utilizáveis como exemplo. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `00:18,700`–`00:20,467` · contexto visual. O avanço do calendário fornece outros gatilhos visuais possíveis. [`ref-006`](../channels/bem-facil-na-real/analysis/ref-006.md)

**Exemplo com o pato.** Numa bancada, a abertura da válvula tem um identificador de ação. O pato aponta o visor depois da frase que nomeia a unidade. O som original da válvula só entra se ajudar a identificar a abertura.

**Implementação possível.** Declare a marca no storyboard ou nos dados do idioma. Após autorização, Remotion pode ler voz e eventos em faixas separadas. FFmpeg pode preparar WAVs e conferir duração e alinhamento no render local.

**Biblioteca futura.** `SceneCue` (estrutura de dados).

**Geração externa.** Locução de teste gravada e sons próprios ou licenciados servem ao piloto.

**Limites e confiança.** As referências são visuais e não demonstram gatilhos sonoros originais. Faça escuta sincronizada por idioma e versão antes de aprovar o mapa. A evidência demonstra pontos de ação na imagem. A escolha de desenho sonoro é uma proposta, com confiança baixa quanto ao que os canais fizeram.

### sound-audition-reaction-gap

**Escuta comparativa de uma pausa de reação.** Proposta para o projeto · P2 · complexidade baixa · confiança baixa.

Teste uma pequena janela entre preparação, ação e reação. Compare voz contínua, pausa de locução com ambiência e redução do som de fundo conforme a necessidade de leitura.

**Finalidade e uso.** Dar espaço à consequência visual e verificar se voz e reação se completam. Piadas por revelação, leitura de um resultado curto ou troca de situação em que um respiro possa ajudar.

**Referências e timestamps**

- `00:14,878`–`00:15,106` · medição de sinal. Baixo nível da mixagem junto à passagem do preto para a figura. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `00:05,184`–`00:05,646` · medição de sinal. Baixo nível detectado perto da montagem de comentários. [`ref-002`](../channels/bem-facil-na-real/analysis/ref-002.md)
- `00:02,118`–`00:02,360` · medição de sinal. Baixo nível da mixagem perto da troca inicial para preto. [`ref-013`](../channels/sam-onella-academy/analysis/ref-013.md)
- `00:22,099`–`00:23,476` · medição de sinal. Intervalo de baixo nível é parcialmente simultâneo à troca para o plano de grupo. [`ref-015`](../channels/oversimplified/analysis/ref-015.md)

**Exemplo com o pato.** O pato toca um interruptor, aguarda o indicador atualizar e ergue apenas uma sobrancelha. Na prévia, compare a mesma reação com locução contínua e com uma pausa curta sem retirar a ambiência.

**Implementação possível.** Mantenha duas montagens locais com a mesma cena e ajuste a duração da janela por idioma. Remotion recebe os mesmos marcos sem impor silêncio. FFmpeg pode inspecionar os intervalos de baixo nível ou comparar os renders.

**Biblioteca futura.** Decisão de storyboard ou composição específica da cena.

**Geração externa.** Gravação de teste e mixagem local bastam.

**Limites e confiança.** Os dados citados usam `silencedetect` a −45 dB e duração mínima de 0,20 s. Medem amplitude da mixagem inteira. Não identificam voz, música, efeito ou intenção. Os tempos observados não são presets. Confiança alta nos intervalos medidos e baixa na interpretação sonora. O teste proposto exige escuta do material próprio.

### sound-dialogue-first-mix

**Separação de voz, música e efeitos.** Proposta para o projeto · P2 · complexidade média · confiança baixa.

Trabalhe com voz, música, ambiente e efeitos em faixas separadas. Use ganho e automação em função da inteligibilidade. Um efeito ocupa o espaço da ação que ele reforça.

**Finalidade e uso.** Permitir revisão por idioma, proteger a leitura da locução e isolar problemas no render. Sequências com muitas camadas visuais, cenas que alternam documento e ação e versões que mudam a duração da fala.

**Referências e timestamps**

- `00:05,667`–`00:06,467` · contexto visual. Gesto e efeito visual fornecem um exemplo de ação com gatilho possível. [`ref-001`](../channels/bem-facil-na-real/analysis/ref-001.md)
- `00:13,250`–`00:13,667` · contexto visual. Mudança gráfica de situação oferece exemplo de passagem a avaliar. [`ref-004`](../channels/bem-facil-na-real/analysis/ref-004.md)
- `00:12,262`–`00:18,894` · contexto visual. Colagem e gráfico alternam rapidamente. O WAV disponível contém uma única faixa estéreo. [`ref-011`](../channels/fireship/analysis/ref-011.md)

**Exemplo com o pato.** Enquanto o pato explica o engate de uma ferramenta, deixe a voz clara. Teste o clique gravado depois da palavra decisiva e compare com a versão em que o gesto funciona só com a voz.

**Implementação possível.** Dados de idioma referenciam a locução. A cena referencia ambiente e efeitos licenciados. Remotion monta as faixas e aplica ganho por trecho. FFmpeg pode conferir canais, pico e nível integrado do render de teste.

**Biblioteca futura.** `AudioStems` (estrutura de dados).

**Geração externa.** Priorize captação própria e acervo licenciado. Um efeito específico só precisa de produção externa se for indispensável e não puder ser gravado ou obtido legalmente.

**Limites e confiança.** A presença de um marcador visual não revela som associado. Mixagens de referência e ausência de detecção de baixo nível não indicam ganho de voz, incidência de efeitos ou inteligibilidade. Prática proposta para o piloto, sem observação auditiva que confirme uso pelos canais.

## Verificação do piloto

Nos primeiros 30 s dos 15 vídeos, o detector marcou 12 intervalos de baixo nível, distribuídos por quatro referências. O cálculo usa a faixa mista, limiar de −45 dBFS e duração mínima de 0,20 s. Parte dos intervalos está em transições promocionais, como em `ref-015`. A amostra ajuda a localizar pontos de escuta. Para comparar duas versões de uma piada do pato, mantenha o quadro e a ação constantes e varie primeiro a entrada da fala. Se testar um efeito, compare em separado. [Medição do piloto](../channels/bem-facil-na-real/analysis/ref-001.md#medições-acústicas) · [Transição em ref-015](../channels/oversimplified/analysis/ref-015.md#complemento-de-fala-e-mixagem)

Escute voz sozinha e depois a mixagem, conferindo emendas, inteligibilidade e se cada efeito ajuda a entender a ação. Teste com locução própria, marque o que depende de idioma e anote a fonte de cada asset. Se usar métricas do FFmpeg, combine-as com escuta para interpretar o resultado. [Armazenamento e licenças](../../docs/architecture.md#reprodução-e-armazenamento)
