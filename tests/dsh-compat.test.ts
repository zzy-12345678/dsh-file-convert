import fs from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import type { ToolDefinition } from '@deepseek-ai/dsh-tools'
import { resolveConfig } from '@deepseek-ai/cordis'
import { apply } from '../src/index.js'
import type { Config } from '../src/config.js'

const CONFIG: Config = {
  quality: 85,
  dpi: 150,
  timeoutMs: 120_000,
  batchMaxFiles: 500,
  outputRoots: [],
  maxInputMb: 2048,
  maxPdfPages: 200,
  maxOutputPixels: 16_000_000,
  uiAutoStart: false,
  uiTimeoutMin: 30,
}

const EXPECTED_NAMES = [
  'convert_file',
  'batch_convert',
  'inspect_file',
  'list_conversions',
  'optimize_file',
  'install_media_dependencies',
  'install_ocr_dependencies',
  'open_ui',
]

const VALID_ARGS: Record<string, Record<string, unknown>> = {
  convert_file: { input: 'C:/input.pdf', output_format: 'png' },
  batch_convert: { input_dir: 'C:/input', output_format: 'png' },
  inspect_file: { input: 'C:/input.pdf' },
  list_conversions: {},
  optimize_file: { input: 'C:/input.pdf', target_size_mb: 1 },
  install_media_dependencies: {},
  install_ocr_dependencies: {},
  open_ui: {},
}

function loadDefinitions(): ToolDefinition[] {
  const definitions: ToolDefinition[] = []
  const ctx = {
    tools: {
      register(definition: ToolDefinition) {
        definitions.push(definition)
        return () => {}
      },
    },
    logger: { debug() {}, info() {}, warn() {}, error() {} },
  }
  apply(ctx as never, CONFIG)
  return definitions
}

describe('DeepSeek Harness supported runtime compatibility', () => {
  it('declares the current host runtime peers and bundle patch', async () => {
    const manifest = JSON.parse(
      await fs.readFile(new URL('../package.json', import.meta.url), 'utf8'),
    ) as {
      dsh?: { bundle?: { patch?: string } }
      peerDependencies?: Record<string, string>
      engines?: { node?: string }
    }

    expect(manifest.dsh?.bundle?.patch).toBe('./cordis.patch.yml')
    expect(manifest.peerDependencies).toMatchObject({
      '@deepseek-ai/cordis': '4.0.5 || 4.1.0 || 4.2.1',
      '@deepseek-ai/dsh-tools': '0.2.1-rc.5 || 0.2.2-rc.1 || 0.2.2-rc.3 || 0.2.2-rc.5 || 0.3.0-rc.3 || 0.3.0-rc.4',
    })
    expect(manifest.engines?.node).toBe('^22.19.0 || >=24.0.0')
  })

  it('registers eight canonical-output definitions for the new tool runtime', () => {
    const definitions = loadDefinitions()
    expect(definitions.map((definition) => definition.name)).toEqual(EXPECTED_NAMES)

    for (const definition of definitions) {
      expect(definition.output.schema).toEqual({ type: 'string' })
      expect(definition.output.render(VALID_ARGS[definition.name], 'ok')).toEqual([
        { type: 'text', text: 'ok' },
      ])
      expect(definition.isConcurrencySafe).toBeTypeOf('function')
      expect(definition.isConcurrencySafe?.(VALID_ARGS[definition.name])).toBe(
        !definition.name.startsWith('install_'),
      )
    }
  })

  it('keeps strict argument validation in the installed runtime', async () => {
    const convert = loadDefinitions().find((definition) => definition.name === 'convert_file')
    await expect(convert?.execute({}, {} as never)).rejects.toMatchObject({
      code: 'INVALID_ARGS',
    })
  })

  it('normalizes and rejects configuration through the actual Cordis validator', async () => {
    const { Config } = await import('../src/config.js')
    const config = resolveConfig({ Config }, {}) as Config
    expect(config.quality).toBe(85)
    expect(config.uiAutoStart).toBe(false)
    expect(() => resolveConfig({ Config }, { quality: 101 })).toThrow()
  })
})
