# Orçamento

O teto mensal adicional do projeto é de **R$ 700**. A divisão inicial orienta o planejamento e usa estimativas em reais.

| Destinação     | Estimativa mensal |
| -------------- | ----------------: |
| Higgsfield API |            R$ 450 |
| ElevenLabs     |            R$ 121 |
| Reserva        |            R$ 129 |
| **Total**      |        **R$ 700** |

Nesta etapa, o custo previsto com serviços de geração é de R$ 0. Aguarde autorização para iniciar as integrações e executar chamadas pagas.

## Controles para as integrações futuras

1. Registre cada geração com episódio, cena ou asset, idioma quando aplicável, provedor, data, custo estimado, custo cobrado e resultado. Inclua tentativas que gerem cobrança mesmo em caso de erro.
2. Verifique antes da chamada se o asset já existe no acervo ou no cache. Identifique as gerações reutilizáveis pelos parâmetros relevantes, como entrada, modelo, idioma, voz e configurações.
3. Calcule o saldo a partir do total cobrado e dos valores comprometidos por operações em andamento. Considere câmbio e taxas quando a cobrança for em outra moeda.
4. Fixe um limite de novas tentativas para cada operação. Confira novamente o saldo e a estimativa antes de repetir uma chamada paga.
5. Solicite confirmação explícita antes de iniciar uma operação que exceda o orçamento autorizado. Use a reserva dentro do teto mensal.
6. Concilie os registros com a cobrança dos provedores e use os custos por episódio para estimar a produção seguinte.
