/**
 * dsh-file-convert client bundle: injected into the DSH desktop web client
 * (see the `dsh.client` block in package.json). Mounts the drag-and-drop
 * converter as a "conversation.view" slot tab; the view is an iframe over the
 * routes the plugin registers on the host web server at /dsh-file-convert.
 *
 * Same integration contract as dsh-plugin-beyond-simulator:
 *   window.__ModuleLoader__.load({ id, factory(load) -> { inject, apply } })
 */
;(function () {
  'use strict'
  window.__ModuleLoader__.load({
    id: 'dsh-file-convert',
    factory: function (load) {
      var react = load('react')
      var h = react.createElement

      var IFRAME_STYLE = {
        width: '100%',
        height: '100%',
        border: '0',
        borderRadius: '10px',
        // Transparent so the page's own light/dark theme (prefers-color-scheme)
        // sits seamlessly on the host's background without a dark flash.
        background: 'transparent',
        minHeight: '480px',
      }

      function ConverterView() {
        return h('iframe', {
          src: '/dsh-file-convert/',
          title: 'dsh-file-convert',
          style: IFRAME_STYLE,
        })
      }

      // The tab label follows the browser language; the page itself localizes
      // the whole UI (see src/ui/i18n.ts).
      var LABELS = { en: 'File converter', ru: 'Конвертер файлов', zh: '文件转换' }

      function tabLabel() {
        var tags = (typeof navigator !== 'undefined' && navigator && navigator.languages && navigator.languages.length)
          ? navigator.languages
          : [(typeof navigator !== 'undefined' && navigator && navigator.language) || '']
        for (var i = 0; i < tags.length; i += 1) {
          var tag = String(tags[i]).toLowerCase()
          if (tag.indexOf('ru') === 0) return LABELS.ru
          if (tag.indexOf('zh') === 0) return LABELS.zh
          if (tag.indexOf('en') === 0) return LABELS.en
        }
        return LABELS.en
      }

      var mod = {}
      mod.inject = ['slots']
      mod.apply = function (ctx) {
        ctx.slots.inject('conversation.view', function () {
          return ctx.slots.register(
            {
              name: 'conversation.view',
              id: 'dsh-file-convert',
              order: 30,
              label: tabLabel,
            },
            ConverterView,
          )
        })
      }
      return mod
    },
  })
})()
