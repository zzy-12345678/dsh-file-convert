// tsc does not copy non-TS assets; the UI server loads index.html from the
// assets/ folder next to its compiled location, so sync it into lib/. The
// client bundle is additionally exposed at lib/ui/client.js for the package
// exports map (the DSH host resolves it via the "./client" export).
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.dirname(fileURLToPath(import.meta.url))
const srcAssets = path.join(root, '..', 'src', 'ui', 'assets')
const libUi = path.join(root, '..', 'lib', 'ui')
const libAssets = path.join(libUi, 'assets')

/**
 * Copy one directory tree by hand.
 *
 * `fs.cpSync(from, to, { recursive: true })` aborts the process with
 * 0xC0000409 (STATUS_STACK_BUFFER_OVERRUN) on Node 24.13/Windows after copying
 * the entries, which fails `npm run build` (and therefore the `prepare` step of
 * an install). Walking the tree keeps the build deterministic on every host.
 * @param {string} from - source directory.
 * @param {string} to - destination directory; created when missing.
 */
function copyTree(from, to) {
  mkdirSync(to, { recursive: true })
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const source = path.join(from, entry.name)
    const target = path.join(to, entry.name)
    if (entry.isDirectory()) copyTree(source, target)
    else if (entry.isFile()) copyFileSync(source, target)
  }
}

mkdirSync(libUi, { recursive: true })
copyTree(srcAssets, libAssets)
copyFileSync(path.join(libAssets, 'client.js'), path.join(libUi, 'client.js'))
