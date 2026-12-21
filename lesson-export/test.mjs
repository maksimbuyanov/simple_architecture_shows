import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync as run} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const dir = fs.mkdtempSync(join(tmpdir(), 'lesson-check-'))
const video = join(dir,'video.mp4'), audio = join(dir,'audio.webm'), result = join(dir,'result.mkv')
run('ffmpeg',['-v','error','-f','lavfi','-i','testsrc2=s=320x180:r=15:d=3','-f','lavfi','-i','sine=d=3','-c:v','libsvtav1','-preset','12','-movflags','frag_keyframe+empty_moov','-an',video,'-vn','-c:a','libopus','-live','1',audio])
let button, saved
globalThis.location = { href:'https://www.youtube.com/watch?v=r1XB9-VrdOk' }
globalThis.document = Object.assign(new EventTarget(), {
  documentElement:{append(el){button=el}},
  createElement(){return {style:{},click(){saved=this.href}}}
})
globalThis.confirm = () => true
globalThis.alert = message => assert.fail(message)
globalThis.MediaSource = class {
  addSourceBuffer(){return Object.assign(new EventTarget(),{appendBuffer(){}})}
}
globalThis.window = globalThis
const original = MediaSource.prototype.addSourceBuffer
await import('./extension/lesson.js')
const source = new MediaSource()
for (const [type,path] of [['video/mp4',video],['audio/webm',audio]]) {
  const track = source.addSourceBuffer(type)
  const data = fs.readFileSync(path)
  for(let i=0;i<data.length;i+=777) track.appendBuffer(data.subarray(i,i+777))
}
await button.onclick({isTrusted:true})
fs.writeFileSync(result,new Uint8Array(await (await fetch(saved)).arrayBuffer()))
const info = JSON.parse(run('ffprobe',['-v','error','-show_entries','stream=codec_name:format=duration','-of','json',result]))
assert.deepEqual(info.streams.map(s=>s.codec_name), ['av1','opus'])
assert.ok(Math.abs(Number(info.format.duration)-3)<0.05)
run('ffmpeg',['-v','error','-xerror','-i',result,'-f','null','-'])
document.dispatchEvent(new Event('encrypted'))
assert.equal(MediaSource.prototype.addSourceBuffer,original)
assert.match(button.textContent,/остановлен/)
console.log(info,button.textContent)
process.exit(0)
