# Regras para trabalhar no projeto

## Escopo desta etapa

- Limite a Etapa 3 à identidade visual. Inspecione e preserve os materiais aprovados, formalize o pato antropomórfico como personagem oficial dos três canais e documente o manual, a paleta, a tipografia e o manifesto. Obtenha fontes gratuitas de origem oficial com suas licenças. Aguarde autorização antes de iniciar outra etapa.
- Deixe para etapas posteriores a instalação do Remotion, o motor de edição, a implementação do personagem em SVG, as animações, a criação de imagens ou vídeos, as integrações externas e a implementação das skills. Nesta etapa, abstenha-se de instalar MCPs ou plugins, fazer chamadas pagas, criar aplicações web e repositórios remotos ou executar push.
- Confira o estado do repositório e leia arquivos existentes antes de alterá-los. Preserve mudanças do usuário. Use `.gitkeep` somente em diretórios vazios cuja estrutura precise ser versionada.

## Arquitetura

- Mantenha um repositório para os três idiomas. Centralize a pesquisa, o storyboard e os visuais compartilhados em uma pasta por episódio. Mantenha roteiro, narração, textos e sincronização nas respectivas pastas de idioma.
- Separe o motor de edição, o conteúdo dos episódios, a identidade visual, as integrações e as renderizações. Use identificadores estáveis para as cenas e caminhos relativos para os assets.
- Reaproveite componentes e animações quando fizer sentido. Preserve espaço para cenas específicas e para revisão ou reprocessamento de uma cena isolada.
- Valide storyboards estruturados antes de renderizar quando o motor existir. Adicione dependências conforme a etapa exigir e prefira APIs multiplataforma do Node.js.
- Mantenha os comandos portáveis entre Windows e macOS. Fora do escopo desta fase estão Docker, WSL, banco de dados, Python, n8n e infraestrutura adicional.

## Conteúdo, mídia e custos

- Escreva documentação e explicações em português brasileiro. Use inglês em nomes de arquivos, funções, variáveis e componentes. Preserve os identificadores de idioma `pt-BR`, `en-US` e `es`.
- Mantenha credenciais em variáveis de ambiente locais. Versione apenas o exemplo sem valores. Mantenha renderizações e arquivos pesados de mídia fora do Git.
- Preserve em Git a pesquisa, os roteiros, os storyboards, as referências relativas e os assets leves necessários à reprodução. Mantenha uma cópia recuperável dos insumos pesados usados nos episódios. Use material original ou devidamente licenciado e registre sua origem.
- Trate R$ 700 como teto adicional mensal. Quando as integrações estiverem autorizadas, registre custos por episódio, reutilize gerações e peça autorização antes de exceder o orçamento disponível. Consulte [a política de orçamento](docs/budget.md).

## Verificação

Execute `pnpm lint`, `pnpm format:check` e `pnpm typecheck` antes de concluir mudanças na base. Atualize o `pnpm-lock.yaml` junto com qualquer alteração de dependências.
