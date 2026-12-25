import { useState } from 'react'
import { Camera, Pause, Play, Turtle, Volume2, X } from 'lucide-react'
import type { Lang } from './api'
import { translate } from './ActivityUI'
import { guides } from './mouthContent.mjs'
import { useCamera } from './useCamera'

const tongues = {
  rest: 'M168 150 C150 132 118 128 92 136 C84 139 84 148 92 150 Z',
  teeth: 'M168 150 C150 132 112 122 79 108 C70 105 68 115 76 121 C88 134 92 146 100 150 Z',
  back: 'M170 150 C172 118 160 96 146 98 C128 101 122 134 96 140 C88 143 90 150 98 150 Z',
  low: 'M168 154 C148 146 118 144 90 148 C83 150 84 156 91 157 Z',
}

/** Side view of the lips, teeth and tongue. The face looks to the left. */
export function MouthPicture({
  id,
  playing = true,
  slow = false,
}: {
  id: string
  playing?: boolean
  slow?: boolean
}) {
  const { jaw, lips, tongue } = guides[id]
  return (
    <svg
      viewBox="20 20 200 190"
      className="mouth-picture"
      data-playing={playing}
      data-slow={slow}
      style={
        {
          '--jaw': jaw + 'px',
          '--lip': (lips === 'closed' ? -7 : lips === 'teeth' ? -8 : 0) + 'px',
          '--lip-in': (lips === 'teeth' ? 15 : 0) + 'px',
        } as React.CSSProperties
      }
      aria-hidden="true"
    >
      <path
        d="M86 24 C72 44 70 58 44 76 C40 82 50 86 58 86 L58 98 C54 104 60 108 70 106 L200 106 L200 24 Z"
        fill="#ffd9b8"
        stroke="#a5633a"
        strokeWidth="3"
      />
      <path d="M74 106 C92 82 150 76 178 104 L186 146 L198 146 L198 106 Z" fill="#c9545c" opacity=".85" />
      <g className="mouth-jaw">
        <path
          d="M62 120 C54 122 54 134 64 136 C56 148 62 172 88 176 L200 180 L200 150 L76 150 L76 122 Z"
          fill="#ffd9b8"
          stroke="#a5633a"
          strokeWidth="3"
        />
        <rect x="77" y="118" width="8" height="18" rx="3" fill="#fff" stroke="#b9a894" />
        <path
          className="mouth-lip"
          d="M76 118 C62 114 52 120 55 129 C58 137 72 136 77 131 Z"
          fill="#e0717d"
        />
        <path className="tongue-rest" d={tongues.rest} fill="#f0808d" stroke="#b24a59" strokeWidth="2.5" />
        <path
          className="tongue-target"
          d={tongues[tongue]}
          fill="#f0808d"
          stroke="#b24a59"
          strokeWidth="2.5"
        />
      </g>
      <path d="M76 111 C64 112 52 107 55 98 C58 92 70 94 77 98 Z" fill="#e0717d" />
      <rect x="77" y="100" width="8" height="16" rx="3" fill="#fff" stroke="#b9a894" />
    </svg>
  )
}

export function MouthGuide({
  id,
  lang,
  camera,
  busy,
  speak,
}: {
  id: string
  lang: Lang
  camera: boolean
  busy: boolean
  speak: (line: string) => void
}) {
  const t = translate(lang)
  const mirror = useCamera('user')
  const [playing, setPlaying] = useState(true)
  const [slow, setSlow] = useState(false)
  const line = t(...guides[id].text)
  return (
    <section className="mouth-guide" aria-label={t('Mouth picture', 'মুখের ছবি')}>
      <div className="mouth-views">
        <MouthPicture id={id} playing={playing} slow={slow} />
        <div className="camera-view mirror" data-on={mirror.on} hidden={!mirror.on}>
          <video ref={mirror.video} muted playsInline aria-label={t('My mirror', 'আমার আয়না')} />
        </div>
      </div>
      <p>{line}</p>
      <div className="act-actions">
        <button className="secondary" onClick={() => setPlaying(!playing)}>
          {playing ? <Pause /> : <Play />}
          {playing ? t('Hold still', 'থামাও') : t('Move', 'চালাও')}
        </button>
        <button className="secondary" aria-pressed={slow} onClick={() => setSlow(!slow)}>
          <Turtle />
          {t('Slow', 'ধীরে')}
        </button>
        <button className="secondary" disabled={busy} onClick={() => speak(line)}>
          <Volume2 />
          {t('Listen', 'শোনো')}
        </button>
        {camera && (
          <button className="secondary" onClick={() => (mirror.on ? mirror.stop() : void mirror.start())}>
            {mirror.on ? <X /> : <Camera />}
            {mirror.on ? t('Close mirror', 'আয়না বন্ধ') : t('Mirror', 'আয়না')}
          </button>
        )}
      </div>
      {mirror.error && <p role="alert">{t('The mirror is not available.', 'আয়না চালু করা যায়নি।')}</p>}
    </section>
  )
}
