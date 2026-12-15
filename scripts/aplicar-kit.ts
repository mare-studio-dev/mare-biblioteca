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
const r = aplicarKit(resolve(pasta), { cliente, tipo })
console.log('Copiados:\n  ' + (r.copiados.join('\n  ') || '(nada)'))
if (r.ignorados.length) console.log('Já existiam, mantidos:\n  ' + r.ignorados.join('\n  '))
