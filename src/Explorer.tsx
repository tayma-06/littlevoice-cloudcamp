import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Camera, Check, CircleCheck, Volume2, X } from 'lucide-react'
import { bestThing, colors, nameOf, sentenceFor, things } from './objectContent.mjs'
import { Controls, Progress, translate, type Props } from './ActivityUI'
import type { AttemptDetail } from './api'
import type { Detector } from './detector'
import { stopSpeech } from './speech'
import { useCamera } from './useCamera'

type Phase = 'ready' | 'loading' | 'looking' | 'ask' | 'color' | 'match' | 'say'
const steps: Phase[] = ['color', 'match', 'say']

function options(id: string) {
  const others = Object.keys(things)
    .filter((key) => key !== id)
    .sort(() => Math.random() - 0.5)
  return [id, ...others.slice(0, 2)].sort(() => Math.random() - 0.5)
}

export default function Explorer({
  lang,
  speak,
  menu,
  finish,
}: Pick<Props, 'lang' | 'speak'> & { menu: () => void; finish: (detail: AttemptDetail) => void }) {
  const t = translate(lang)
  const camera = useCamera('environment')
  const [phase, setPhase] = useState<Phase>('ready')
  const [id, setId] = useState('')
  const [cards, setCards] = useState<string[]>([])
  const [color, setColor] = useState<number>()
  const [retry, setRetry] = useState(false)
  const [failed, setFailed] = useState(false)
  const detector = useRef<Detector | null>(null)
  const alive = useRef(true)
  const declined = useRef(new Set<string>())
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      detector.current?.dispose()
      detector.current = null
    }
  }, [])
  const thing = things[id]

  async function look() {
    stopSpeech()
    setFailed(false)
    setPhase('loading')
    try {
      if (!detector.current) {
        const next = await (await import('./detector')).openDetector()
        if (!alive.current) return next.dispose()
        detector.current = next
      }
      await camera.start()
      if (alive.current) setPhase('looking')
    } catch {
      if (!alive.current) return
      setFailed(true)
      setPhase('ready')
    }
  }
  useEffect(() => {
    if (phase !== 'looking') return
    if (!camera.on) {
      // Hidden tabs, a denied permission and the Break button all return to the start.
      setPhase('ready')
      return
    }
    let timer = 0
    let current = true
    let last = ''
    async function scan() {
      const view = camera.video.current
      if (view && view.readyState >= 2 && detector.current) {
        const seen = await detector.current.detect(view, 8, 0.4).catch(() => [])
        if (!current) return
        const found = bestThing(seen.filter((d) => !declined.current.has(d.class)))
        // Two views in a row must agree before asking.
        if (found && found === last) {
          camera.stop()
          setId(found)
          setPhase('ask')
          return
        }
        last = found ?? ''
      }
      timer = window.setTimeout(scan, 400)
    }
    void scan()
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [phase, camera.on])

  function reset() {
    camera.stop()
    setPhase('ready')
    setId('')
    setColor(undefined)
    setRetry(false)
  }
  function answer(yes: boolean) {
    if (!yes) {
      declined.current.add(id)
      void look()
      return
    }
    declined.current.clear()
    setCards(options(id))
    setColor(undefined)
    setRetry(false)
    setPhase('color')
    speak(t(...nameOf(thing)))
  }
  const next = () => {
    stopSpeech()
    if (phase === 'color') setPhase('match')
    else if (phase === 'match') setPhase('say')
    else finish({ activity: 'explore', mode: 'picture', cue: false, level: 1 })
  }
  const card = thing && (
    <div className="found-thing">
      <span aria-hidden="true">{thing.icon}</span>
      <h2 aria-live="polite">{t(...nameOf(thing))}</h2>
    </div>
  )
  const searching = phase === 'looking' || phase === 'loading'
  return (
    <div className="act-step explorer">
      <Controls
        lang={lang}
        back={t('All games', 'সব খেলা')}
        menu={menu}
        pause={() => searching && reset()}
        skip={() => (steps.includes(phase) ? next() : menu())}
      />
      {steps.includes(phase) && <Progress step={steps.indexOf(phase) + 1} total={3} />}
      {(phase === 'ready' || searching) && (
        <>
          <h2>
            {searching
              ? t('Point at one thing', 'একটি জিনিস দেখাও')
              : t('What can we find?', 'আমরা কী খুঁজে পাব?')}
          </h2>
          <div className="camera-view" data-on={camera.on}>
            <video ref={camera.video} muted playsInline aria-label={t('Camera view', 'ক্যামেরার ছবি')} />
            {!camera.on && <Camera size={70} aria-hidden="true" />}
          </div>
          <p role="status">
            {phase === 'loading'
              ? t('Getting the camera ready…', 'ক্যামেরা প্রস্তুত হচ্ছে…')
              : searching
                ? t('Looking… Hold it still and close.', 'দেখছি… জিনিসটি কাছে এনে স্থির রাখো।')
                : t(
                    'Ask a grown-up to start the camera. Pictures are not saved or sent.',
                    'বড়দের ক্যামেরা চালু করতে বলো। কোনো ছবি রাখা বা পাঠানো হয় না।',
                  )}
          </p>
          {(failed || camera.error) && (
            <p role="alert">
              {t(
                'The camera game is not available now. Try another game.',
                'ক্যামেরার খেলা এখন চলছে না। অন্য খেলা বেছে নাও।',
              )}
            </p>
          )}
          <div className="act-actions">
            {searching ? (
              <button className="secondary" onClick={reset}>
                <X />
                {t('Stop camera', 'ক্যামেরা বন্ধ')}
              </button>
            ) : (
              <button className="primary" onClick={() => void look()}>
                <Camera />
                {t('Start camera', 'ক্যামেরা চালু')}
              </button>
            )}
          </div>
        </>
      )}
      {phase === 'ask' && (
        <>
          <p>{t('It might be this. Is it right?', 'এটা হতে পারে। ঠিক আছে?')}</p>
          {card}
          <div className="act-actions">
            <button className="primary" onClick={() => answer(true)}>
              <Check />
              {t('Yes', 'হ্যাঁ')}
            </button>
            <button className="secondary" onClick={() => answer(false)}>
              <X />
              {t('No, look again', 'না, আবার দেখো')}
            </button>
          </div>
        </>
      )}
      {steps.includes(phase) && card}
      {phase === 'color' && (
        <>
          <h3>{t('What color is yours?', 'তোমারটার রং কী?')}</h3>
          <div className="color-options">
            {colors.map(([en, bn, value], i) => (
              <button
                key={en}
                className="word"
                aria-pressed={color === i}
                onClick={() => {
                  setColor(i)
                  speak(t(en, bn))
                }}
              >
                <span style={{ background: value }} aria-hidden="true" />
                {t(en, bn)}
              </button>
            ))}
          </div>
        </>
      )}
      {phase === 'match' && (
        <>
          <h3>{t('Find the same picture', 'একই ছবি খুঁজে নাও')}</h3>
          <div className="play-options" data-count={3}>
            {cards.map((key) => (
              <button
                key={key}
                className="word"
                onClick={() => {
                  setRetry(key !== id)
                  if (key === id) setPhase('say')
                }}
              >
                <span className="game-picture" aria-hidden="true">
                  {things[key].icon}
                </span>
                <span>{t(...nameOf(things[key]))}</span>
              </button>
            ))}
          </div>
          {retry && <p role="status">{t('Try another picture.', 'আরেকটি ছবি চেষ্টা করো।')}</p>}
        </>
      )}
      {phase === 'say' && (
        <>
          <h3>{t(...sentenceFor(thing))}</h3>
          <p>{t('Say it, point to it, or tap to hear it.', 'বলো, দেখাও বা চাপ দিয়ে শোনো।')}</p>
        </>
      )}
      {steps.includes(phase) && (
        <div className="act-actions">
          <button
            className="secondary"
            onClick={() => speak(phase === 'say' ? t(...sentenceFor(thing)) : t(...nameOf(thing)))}
          >
            <Volume2 />
            {t('Listen', 'শোনো')}
          </button>
          {phase !== 'match' && (
            <button className="primary" disabled={phase === 'color' && color === undefined} onClick={next}>
              {phase === 'say' ? <CircleCheck /> : null}
              {phase === 'say' ? t('Finish', 'শেষ করি') : t('Next', 'পরেরটি')}
              <ArrowRight />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
