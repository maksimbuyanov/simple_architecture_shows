import { combine } from './combine.mjs'

const lesson = () => new URL(location.href).searchParams.get('v') === 'r1XB9-VrdOk'
if (lesson() && window.MediaSource) collect()

function collect() {
  const groups = new Map()
  const button = document.createElement('button')
  button.style.cssText = 'position:fixed;top:64px;right:16px;z-index:2147483647;background:#153b41;color:white;border:1px solid #61cab7;border-radius:12px;padding:12px;font:14px system-ui;cursor:pointer;max-width:330px'
  const mount = () => document.documentElement.append(button)
  if (document.documentElement) mount()
  else document.addEventListener('DOMContentLoaded', mount, {once:true})
  const original = MediaSource.prototype.addSourceBuffer
  let stopped = false, busy = false
  function stop(message) {
    stopped = true
    if (MediaSource.prototype.addSourceBuffer === add) MediaSource.prototype.addSourceBuffer = original
    groups.clear()
    button.textContent = message
    button.disabled = true
  }
  for (const event of ['encrypted','waitingforkey']) {
    document.addEventListener(event, () => stop('Зашифрованный поток. Сбор остановлен.'), true)
  }
  function add(type) {
    const buffer = original.call(this, type)
    const kind = type.split('/')[0]
    if (!lesson() || !['audio','video'].includes(kind)) return buffer
    const group = groups.get(this) || {audio:[], video:[], size:0}
    groups.set(this, group)
    const append = buffer.appendBuffer
    buffer.appendBuffer = function(data) {
      if (stopped || !lesson()) return append.call(this, data)
      let part
      try { part = new Blob([data]) }
      catch {
        stop('Не удалось скопировать фрагмент.')
        return append.call(this, data)
      }
      const result = append.call(this, data)
      group[kind].push(part)
      group.size += part.size
      if (group.size > 1200 * 1024 ** 2) stop('Превышен лимит 1200 МБ. Сбор остановлен.')
      return result
    }
    buffer.addEventListener('error', () => stop('Ошибка буфера. Перезагрузите урок.'))
    return buffer
  }
  MediaSource.prototype.addSourceBuffer = add
  const best = () => [...groups.values()].filter(g => g.video.length && g.audio.length)
    .sort((a,b) => b.size-a.size)[0]
  function update() {
    if (busy || stopped) return
    const group = best()
    button.disabled = !group
    button.textContent = group ? 'Сохранить MKV · ' + (group.size / 1048576).toFixed(1) + ' МБ' : 'Жду видео и звук…'
  }
  update()
  const timer = setInterval(() => {
    if (stopped) clearInterval(timer)
    else if (!lesson()) {
      if (MediaSource.prototype.addSourceBuffer === add) MediaSource.prototype.addSourceBuffer = original
      clearInterval(timer)
      update()
    } else update()
  }, 1000)
  button.onclick = async event => {
    if (!event.isTrusted || busy || stopped) return
    const group = best()
    if (!group) return
    busy = true
    button.textContent = 'Собираю дорожки…'
    try {
      const {file, spans} = await combine(new Blob(group.video), new Blob(group.audio))
      if (stopped) return
      const partial = spans.some(s => s.first > 1 || s.end < 2626 || s.end > 2629)
      if (partial && !confirm('Дорожки не охватывают весь урок. Сохранить доступную часть?')) return
      const link = document.createElement('a')
      link.download = '06-root-folders' + (partial ? '-partial' : '') + '.mkv'
      link.href = URL.createObjectURL(file)
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 60000)
    } catch (error) {
      alert('Ошибка сборки: ' + error.message)
    } finally {
      busy = false
      update()
    }
  }
}
