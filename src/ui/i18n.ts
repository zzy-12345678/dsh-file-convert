/**
 * Interface copy for the local drag-and-drop page.
 *
 * The page is a single static document, so the server injects this catalog into
 * it (`window.__DSH_UI_I18N__` via the `__DSH_UI_I18N__` placeholder) and the
 * browser picks the locale from `?lang=`, the saved choice, then
 * `navigator.languages`. Keeping the catalog in TypeScript makes a missing or
 * extra key a compile error instead of an English leak at runtime, and lets the
 * tests assert locale parity.
 */

/** Locales the page ships with. `en` is the fallback. */
export type UiLocale = 'en' | 'ru' | 'zh'

/** Fallback locale used when the browser asks for a language we do not ship. */
export const DEFAULT_UI_LOCALE: UiLocale = 'en'

/** Every shipped locale, in the order the switcher shows them. */
export const UI_LOCALE_IDS: readonly UiLocale[] = ['en', 'ru', 'zh']

/** `<html lang>` value per locale. */
export const UI_HTML_LANG: Readonly<Record<UiLocale, string>> = {
  en: 'en',
  ru: 'ru',
  zh: 'zh-CN',
}

/**
 * English messages, the key source. `{name}` marks an interpolation slot that
 * `formatUiMessage` replaces; every locale must keep the same slots.
 */
const EN = {
  'doc.title': 'dsh-file-convert · local file conversion',
  'header.tagline': 'local-first · files never leave this machine',
  'lang.aria': 'Interface language',
  'status.loading': 'Loading the conversion matrix…',
  'status.summary': '{total} conversions, {available} available locally · timeout {timeout} min · limit {limit}',
  'status.failed': 'Could not load the conversion matrix (is the service ready?)',
  'status.retry': 'Retry',
  'drop.aria': 'Drop files or click to choose',
  'drop.title': 'Drop files here',
  'drop.sub': 'or click to choose · multiple files · one at a time, queued automatically',
  'footer.local':
    'Conversion runs on this machine (images, PDF and data work out of the box; audio/video, '
    + 'Office and PDF compression need ffmpeg / LibreOffice / Ghostscript installed).',
  'footer.upload':
    'Uploads go only to the local service on 127.0.0.1; timeout and size limits come from '
    + 'the server configuration.',
  'select.placeholder': 'Choose a target format',
  'select.group': 'Source format {from}',
  'select.experimental': ' (experimental)',
  'card.convert': 'Convert',
  'card.remove': 'Remove',
  'card.cancel': 'Cancel',
  'card.needTarget': 'Choose a target format first.',
  'queue.next': 'Starting soon…',
  'queue.position': 'Queued · {n} ahead',
  'upload.start': 'Uploading 0%',
  'upload.progress': 'Uploading {pct}%',
  'convert.running': 'Converting…',
  'error.network': 'Network error: the local service is not responding.',
  'error.cancelled': 'Cancelled.',
  'error.service': 'Service error (HTTP {status})',
  'error.code.unsupported_conversion': 'Unsupported conversion',
  'error.code.missing_dependency': 'Missing external tool',
  'error.code.invalid_input': 'Invalid input',
  'error.code.output_exists': 'Output file already exists',
  'error.code.timeout': 'Conversion timed out',
  'error.code.cancelled': 'Cancelled',
  'error.code.conversion_failed': 'Conversion failed',
  'error.http.upload_too_large': 'File exceeds the upload limit',
  'error.http.empty_upload': 'Empty upload',
  'error.http.internal_error': 'The local service failed, try again later',
  'warnings.separator': '; ',
  'thumb.title': 'Click to enlarge',
  'done.summary': 'Done: {from} → {to}, {in} → {out} in {sec}s',
  'unit.byte': 'B',
  'unit.kb': 'KB',
  'unit.mb': 'MB',
  'unit.gb': 'GB',
  'lightbox.close': 'Close preview',
  'lightbox.zoomIn': 'Zoom in',
  'lightbox.zoomOut': 'Zoom out',
  'lightbox.fit': 'Fit to window',
  'lightbox.reset': 'Reset zoom',
} as const

