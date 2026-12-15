// Uso (kit em um projeto que já existe, ex.: depois que o Arthur aprovar):
//   node scripts/aplicar-kit.ts <pasta-do-projeto> "<Nome do cliente>" "<tipo de entrega>"
// Node 22.18+ roda .ts direto. Não sobrescreve arquivos existentes.
import { resolve } from 'node:path'
import { aplicarKit } from './lib/aplicar-kit.ts'

const [pasta, cliente, tipo = 'landing page'] = process.argv.slice(2)
if (!pasta || !cliente) {
  console.error('Uso: node scripts/aplicar-kit.ts <pasta-do-projeto> "<Cliente>" "<tipo>"')
  process.exit(1)
}
let r: ReturnType<typeof aplicarKit>
try {
  r = aplicarKit(resolve(pasta), { cliente, tipo })
} catch (e) {
  console.error(String((e as Error).message))
  process.exit(1)
}
console.log('Copiados:\n  ' + (r.copiados.join('\n  ') || '(nada)'))
if (r.ignorados.length) console.log('Já existiam, mantidos:\n  ' + r.ignorados.join('\n  '))
console.log('\nLembrete do fluxo: o repositório precisa das branches `main` e `dev`. Tarefas saem da `dev`, PR para a `dev`, merge commit (nunca squash). `dev` -> `main` só com OK do Arthur.')
if (r.ignorados.includes('.claude/settings.json')) {
  console.log('\nATENÇÃO: o projeto já tinha .claude/settings.json. O hook de commit e o advisor NÃO foram ligados.')
  console.log('Junte à mão o conteúdo de kit-cliente/.claude/settings.json no arquivo do projeto.')
}
if (r.ignorados.includes('CLAUDE.md')) {
  console.log('\nATENÇÃO: o projeto já tinha CLAUDE.md. Compare com kit-cliente/CLAUDE.md e junte o que faltar.')
}
