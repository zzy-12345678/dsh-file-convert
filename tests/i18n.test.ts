import { describe, expect, it } from 'vitest'
import {
  DEFAULT_UI_LOCALE,
  UI_HTML_LANG,
  UI_LOCALE_IDS,
  UI_MESSAGES,
  UI_MESSAGE_KEYS,
  formatUiMessage,
  isUiLocale,
  resolveUiLocale,
  uiMessagesJson,
} from '../src/ui/i18n.js'

/** Interpolation slot names of one message, sorted so order does not matter. */
const slots = (text: string): string[] =>
  [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1] as string).sort()

describe('UI message catalog', () => {
  it('ships every key in every locale with non-empty copy', () => {
    expect(UI_MESSAGE_KEYS.length).toBeGreaterThan(40)
    for (const locale of UI_LOCALE_IDS) {
      expect(Object.keys(UI_MESSAGES[locale]).sort()).toEqual([...UI_MESSAGE_KEYS].sort())
      for (const key of UI_MESSAGE_KEYS) {
        expect(UI_MESSAGES[locale][key].trim(), `${locale}/${key}`).not.toBe('')
      }
    }
  })

  it('keeps the same interpolation slots in every locale', () => {
    for (const key of UI_MESSAGE_KEYS) {
      const expected = slots(UI_MESSAGES.en[key])
      for (const locale of UI_LOCALE_IDS) {
        expect(slots(UI_MESSAGES[locale][key]), `${locale}/${key}`).toEqual(expected)
      }
    }
  })

  it('renders the local copy that actually differs between locales', () => {
    expect(UI_MESSAGES.ru['drop.title']).toBe('Перетащите файлы сюда')
    expect(UI_MESSAGES.zh['drop.title']).toBe('把文件拖到这里')
    expect(UI_MESSAGES.en['drop.title']).toBe('Drop files here')
  })
})

describe('locale resolution', () => {
  it('prefers the first tagged language it ships', () => {
    expect(resolveUiLocale(['ru-RU', 'en-US'])).toBe('ru')
    expect(resolveUiLocale(['zh-CN'])).toBe('zh')
    expect(resolveUiLocale(['en-GB', 'ru'])).toBe('en')
    expect(resolveUiLocale(['de-DE', 'ru-RU'])).toBe('ru')
  })

  it('falls back to English when nothing matches', () => {
    expect(resolveUiLocale(['de-DE', 'fr'])).toBe(DEFAULT_UI_LOCALE)
    expect(resolveUiLocale([])).toBe(DEFAULT_UI_LOCALE)
    expect(resolveUiLocale(undefined)).toBe(DEFAULT_UI_LOCALE)
  })

  it('recognises shipped locale ids', () => {
    for (const locale of UI_LOCALE_IDS) {
      expect(isUiLocale(locale)).toBe(true)
      expect(UI_HTML_LANG[locale]).not.toBe('')
    }
    expect(isUiLocale('de')).toBe(false)
    expect(isUiLocale('')).toBe(false)
  })
})

describe('message formatting', () => {
  it('fills named slots and leaves unknown ones untouched', () => {
    const template = UI_MESSAGES.en['queue.position']
    expect(formatUiMessage(template, { n: 3 })).toBe('Queued · 3 ahead')
    expect(formatUiMessage('{a}-{b}', { a: 'x' })).toBe('x-{b}')
    expect(formatUiMessage(template)).toBe(template)
  })

  it('formats every localized summary without throwing', () => {
    for (const locale of UI_LOCALE_IDS) {
      const text = formatUiMessage(UI_MESSAGES[locale]['status.summary'], {
        total: 26, available: 23, timeout: 30, limit: '2.0 GB',
      })
      expect(text).not.toContain('{total}')
      expect(text).toContain('26')
    }
  })
})

describe('server injection payload', () => {
  it('serializes the catalog as one JSON literal that cannot close a script tag', () => {
    const json = uiMessagesJson()
    expect(json).not.toContain('<')
    expect(JSON.parse(json)).toEqual(UI_MESSAGES)
  })
})
