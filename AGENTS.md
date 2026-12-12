# Regras para trabalhar no projeto

## Escopo desta etapa

- A autorização atual cobre a [Etapa 5.5](docs/roadmap.md#etapa-55--auditoria-do-motor-de-edição), incluindo a revisão do motor, as correções no escopo existente e a validação das composições. Aguarde autorização para iniciar a Etapa 6, implementar o rig definitivo, expandir a biblioteca de animações ou ampliar a produção.
- Preserve os materiais aprovados. Use o [manual da marca](brand/guidelines.md) como autoridade visual e o [manual audiovisual](brand/audiovisual-guidelines.md) como autoridade de roteiro, atuação, montagem, voz e som. As skills oficiais do Remotion orientam a implementação técnica.
- Use as [ferramentas locais de referências](references/README.md#preparação-local) para preparar, transcrever e comparar evidências audiovisuais. Instalação de plugins e MCPs externos, integrações com Higgsfield e ElevenLabs, chamadas pagas e download de vídeos de terceiros ficam fora do escopo. Commit e push dependem de solicitação explícita.
- Confira o estado do repositório e leia arquivos existentes antes de alterá-los. Preserve mudanças do usuário. Use `.gitkeep` somente em diretórios vazios cuja estrutura precise ser versionada.

## Seleção de skills

- Selecione em [`.agents/skills/`](.agents/skills/) as skills cujas descrições correspondam à entrega solicitada. Use o [fluxo entre skills](docs/skills-workflow.md) para localizar a responsável e o material de entrada.
- Leia as referências da skill selecionada conforme a tarefa. Para uma revisão pontual, parta da etapa e dos materiais disponíveis. Registre verificações pendentes quando faltar ferramenta ou evidência.
- Use a [biblioteca de referências](references/README.md) para técnicas e análises originais. Preserve os insumos de terceiros fora do Git e registre a cobertura das análises.
- Escolha as técnicas pela função da cena. Consulte o [catálogo de técnicas](references/techniques/catalog.json) para localizar evidências e o [backlog](docs/animation-backlog.md) para priorizar trabalho quando a implementação estiver autorizada.

## Arquitetura

- Mantenha um repositório para os três idiomas. Centralize a pesquisa, o storyboard e os visuais compartilhados em uma pasta por episódio. Mantenha roteiro, narração, textos e sincronização nas respectivas pastas de idioma.
- Separe o motor de edição, o conteúdo dos episódios, a identidade visual, as integrações e as renderizações. Use identificadores estáveis para as cenas e caminhos relativos para os assets.
- Reaproveite componentes e animações quando fizer sentido. Preserve espaço para cenas específicas e para revisão ou reprocessamento de uma cena isolada.
- Valide os dados de entrada antes de renderizar. Adicione dependências conforme a etapa exigir e prefira APIs multiplataforma do Node.js.
- Mantenha os comandos portáveis entre Windows e macOS. Fora do escopo desta fase estão Docker, WSL, banco de dados, Python, n8n e infraestrutura adicional.

## Conteúdo, mídia e custos

- Escreva documentação e explicações em português brasileiro. Use inglês em nomes de arquivos, funções, variáveis e componentes. Preserve os identificadores de idioma `pt-BR`, `en-US` e `es`.
- Mantenha credenciais em variáveis de ambiente locais. Versione apenas o exemplo sem valores. Mantenha renderizações e arquivos pesados de mídia fora do Git.
- Preserve em Git a pesquisa, os roteiros, os storyboards, as referências relativas e os assets leves necessários à reprodução. Mantenha uma cópia recuperável dos insumos pesados usados nos episódios. Use material original ou devidamente licenciado e registre sua origem.
- Trate R$ 700 como teto adicional mensal. Quando as integrações estiverem autorizadas, registre custos por episódio, reutilize gerações e peça autorização antes de exceder o orçamento disponível. Consulte [a política de orçamento](docs/budget.md).

## Verificação

Execute `pnpm lint`, `pnpm format:check` e `pnpm typecheck` antes de concluir mudanças na base. Para mudanças no motor, rode `pnpm test:storyboard` e valide as composições afetadas no Studio e por renderização. Registre o sistema operacional, os comandos e os resultados observados. Atualize o `pnpm-lock.yaml` junto com qualquer alteração de dependências.