/** Message key union derived from the English source. */
export type UiMessageKey = keyof typeof EN

/** One complete locale. */
export type UiMessages = Record<UiMessageKey, string>

const RU: UiMessages = {
  'doc.title': 'dsh-file-convert · локальная конвертация файлов',
  'header.tagline': 'локально · файлы не покидают компьютер',
  'lang.aria': 'Язык интерфейса',
  'status.loading': 'Загружаем список возможностей…',
  'status.summary':
    'Преобразований: {total}, доступно на этом компьютере: {available} · таймаут {timeout} мин · лимит {limit}',
  'status.failed': 'Не удалось загрузить список возможностей (сервис не готов?)',
  'status.retry': 'Повторить',
  'drop.aria': 'Перетащите файлы или нажмите, чтобы выбрать',
  'drop.title': 'Перетащите файлы сюда',
  'drop.sub': 'или нажмите, чтобы выбрать · можно несколько · по одному, с автоматической очередью',
  'footer.local':
    'Конвертация идёт на этом компьютере (изображения, PDF и данные работают сразу; видео, аудио, '
    + 'Office и сжатие PDF требуют установленных ffmpeg / LibreOffice / Ghostscript).',
  'footer.upload':
    'Файлы отправляются только локальному сервису на 127.0.0.1; лимиты времени и размера заданы '
    + 'в настройках сервиса.',
  'select.placeholder': 'Выберите целевой формат',
  'select.group': 'Исходный формат {from}',
  'select.experimental': ' (эксперим.)',
  'card.convert': 'Преобразовать',
  'card.remove': 'Убрать',
  'card.cancel': 'Отмена',
  'card.needTarget': 'Сначала выберите целевой формат.',
  'queue.next': 'Скоро начнём…',
  'queue.position': 'В очереди · впереди {n}',
  'upload.start': 'Загрузка 0%',
  'upload.progress': 'Загрузка {pct}%',
  'convert.running': 'Конвертация…',
  'error.network': 'Сетевая ошибка: локальный сервис не отвечает.',
  'error.cancelled': 'Отменено.',
  'error.service': 'Ошибка сервиса (HTTP {status})',
  'error.code.unsupported_conversion': 'Неподдерживаемое преобразование',
  'error.code.missing_dependency': 'Не хватает внешней программы',
  'error.code.invalid_input': 'Недопустимый файл',
  'error.code.output_exists': 'Итоговый файл уже существует',
  'error.code.timeout': 'Превышено время конвертации',
  'error.code.cancelled': 'Отменено',
  'error.code.conversion_failed': 'Ошибка конвертации',
  'error.http.upload_too_large': 'Файл больше допустимого размера',
  'error.http.empty_upload': 'Пустая загрузка',
  'error.http.internal_error': 'Локальный сервис не смог обработать запрос, попробуйте ещё раз',
  'warnings.separator': '; ',
  'thumb.title': 'Нажмите, чтобы увеличить',
  'done.summary': 'Готово: {from} → {to}, {in} → {out}, за {sec} с',
  'unit.byte': 'Б',
  'unit.kb': 'КБ',
  'unit.mb': 'МБ',
  'unit.gb': 'ГБ',
  'lightbox.close': 'Закрыть просмотр',
  'lightbox.zoomIn': 'Увеличить',
  'lightbox.zoomOut': 'Уменьшить',
  'lightbox.fit': 'По размеру окна',
  'lightbox.reset': 'Сбросить масштаб',
}

