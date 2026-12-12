import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const script = path.join(root, 'scripts', 'copy-ui-assets.mjs')
const srcAssets = path.join(root, 'src', 'ui', 'assets')
const libUi = path.join(root, 'lib', 'ui')
const libAssets = path.join(libUi, 'assets')

describe('build asset sync', () => {
  it('copies the page and the client bundle into lib/ui', () => {
    // Regression guard: fs.cpSync({ recursive: true }) aborted the process with
    // 0xC0000409 on Node 24.13/Windows, failing `npm run build` after copying.
    expect(() =>
      execFileSync(process.execPath, [script], { cwd: root, stdio: 'pipe' }),
    ).not.toThrow()

    const sources = fs.readdirSync(srcAssets).sort()
    const copies = fs.readdirSync(libAssets).sort()
    expect(copies).toEqual(sources)
    for (const name of sources) {
      expect(
        fs.readFileSync(path.join(libAssets, name)),
        name,
      ).toEqual(fs.readFileSync(path.join(srcAssets, name)))
    }

    // The package exports map points at lib/ui/client.js, so the bundle is
    // duplicated there as well.
    expect(fs.readFileSync(path.join(libUi, 'client.js'))).toEqual(
      fs.readFileSync(path.join(srcAssets, 'client.js')),
    )
  })

  it('leaves the source assets untouched', () => {
    const before = fs.readdirSync(srcAssets).sort()
    execFileSync(process.execPath, [script], { cwd: root, stdio: 'pipe' })
    expect(fs.readdirSync(srcAssets).sort()).toEqual(before)
  })
})
