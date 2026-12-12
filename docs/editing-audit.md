# Auditoria do motor de edição

A Etapa 5.5 validou o motor no Windows. A base está preparada para a Etapa 6, que depende de autorização e cobre a biblioteca de animações e o personagem oficial. A abertura de 15 segundos segue como prévia de edição, com efeitos locais e guias de fala estimados. [Roadmap](roadmap.md) · [Abertura do piloto](../episodes/ep-001/README.md)

## Achados por severidade

| Severidade | Evidência e decisão                                                                                                                                                                                                                                                                            | Estado                |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| Crítico    | A revisão dos fluxos em uso e as exportações locais ficaram sem bloqueio de entrega da Etapa 5.                                                                                                                                                                                                | Sem itens abertos     |
| Importante | Uma cena vizinha com marca inválida ou transição ainda em edição impedia a exportação isolada de `compare-marks`. O plano agora valida as referências e os tempos da cena selecionada. A sequência completa continua validando todas as cenas e emendas.                                       | Corrigido             |
| Importante | Marcas fora de ordem nas cenas React podiam chegar à interpolação ou criar sequências vazias. O registro do renderizador valida a ordem somente nos grupos de eventos que a cena declara.                                                                                                      | Corrigido             |
| Importante | A pasta pública copiava inclusive guias e imagens de referência, duplicava o pato sob dois caminhos e aceitava mídias declaradas que apontassem, por link, para outro local da árvore. A cópia agora conserva um único caminho por arquivo e usa apenas os recursos necessários ou declarados. | Corrigido             |
| Importante | A checagem de mídia do storyboard cobria elementos declarativos e áudio, mas não os arquivos exigidos pelas cenas React. A validação antes do render agora inclui essas dependências e os TTF oficiais.                                                                                        | Corrigido             |
| Importante | A locução humana da abertura e a revisão da fala com imagem, pausas e mixagem ainda dependem de uma gravação e do ajuste das marcas. As duas prévias do piloto têm apenas efeitos na faixa de áudio.                                                                                           | Pendente no piloto    |
| Importante | Os scripts usam caminhos relativos e APIs multiplataforma e o lockfile inclui os compositores Darwin. Falta confirmar Studio, scripts e renderização em macOS 15 ou posterior.                                                                                                                 | Pendente em macOS     |
| Opcional   | O Studio precisa ser reiniciado depois de trocar ou adicionar assets na pasta pública temporária. A duração real da mídia é conferida na reprodução ou renderização. Há suporte a vídeo declarativo silencioso, revisado em código, sem exemplo com clipe nas composições atuais.              | Limitações conhecidas |

## Arquitetura e cobertura

