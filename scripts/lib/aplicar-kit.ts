// Copia o kit Claude Code (kit-cliente/) para a pasta de um projeto de cliente.
// Usado por scripts/novo-cliente.ts e, avulso, por scripts/aplicar-kit.ts.
import { cpSync, existsSync, readFileSync, writeFileSync, appendFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const raizBiblioteca = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const pastaKit = join(raizBiblioteca, 'kit-cliente')

export interface OpcoesKit {
  /** Nome do cliente, ex.: "Padaria Marinelli". */
  cliente: string
  /** Tipo de entrega, ex.: "landing page", "site com painel admin", "sistema". */
  tipo: string
  /** Comandos do projeto, ex.: "pnpm dev" e "pnpm build". */
  cmdDev?: string
  cmdBuild?: string
  /** Sobrescreve arquivos que já existem no destino. Padrão: false (não apaga nada do cliente). */
  sobrescrever?: boolean
}

function listar(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? listar(p) : [p]
  })
}

export function aplicarKit(destino: string, o: OpcoesKit): { copiados: string[]; ignorados: string[] } {
  const copiados: string[] = []
  const ignorados: string[] = []
  const valores: Record<string, string> = {
    CLIENTE: o.cliente,
    TIPO: o.tipo,
    CMD_DEV: o.cmdDev ?? 'pnpm dev',
    CMD_BUILD: o.cmdBuild ?? 'pnpm build',
  }

  for (const origem of listar(pastaKit)) {
    const rel = origem.slice(pastaKit.length + 1).replaceAll('\\', '/')
    if (rel === 'gitignore.parte') continue // tratado abaixo
    const alvo = join(destino, rel)
    if (existsSync(alvo) && !o.sobrescrever) {
      ignorados.push(rel)
      continue
    }
    cpSync(origem, alvo, { recursive: true })
    if (rel === 'CLAUDE.md') {
      const texto = readFileSync(alvo, 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => valores[k] ?? `{{${k}}}`)
      writeFileSync(alvo, texto)
    }
    copiados.push(rel)
  }

  // .gitignore: só acrescenta as linhas que faltam, sem duplicar
  const parte = readFileSync(join(pastaKit, 'gitignore.parte'), 'utf8')
  const gi = join(destino, '.gitignore')
  const atual = existsSync(gi) ? readFileSync(gi, 'utf8') : ''
  const faltam = parte.split('\n').filter((l) => l && !l.startsWith('#') && !atual.split('\n').includes(l))
  if (faltam.length) {
    appendFileSync(gi, `${atual && !atual.endsWith('\n') ? '\n' : ''}\n# Kit Claude Code\n${faltam.join('\n')}\n`)
    copiados.push('.gitignore (acrescentado)')
  }
  return { copiados, ignorados }
}
