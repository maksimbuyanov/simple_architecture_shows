import { Input, BlobSource, MP4, WEBM, EncodedPacketSink, Output, MkvOutputFormat,
  BufferTarget, EncodedVideoPacketSource, EncodedAudioPacketSource } from 'mediabunny'

export async function combine(video, audio) {
  const inputs = [video, audio].map(blob => new Input({
    source: new BlobSource(blob), formats: [MP4, WEBM]
  }))
  try {
    const tracks = await Promise.all([inputs[0].getPrimaryVideoTrack(), inputs[1].getPrimaryAudioTrack()])
    const output = new Output({format: new MkvOutputFormat(), target: new BufferTarget()})
    const sources = [new EncodedVideoPacketSource(await tracks[0].getCodec()),
      new EncodedAudioPacketSource(await tracks[1].getCodec())]
    output.addVideoTrack(sources[0])
    output.addAudioTrack(sources[1])
    await output.start()
    const spans = await Promise.all(tracks.map(async (track, i) => {
      const decoderConfig = await track.getDecoderConfig()
      let first, end = 0
      for await (const packet of new EncodedPacketSink(track).packets()) {
        await sources[i].add(packet, first === undefined ? {decoderConfig} : undefined)
        first ??= packet.timestamp
        end = Math.max(end, packet.timestamp + packet.duration)
      }
      sources[i].close()
      if (first === undefined) throw Error('Пустая дорожка')
      return {first, end}
    }))
    await output.finalize()
    return {spans, file: new Blob([output.target.buffer], {type:'video/x-matroska'})}
  } finally {
    inputs.forEach(input => input.dispose())
  }
}