- **Contrato e composição.** Zod valida a forma dos dados. O plano confere IDs, referências, limites de frames, encaixe das dissoluções e marcas exigidas por código React. Os testes cobrem a duração dos dois formatos nos três idiomas, enquadramento, entradas sincronizadas, isolamento, diagnósticos, caminhos de mídia e exceções de sistema de arquivos. [Contrato do storyboard](storyboard-engine.md)
- **Componentes e liberdade de edição.** O motor separa a montagem por frames da implementação visual. A demonstração de componentes percorre 11 exemplos, incluindo quadro, camadas, recorte de imagem, texto, evidência, marcações, revelação, transformação, câmera, transição e áudio com ganho. Zoom, pan, texto animado e dissolução são escolhas explícitas. O JSON cobre a montagem e o uso comum de camadas. Cenas React podem compor um visual próprio com as mesmas peças. [Componentes](editing-components.md)
- **Marca e formatos.** Nos frames 55, 113, 168 e 390 da abertura, os dois formatos mostram a pose neutra oficial, o detalhe da bandeja, a reação recortada da ficha oficial e o painel de token. O horizontal usa o espaço lateral e o vertical empilha os focos de leitura. Bangers, Inter e Kalam são carregadas dos TTF oficiais. O contraste e a hierarquia foram conferidos nos quadros de amostra. [Manual visual](../brand/guidelines.md) · [Manual audiovisual](../brand/audiovisual-guidelines.md)
- **Idiomas.** A demonstração recompila para `pt-BR`, `en-US` e `es` com textos e tempos próprios. O motor aceita um mapa temporal vertical completo por idioma. A abertura atual contém apenas dados em `pt-BR`. [Storyboards da demonstração](../episodes/storyboard-demo/)
- **Versões.** Node.js 26.15.0, pnpm 12.28.0, Remotion e CLI 4.0.549, React e React DOM 19.3.1, Zod 4.6.7, TypeScript 6.0.3, ESLint 10.16.0, typescript-eslint 8.75.0, Prettier 3.10.2 e FFmpeg/FFprobe 9.1. Os pacotes Remotion do lockfile estão alinhados e as versões da Etapa 5 foram mantidas. O TypeScript verifica o código do projeto em modo estrito e usa `skipLibCheck` para as declarações externas. [Requisitos do Remotion](https://www.remotion.dev/docs/#system-requirements) · [Alinhamento de versões](https://www.remotion.dev/docs/4-0-migration#how-to-upgrade)
- **Skills, ferramentas e Git.** As 19 skills personalizadas permanecem iguais às da Etapa 4 e convivem com 14 skills oficiais do Remotion. Os comandos locais de análise permanecem disponíveis. `reference:scan` reconheceu 15 de 15 referências, com três transcrições por vídeo. Os filtros de credenciais no conteúdo versionado e nos candidatos a versionamento ficaram sem correspondências. `.env.example` contém chaves sem valores. A conferência de mídia encontrou quatro WAVs de teste, de até 107.382 bytes, e nenhum arquivo acima de 5 MiB. MP4s de saída, locução temporária e insumos brutos de referência ficam ignorados. [Ferramentas de análise](../references/README.md#preparação-local)

## Verificações executadas

- `pnpm install --frozen-lockfile --offline --ignore-scripts --lockfile-only` passou.
- `pnpm lint`, `pnpm format:check` e `pnpm typecheck` passaram.
- `pnpm test:storyboard` passou com seis testes.
- `pnpm studio --no-open --port=3100 --force-new` carregou nove composições. O piloto vertical exibiu a definição de token no frame 383 e a cena isolada avançou em reprodução, ambos sem erro no Studio.
- `pnpm reference:scan` reconheceu todo o catálogo local.

### Exportações

Os comandos `pnpm render:*` do README foram executados com `--concurrency=4 --log=error --is-production=false`. Duas chamadas adicionais de `pnpm exec remotion render` passaram propriedades de idioma via JSON. O FFprobe contou os frames e confirmou H.264 a 30 FPS em todos os arquivos. O FFmpeg decodificou cada arquivo até o fim sem erros com `-v error -xerror -i <arquivo> -f null -`. Os arquivos estão em `output/`.

| Composição e idioma                | MP4                                 | Resolução   | Frames | Duração do vídeo | Áudio |
| ---------------------------------- | ----------------------------------- | ----------- | -----: | ---------------: | ----- |
| PreviewLandscape · pt-BR           | `preview-landscape.mp4`             | 1920 × 1080 |    150 |          5,000 s | —     |
| PreviewPortrait · pt-BR            | `preview-portrait.mp4`              | 1080 × 1920 |    150 |          5,000 s | —     |
| StoryboardLandscape · pt-BR        | `storyboard-landscape.mp4`          | 1920 × 1080 |    272 |          9,067 s | AAC   |
| StoryboardPortrait · pt-BR         | `storyboard-portrait.mp4`           | 1080 × 1920 |    281 |          9,367 s | AAC   |
| StoryboardScene · pt-BR            | `storyboard-scene.mp4`              | 1920 × 1080 |    105 |          3,500 s | AAC   |
| EditingLandscape · pt-BR           | `editing-landscape.mp4`             | 1920 × 1080 |    990 |         33,000 s | AAC   |
| EditingPortrait · pt-BR            | `editing-portrait.mp4`              | 1080 × 1920 |    990 |         33,000 s | AAC   |
| AiOpeningLandscape · pt-BR         | `ai-opening-landscape.mp4`          | 1920 × 1080 |    450 |         15,000 s | AAC   |
| AiOpeningPortrait · pt-BR          | `ai-opening-portrait.mp4`           | 1080 × 1920 |    450 |         15,000 s | AAC   |
| StoryboardLandscape · en-US        | `audit-storyboard-en-landscape.mp4` | 1920 × 1080 |    252 |          8,400 s | AAC   |
| StoryboardScene · es · read-signal | `audit-storyboard-es-scene.mp4`     | 1080 × 1920 |     98 |          3,267 s | —     |

Na sequência horizontal, a revelação do terceiro traço aparece no frame 126 e o toque foi medido a 4,200 s. No vertical e no isolado, o toque foi medido a 4,467 s e 1,400 s. A dissolução da sequência horizontal foi inspecionada nos frames 179, 183 e 188. Nos dois formatos do piloto, a análise da faixa AAC encontrou os efeitos a 3,433 s e 8,419 s, nos frames esperados. A duração do contêiner dos dois MP4s do piloto é 15,019 s com AAC.

## Próximas etapas planejadas

A Etapa 6 desenvolverá a biblioteca de animações e o personagem oficial com base no backlog e nos materiais de marca. A locução sincronizada, o piloto completo, suas versões em inglês e espanhol e as integrações externas continuam planejados em etapas próprias. [Roadmap](roadmap.md) · [Backlog](animation-backlog.md)
