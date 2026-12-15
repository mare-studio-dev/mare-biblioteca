# {{CLIENTE}}

Projeto de cliente do Maré Studio ({{TIPO}}). Este arquivo só guarda o que o código não mostra. Para o resto, leia o código.

## Stack (padrão do estúdio)
- Frontend: Vue 3 + TypeScript + Vite + Tailwind. Composition API, `<script setup lang="ts">`.
- Backend (só se houver): Django + DRF + PostgreSQL. Django Admin é o painel do cliente.
- Conteúdo do site (nome, cores, textos, contatos) fica em um arquivo de config. Trocar de cliente = trocar config + imagens.
- Mobile-first, acessível (contraste, `alt`), Lighthouse mobile >= 90.

## Regras do negócio
- NUNCA citar MetFlix nem Artelie em nenhum texto do projeto.
- Domínio .com.br no nome do cliente. Hospedagem como na proposta (landing e institucional: inclusa; painel e sistema: servidor repassado ao cliente). Landing sem manutenção mensal por padrão.
- Nada de foto, texto, marca ou design de terceiros sem licença. Registrar a origem das imagens em `public/assets/images/CREDITOS.md`.
- Não inventar dado do cliente (preço, horário, endereço, depoimento). Faltou dado: deixar marcado `TODO` e avisar.

## Como trabalhar
- Respostas ao Arthur e ao Renan, comentários internos, commits e planos: estilo caveman (curto, direto). Skill `caveman`.
- Texto que o cliente ou o público lê (copy do site, mensagens, propostas): português do Brasil correto e completo. NUNCA caveman.
- Comece tarefa de código pelo `superpowers` (brainstorming, plano, execução, verificação). UI nova passa pelo `frontend-design`.
- Tarefa grande: planeje antes, quebre em passos pequenos, rode a verificação antes de dizer que terminou.
- Fluxo de branches: o repositório tem `main` e `dev`. Nada de push direto na `main` nem na `dev`.
  - Toda tarefa nasce de uma branch criada a partir da `dev` (`git switch dev && git pull && git switch -c feat/nome`).
  - O PR da tarefa vai para a `dev`, revisado pelo outro dev. Merge sempre por MERGE COMMIT, nunca squash.
  - `dev` -> `main` só quando a `dev` estiver estável e correta, e só com OK do Arthur (também por merge commit). `main` = produção.
- Commit: o hook `.claude/hooks/pre-commit.mjs` roda lint, typecheck e testes. Se bloquear, corrija a causa. Não contorne o hook.

## Economia de contexto
- Não leia `node_modules`, `dist`, lockfiles nem imagens grandes sem necessidade.
- Pesquisa ampla no código ou tarefas independentes: use subagente (veja `.claude/agents/`), não encha a conversa principal.
- Duas tarefas em paralelo que mexem em arquivos: worktrees (`claude --worktree nome`).
- Decisão difícil (arquitetura, bug que se repete, antes de fechar): consulte o advisor.

## Comandos
Preencher ao gerar o projeto: dev `{{CMD_DEV}}`, build `{{CMD_BUILD}}`.