const ZH: UiMessages = {
  'doc.title': 'dsh-file-convert · 本地文件转换',
  'header.tagline': '本地优先 · 文件不出本机',
  'lang.aria': '界面语言',
  'status.loading': '正在加载能力矩阵…',
  'status.summary': '共 {total} 种转换，本机可用 {available} 种 · 单次超时 {timeout} 分钟 · 上限 {limit}',
  'status.failed': '无法加载能力矩阵（服务未就绪？）',
  'status.retry': '重试',
  'drop.aria': '拖入或点击选择文件',
  'drop.title': '把文件拖到这里',
  'drop.sub': '或点击选择文件 · 支持多选 · 一次转换一个，自动排队',
  'footer.local':
    '转换在本机完成（图片/PDF/数据开箱即用；音视频/Office/PDF 压缩依赖本机已安装的 '
    + 'ffmpeg / LibreOffice / Ghostscript）。',
  'footer.upload': '上传仅发送到本机 127.0.0.1 服务，超时上限与大小限制见服务端配置。',
  'select.placeholder': '选择目标格式',
  'select.group': '源格式 {from}',
  'select.experimental': '（实验）',
  'card.convert': '开始转换',
  'card.remove': '移除',
  'card.cancel': '取消',
  'card.needTarget': '请先选择目标格式。',
  'queue.next': '即将开始…',
  'queue.position': '排队中 · 前面还有 {n} 个',
  'upload.start': '上传中 0%',
  'upload.progress': '上传中 {pct}%',
  'convert.running': '转换中…',
  'error.network': '网络错误：本地服务无响应。',
  'error.cancelled': '已取消。',
  'error.service': '服务错误（HTTP {status}）',
  'error.code.unsupported_conversion': '不支持的转换',
  'error.code.missing_dependency': '缺少外部依赖',
  'error.code.invalid_input': '输入无效',
  'error.code.output_exists': '输出文件已存在',
  'error.code.timeout': '转换超时',
  'error.code.cancelled': '已取消',
  'error.code.conversion_failed': '转换失败',
  'error.http.upload_too_large': '文件超出上传上限',
  'error.http.empty_upload': '上传内容为空',
  'error.http.internal_error': '本地服务处理失败，请稍后重试',
  'warnings.separator': '；',
  'thumb.title': '点击查看大图',
  'done.summary': '完成：{from} → {to}，{in} → {out}，用时 {sec}s',
  'unit.byte': 'B',
  'unit.kb': 'KB',
  'unit.mb': 'MB',
  'unit.gb': 'GB',
  'lightbox.close': '关闭预览',
  'lightbox.zoomIn': '放大',
  'lightbox.zoomOut': '缩小',
  'lightbox.fit': '适应窗口',
  'lightbox.reset': '重置缩放',
}

/** Complete catalog injected into the page. */
export const UI_MESSAGES: Readonly<Record<UiLocale, UiMessages>> = { en: EN, ru: RU, zh: ZH }

/** Every message key, useful for parity assertions. */
export const UI_MESSAGE_KEYS = Object.keys(EN) as readonly UiMessageKey[]

/**
 * Whether a value names a shipped locale.
 * @param value - candidate locale id.
 * @returns true when the catalog has it.
 */
export function isUiLocale(value: string): value is UiLocale {
  return (UI_LOCALE_IDS as readonly string[]).includes(value)
}

/**
 * Pick the best shipped locale from BCP 47 tags, first match wins.
 * @param tags - browser preference list, closest first.
 * @returns the matching locale, or the default when nothing matches.
 */
export function resolveUiLocale(tags: readonly string[] | undefined): UiLocale {
  for (const tag of tags ?? []) {
    const base = String(tag).trim().toLowerCase()
    if (base === '') continue
    if (base === 'ru' || base.startsWith('ru-')) return 'ru'
    if (base === 'zh' || base.startsWith('zh-')) return 'zh'
    if (base === 'en' || base.startsWith('en-')) return 'en'
  }
  return DEFAULT_UI_LOCALE
}

/**
 * Fill `{name}` slots of one message.
 * @param template - message text with optional `{name}` slots.
 * @param values - replacement values; an absent name keeps its slot.
 * @returns the formatted message.
 */
export function formatUiMessage(
  template: string,
  values: Readonly<Record<string, string | number>> = {},
): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name]
    return value === undefined ? match : String(value)
  })
}

/**
 * Serialize the catalog for the `__DSH_UI_I18N__` placeholder.
 * `<` is escaped so the JSON can never close the surrounding `<script>`.
 * @returns the JSON literal to inject into the page.
 */
export function uiMessagesJson(): string {
  return JSON.stringify(UI_MESSAGES).replace(/</g, '\\u003c')
}
