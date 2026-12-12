import fs from 'node:fs/promises'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { startUiServer } from '../src/ui/server.js'
import { tmpDir, writeTransparentPng } from './helpers.js'

const server = await startUiServer({ port: 0, workRoot: await tmpDir('dsh-ui-test-') })
const tiny = await startUiServer({ port: 0, workRoot: await tmpDir('dsh-ui-tiny-'), maxUploadBytes: 10 })
afterAll(async () => {
  await server.close()
  await tiny.close()
})

const api = (path: string, init?: RequestInit) =>
  fetch(new URL(path, server.url), {
    ...init,
    headers: { 'x-dsh-token': server.token, ...(init?.headers ?? {}) },
  })

describe('local web UI server', () => {
  it('serves the drag-and-drop page with an injected session token and the UI catalog', async () => {
    const page = await (await fetch(server.url)).text()
    // Copy lives in the catalog, not in the markup: the shell carries keys only.
    expect(page).toContain('data-i18n="drop.title"')
    expect(page).toContain('"drop.title":"Перетащите файлы сюда"')
    expect(page).toContain('"drop.title":"把文件拖到这里"')
    expect(page).toContain('"drop.title":"Drop files here"')
    // Both placeholders are substituted before the page leaves the server.
    expect(page).toContain(server.token)
    expect(page).not.toContain('__DSH_UI_TOKEN__')
    expect(page).not.toContain('__DSH_UI_I18N__')
    // standalone mode is mounted at the origin root, so the base is empty
    expect(page).toContain("const BASE = '';")
  })

  it('never assigns innerHTML: dynamic DOM stays in createElement/textContent', async () => {
    const page = await (await fetch(server.url)).text()
    // Regression guard for the CodeQL "DOM text reinterpreted as HTML" finding:
    // file names and server strings must never re-enter the HTML parser.
    expect(page).not.toMatch(/innerHTML\s*=/)
  })

  it('rejects API calls without the session token and cross-origin calls', async () => {
    expect((await fetch(new URL('api/conversions', server.url))).status).toBe(403)
    expect(
      (
        await fetch(new URL('api/conversions', server.url), {
          headers: { 'x-dsh-token': 'wrong-token' },
        })
      ).status,
    ).toBe(403)
    expect(
      (
        await fetch(new URL('api/conversions', server.url), {
          headers: { 'x-dsh-token': server.token, origin: 'https://evil.example' },
        })
      ).status,
    ).toBe(403)
  })

  it('accepts same-origin POSTs carrying an Origin header, including loopback spellings', async () => {
    // Browsers always send Origin on cross-method POSTs; the server must
    // compare against the request's Host (with port), not a portless base.
    const withOrigin = await fetch(new URL('api/conversions', server.url), {
      headers: { 'x-dsh-token': server.token, origin: server.url.replace(/\/$/, '') },
    })
    expect(withOrigin.status).toBe(200)

    const localhostUrl = server.url.replace('127.0.0.1', 'localhost')
    const viaLocalhost = await fetch(new URL('api/conversions', localhostUrl), {
      headers: { 'x-dsh-token': server.token, origin: localhostUrl.replace(/\/$/, '') },
    })
    expect(viaLocalhost.status).toBe(200)
  })

  it('reports the capability matrix and limits', async () => {
    const data = (await (await api('api/conversions')).json()) as {
      conversions: Array<{ from: string; to: string }>
      limits: { timeoutMinutes: number }
    }
    expect(data.conversions.length).toBe(26)
    expect(data.limits.timeoutMinutes).toBeGreaterThan(0)
  })

  it('uploads a png, converts it to jpg, and serves the download', async () => {
    const dir = await tmpDir()
    const png = await writeTransparentPng(dir)
    const res = await api('api/convert?name=sample.png&to=jpg', {
      method: 'POST',
      body: await fs.readFile(png),
    })
    const data = (await res.json()) as {
      ok: boolean
      from: string
      to: string
      files: Array<{ url: string; bytes: number }>
    }
    expect(data.ok).toBe(true)
    expect(data.from).toBe('png')
    expect(data.to).toBe('jpg')

    const download = await fetch(new URL(data.files[0].url, server.url))
    expect(download.status).toBe(200)
    const bytes = Buffer.from(await download.arrayBuffer())
    // JPEG magic
    expect(bytes.subarray(0, 3)).toEqual(Buffer.from([0xff, 0xd8, 0xff]))
    expect(bytes.length).toBe(data.files[0].bytes)
  })

  it('refuses unknown targets and wrong directions with a convertible message', async () => {
    const dir = await tmpDir()
    const png = await writeTransparentPng(dir)
    const unknown = (await (
      await api('api/convert?name=sample.png&to=exe', { method: 'POST', body: await fs.readFile(png) })
    ).json()) as { ok: boolean; code: string }
    expect(unknown.ok).toBe(false)
    expect(unknown.code).toBe('unsupported_conversion')

    const wrongDirection = (await (
      await api('api/convert?name=sample.png&to=mp3', { method: 'POST', body: await fs.readFile(png) })
    ).json()) as { ok: boolean; from: string; code: string }
    expect(wrongDirection.ok).toBe(false)
    expect(wrongDirection.from).toBe('png')
  })

  it('blocks path traversal in download ids', async () => {
    const escape = encodeURIComponent('../../secrets.txt')
    expect((await fetch(`${server.url}api/download/${escape}?token=${server.token}`)).status).toBe(400)
    expect((await fetch(`${server.url}api/download/not-a-uuid/whatever.txt?token=${server.token}`)).status).toBe(400)
  })

  it('refuses uploads above the configured size limit', async () => {
    const res = await fetch(new URL('api/convert?name=big.png&to=jpg', tiny.url), {
      method: 'POST',
      headers: { 'x-dsh-token': tiny.token },
      body: Buffer.alloc(100, 1),
    })
    expect([413, 500]).toContain(res.status)
    const data = (await res.json()) as { error: string; code?: string }
    expect(data.error).toContain('limit')
    if (res.status === 413) expect(data.code).toBe('upload_too_large')
  })

  it('returns a fixed message and code for unexpected failures', async () => {
    // A file where the per-job workspace directory must go makes mkdir fail
    // with a message that names the private path; that text must not leak.
    const dir = await tmpDir('dsh-ui-leak-')
    const leaky = await startUiServer({ port: 0, workRoot: dir })
    try {
      await fs.writeFile(path.join(dir, 'jobs'), 'not a directory')
      const res = await fetch(new URL('api/convert?name=probe.png&to=jpg', leaky.url), {
        method: 'POST',
        headers: { 'x-dsh-token': leaky.token },
        body: Buffer.from('x'),
      })
      expect(res.status).toBe(500)
      const body = (await res.json()) as { error: string; code: string }
      expect(body).toEqual({ error: 'Internal server error.', code: 'internal_error' })
      expect(JSON.stringify(body)).not.toContain(dir)
    } finally {
      await leaky.close()
    }
  })

  it('never offers to bind a non-loopback interface', async () => {
    await expect(startUiServer({ port: 0, host: '0.0.0.0' })).rejects.toThrow(/loopback/)
  })
})
