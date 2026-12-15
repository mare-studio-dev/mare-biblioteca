// Hook PreToolUse do Claude Code: antes de `git commit`, roda lint, typecheck e testes.
// Falhou: exit 2 bloqueia o commit e o stderr volta para o Claude corrigir.
// Só usa Node (sem jq), para funcionar também no Windows.
import { existsSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

let entrada = {}
try {
  entrada = JSON.parse(readFileSync(0, 'utf8').trim() || '{}')
} catch {
  process.exit(0) // entrada estranha: não trava o Claude por causa do hook
}
const comando = String(entrada.tool_input?.command ?? '')
// `git commit`, inclusive com opções antes do subcomando (git -C pasta commit, git -c x=y commit,
// git --no-pager commit). Não pega `git commit-tree`.
const ehCommit = /\bgit(?:\s+(?:-[Cc]\s+\S+|--?[\w-]+(?:=\S+)?))*\s+commit(?![\w-])/
if (!ehCommit.test(comando)) process.exit(0)

// cwd do hook = pasta onde o Claude está (muda em worktree); fallback para a raiz do projeto
const raiz = entrada.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd()
const falhas = []

function rodar(titulo, cmd, args, cwd = raiz) {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', shell: process.platform === 'win32' })
  if (r.error || r.status !== 0) {
    falhas.push(`${titulo}: ${[cmd, ...args].join(' ')}\n${(r.stdout || '') + (r.stderr || '') || String(r.error)}`)
  }
}

// Frontend: scripts que existirem no package.json (nenhum é obrigatório)
const pkgPath = join(raiz, 'package.json')
if (existsSync(pkgPath)) {
  const scripts = JSON.parse(readFileSync(pkgPath, 'utf8')).scripts ?? {}
  const gerenciador = existsSync(join(raiz, 'pnpm-lock.yaml')) ? 'pnpm' : 'npm'
  for (const nome of ['lint', 'typecheck', 'test']) {
    // ignora o placeholder do `npm init` ("Error: no test specified")
    if (scripts[nome] && !/no test specified/.test(scripts[nome])) rodar(`frontend ${nome}`, gerenciador, ['run', nome])
  }
}

// Backend Django (pasta backend/): ruff e pytest, se estiverem configurados
const back = join(raiz, 'backend')
if (existsSync(join(back, 'manage.py'))) {
  const temRuff = spawnSync('ruff', ['--version'], { shell: process.platform === 'win32' }).status === 0
  if (temRuff) rodar('backend lint', 'ruff', ['check', '.'], back)
  const temPytest = ['pytest.ini', 'pyproject.toml', 'setup.cfg', 'conftest.py'].some((f) => existsSync(join(back, f)))
  if (temPytest) rodar('backend testes', 'python', ['-m', 'pytest', '-q'], back)
}

if (falhas.length) {
  console.error('Commit bloqueado: as verificações falharam. Corrija e tente de novo.\n')
  console.error(falhas.join('\n---\n').slice(0, 4000))
  process.exit(2)
}
process.exit(0)
