# Kit Claude Code dos projetos de cliente

Todo repositório de cliente novo nasce com o kit da pasta `kit-cliente/`. Objetivo: gastar menos tokens sem piorar o resultado. Tudo aqui foi conferido na documentação oficial (code.claude.com/docs). O advisor é um recurso **experimental**.

## O que vai em cada projeto

| Arquivo | Para quê |
|---|---|
| `CLAUDE.md` | Só o que o código não mostra: stack, regras do negócio, caveman no trabalho interno e português completo no texto do cliente. Enxuto de propósito. |
| `.claude/settings.json` | `model: sonnet` e `advisorModel: opus` como padrão, `worktree.baseRef: head` (worktree nasce da branch atual, não da `main`) e o hook de commit (Bash e PowerShell, só em comandos `git`). |
| `.claude/hooks/pre-commit.mjs` | Antes de `git commit`, roda `lint`, `typecheck` e `test` (os que existirem no `package.json`) e, se houver `backend/` com Django, `ruff` e `pytest`. Falhou: bloqueia o commit e devolve o erro ao Claude. Só usa Node, funciona no Windows. |
| `.claude/agents/pesquisador.md` | Subagente só de leitura (Sonnet) para buscas amplas no código sem encher a conversa. |
| `.claude/agents/tarefa-paralela.md` | Subagente com `isolation: worktree` para tarefas independentes em paralelo. |
| `.worktreeinclude` | Copia `.env` e `.env.local` para cada worktree nova. |

## Como usar

**Advisor (Sonnet trabalha, Opus aconselha).** O `settings.json` já deixa `model: sonnet` e `advisorModel: opus`. Fora do kit: `claude --model sonnet --advisor opus` ou `/advisor opus` na sessão (`/advisor off` desliga). O Claude decide quando consultar; para forçar, peça "consulte o advisor antes de continuar". Sonnet 5.5 aceita Opus 5 ou superior como advisor. Só vale na API da Anthropic ou na assinatura, não em Bedrock/Vertex/Foundry.

**Subagentes.** Para busca grande, peça "use o pesquisador para achar onde X é usado". Eles têm contexto próprio e devolvem só a conclusão.

**Worktrees (duas tarefas ao mesmo tempo sem conflito).** Em dois terminais: `claude --worktree secao-contato` e `claude --worktree painel-produtos`. Cada um fica em `.claude/worktrees/<nome>/`, em branch `worktree-<nome>`. Rode a instalação de dependências dentro de cada worktree. O hook de commit usa a pasta da worktree (campo `cwd`). Com `worktree.baseRef: head`, a worktree parte da branch em que você está; sem isso, o Claude Code parte da `main` e o subagente não veria o trabalho em andamento. Para subagentes: "use worktrees para os agentes" ou o `tarefa-paralela`.

**Hook de commit.** Pega `git commit` também com opções antes (`git -C pasta commit`, `git -c x=y commit`) e ignora o `test` placeholder do `npm init`. Usa forma exec (`command` + `args`), que não depende de Git Bash no Windows. `onFailure: block` exige Claude Code 2.1.295 ou mais novo. Para ajustar (por exemplo, rodar `build` também), edite `.claude/hooks/pre-commit.mjs`. Não desligue para passar um commit: corrija a causa.

**Skills (instalação manual, uma vez por máquina).** `superpowers`, `caveman` e `frontend-design`, conforme a seção "Skills dos agentes de código" do contexto-do-negocio.md. O kit não instala plugin sozinho.

**Cache de prompts.** Não mexa no `CLAUDE.md` no meio de uma sessão longa e evite trocar de modelo no meio dela: o prefixo estável é reaproveitado.

## Como encaixar no `scripts/novo-cliente.ts`

O `novo-cliente.ts` ainda não existe (o plano manda escrevê-lo quando o primeiro cliente fechar). Quando for escrito, a última etapa, depois de copiar o modelo e antes do primeiro commit, é:

```ts
import { aplicarKit } from './lib/aplicar-kit.ts'

aplicarKit(destino, { cliente: nomeDoCliente, tipo: 'landing page', cmdDev: 'pnpm dev', cmdBuild: 'pnpm build' })
```

`aplicarKit` troca `{{CLIENTE}}`, `{{TIPO}}` e os comandos no `CLAUDE.md`, acrescenta o necessário ao `.gitignore` e **nunca sobrescreve** arquivo que já exista. Se o projeto já tiver `.claude/settings.json` ou `CLAUDE.md`, o script avisa para juntar à mão. Pasta que não existe dá erro (não cria). Os comandos do `CLAUDE.md` saem do lockfile (npm, yarn ou pnpm).

Para um projeto que já existe (só depois de o Arthur aprovar, nunca por conta própria):

```bash
node scripts/aplicar-kit.ts ../cliente-x "Nome do Cliente" "landing page"
```

## O que o kit não faz
- Não instala plugins nem o Claude Code.
- Não define quem faz cada tarefa (Arthur e Renan combinam).
- Não vale para o Codex do Renan: lá os equivalentes são `AGENTS.md` e as skills do contexto-do-negocio.md.

## Fluxo de branches (main e dev)

Regra de 15/12/2026 para todos os repositórios da org: cada um tem `main` e `dev`.

1. Crie a branch da tarefa a partir da `dev`.
2. Abra o PR para a `dev`. O outro dev revisa.
3. Faça o merge com **merge commit**. Nunca squash.
4. Quando a `dev` estiver estável e correta, abra o PR `dev` -> `main`. Só o Arthur aprova esse passo, também por merge commit.

Repositório novo gerado do modelo: crie a `dev` a partir da `main` antes da primeira tarefa. Com `worktree.baseRef: head`, rode `claude --worktree` já na branch da tarefa (que saiu da `dev`).
