# Fluxo de trabalho com skills

As 19 skills personalizadas em `.agents/skills/` usam o formato de [Agent Skills do Codex](https://learn.chatgpt.com/docs/build-skills). Selecione as que correspondem às entregas solicitadas e leia as referências de cada uma conforme a necessidade. A tabela descreve as passagens de trabalho para um episódio completo. Em uma tarefa pontual, parta do material já aprovado.

Use o [manual da marca](../brand/guidelines.md) como autoridade visual, o [manual audiovisual](../brand/audiovisual-guidelines.md) como autoridade de linguagem e o [manifesto](../brand/manifest.json) para localizar os materiais oficiais. Siga o [fluxo de produção](production-workflow.md), a [estrutura do episódio](architecture.md) e a [política de orçamento](budget.md).

## Consulta por tarefa

Leia a seção do manual audiovisual indicada pela skill. Quando a cena pedir uma solução específica, consulte a categoria correspondente no [catálogo de técnicas](../references/techniques/catalog.json) e confira os exemplos e limites da evidência. Use o [backlog](animation-backlog.md) para decidir o que cabe no piloto ou merece reaproveitamento futuro. Os manuais concentram as diretrizes compartilhadas. Cada skill mantém seu procedimento e sua entrega.

## Responsabilidades e entregas

| Momento                 | Skill                                                                   | Entrada                                                | Saída e próximo uso                                                                |
| ----------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| Identidade              | [`channel-identity`](../.agents/skills/channel-identity/SKILL.md)       | Manual, manifesto, idioma e peça ou pauta              | Diretrizes aplicáveis e desvios de marca para criação e revisão.                   |
| Referências             | [`reference-analysis`](../.agents/skills/reference-analysis/SKILL.md)   | Evidências fornecidas, permissões e catálogo           | Observações rastreáveis e hipóteses identificadas para a biblioteca de técnicas.   |
| Direção                 | [`creative-direction`](../.agents/skills/creative-direction/SKILL.md)   | Pauta, marca, acervo e técnicas documentadas           | Conceito, progressão visual, mídias e enquadramentos para roteiro e storyboard.    |
| Pesquisa e roteiro      | [`script-writer`](../.agents/skills/script-writer/SKILL.md)             | Pauta, fontes, idioma e direção                        | Pesquisa checada e roteiro narrável para storyboard e localização.                 |
| Ritmo narrativo         | [`audience-retention`](../.agents/skills/audience-retention/SKILL.md)   | Promessa, roteiro ou storyboard                        | Revisão de gancho, recompensas e trechos a condensar ou variar.                    |
| Humor                   | [`visual-humor`](../.agents/skills/visual-humor/SKILL.md)               | Ideia, fala, idioma e visuais                          | Reações, pausas e ações cômicas para storyboard, locução e som.                    |
| Storyboard              | [`storyboard`](../.agents/skills/storyboard/SKILL.md)                   | Roteiro, direção e decisões de humor e ritmo           | Cenas com identificadores e dependências para planejar assets, som e montagem.     |
| Imagens                 | [`image-generation`](../.agents/skills/image-generation/SKILL.md)       | Cenas, enquadramentos, acervo e referências do pato    | Reaproveitamento, proposta programática ou briefing de geração por cena.           |
| Clipes                  | [`video-generation`](../.agents/skills/video-generation/SKILL.md)       | Cenas que exigem movimento e planos vizinhos           | Alternativa programática ou briefing de clipe com duração e continuidade.          |
| Custos                  | [`cost-control`](../.agents/skills/cost-control/SKILL.md)               | Briefings, registros de uso, estimativas e autorização | Saldo, alternativas, estimativas por cena e decisões que exigem autorização.       |
| Produção visual         | [`character-animation`](../.agents/skills/character-animation/SKILL.md) | Storyboard, pranchas, poses e marcas de fala           | Especificação de movimentos e bocas para integrar ao plano de montagem.            |
| Narração                | [`voiceover`](../.agents/skills/voiceover/SKILL.md)                     | Roteiro por idioma, cenas e referências de voz         | Orientações de interpretação, pronúncia e tempos para animação, legendas e edição. |
| Estilo de edição        | [`editing-style`](../.agents/skills/editing-style/SKILL.md)             | Direção, storyboard, fala e tempos                     | Pontos de corte, mudança de plano e pausa para a montagem.                         |
| Design de som           | [`sound-design`](../.agents/skills/sound-design/SKILL.md)               | Cenas, locução, montagem prevista e acervo sonoro      | Mapa de música, efeitos, silêncio, mixagem e licenças para a montagem.             |
| Montagem                | [`video-editor`](../.agents/skills/video-editor/SKILL.md)               | Cenas, visuais, tempos do idioma e mapa sonoro         | Plano de composição, legendas, áudio e exportação em 1920 × 1080 ou 1080 × 1920.   |
| Revisão e revisão final | [`quality-check`](../.agents/skills/quality-check/SKILL.md)             | Roteiro, planos ou entregas, fontes, licenças e custos | Achados por severidade e verificações realizadas e pendentes.                      |
| Localização             | [`localization`](../.agents/skills/localization/SKILL.md)               | Conteúdo revisado, cenas e visuais compartilhados      | Roteiros, textos, metadados e sincronização de `pt-BR`, `en-US` e `es`.            |
| Cortes verticais        | [`shorts-editor`](../.agents/skills/shorts-editor/SKILL.md)             | Cada versão longa, roteiro, cenas e áudio              | Três cortes por versão, com contexto, reenquadramento e legendas.                  |
| Thumbnails              | [`thumbnail`](../.agents/skills/thumbnail/SKILL.md)                     | Promessa revisada, título localizado, marca e visuais  | Conceitos de thumbnail por idioma para a revisão final.                            |

## Passagens entre etapas

1. Aplique a identidade audiovisual e defina a direção criativa a partir da pauta. Consulte a biblioteca para escolhas de técnica e use `reference-analysis` quando houver material novo e autorizado. Registre observações, hipóteses e verificações pendentes.
2. Registre a pesquisa e prepare o roteiro. Use retenção e humor para refinar a progressão e leve as decisões ao storyboard compartilhado.
3. Compare acervo, captação, animação programática e geração. Vincule cada necessidade de imagem, clipe e pose ao identificador da cena. Use o backlog para priorizar componentes e confira custos antes de planejar a execução externa. Prepare os visuais e a locução conforme os recursos e as autorizações da etapa.
4. Planeje cortes e som em torno da fala. Use os tempos conhecidos para ajustar animação e montagem. Revise a versão-base e corrija problemas antes de propagar o material para os demais idiomas.
5. Localize a partir dos materiais revisados. Use a locução e a montagem de cada versão para conferir as durações e mantenha os visuais reaproveitáveis na pasta compartilhada do episódio.
6. Planeje três cortes verticais por vídeo longo e os conceitos de thumbnail de cada idioma. Repita a revisão de cada formato com os [critérios audiovisuais](../brand/audiovisual-guidelines.md#critérios-de-qualidade-audiovisual) e registre as verificações pendentes.

## Uso no motor de edição

As skills oficiais do Remotion em `.agents/skills/remotion-*/` orientam tarefas técnicas como escrever composições, usar o Studio e renderizar prévias. A Etapa 5.2 valida cenas declarativas e personalizadas, formatos e sincronização numa demonstração de três cenas. A primeira cena do piloto depende de nova autorização. [Contrato do storyboard](storyboard-engine.md)

Use os [comandos da biblioteca](../references/README.md#preparação-local) para preparar referências audiovisuais locais. Quando houver transcrição, consulte a [timeline sincronizada e o guia de revisão](reference-transcription.md) para cruzar fala estimada, quadros e medições.
