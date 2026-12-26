import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, SkipForward, Sparkles, Star } from 'lucide-react'
import type { Lang, State, Post, AttemptDetail, Observe } from './api'
import { stopSpeech } from './speech'
import { ActivityIcon } from './FriendArt'
import './extras.css'
import { Picture, type Tile } from './words'

export type Props = {
  mode: 'play' | 'story' | 'adventure'
  lang: Lang
  name: string
  words: Tile[]
  speak: (line: string, parts?: { text: string; audio?: string }[]) => void
  state: State
  post: Post
  observe: Observe
  onComplete: (detail: AttemptDetail) => void
}
export type Pair = [string, string]
// Wording corrected by an administrator replaces the built-in activity text.
let corrections = new Map<string, Pair>()
export function setCorrections(lines: [string, Pair][]) {
  corrections = new Map(lines)
}
export const corrected = (pair: Pair): Pair => corrections.get(pair.join('|')) ?? pair
export const translate = (l: Lang) => (en: string, bn: string) => corrected([en, bn])[l === 'bn' ? 1 : 0]

export function Controls({
  lang,
  back,
  menu,
  skip,
  pause,
}: {
  lang: Lang
  back: string
  menu: () => void
  skip: () => void
  pause?: () => void
}) {
  const t = translate(lang)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const panel=dialog.current?.closest('.practice')
    if(panel&&panel.getBoundingClientRect().top < 0) panel.scrollIntoView({block:'start'})
  },[])
  return (
    <div className="act-controls">
      <button
        className="link-btn"
        onClick={() => {
          stopSpeech()
          menu()
        }}
      >
        <ArrowLeft size={18} />
        {back}
      </button>
      <button
        className="secondary"
        onClick={() => {
          stopSpeech()
          pause?.()
          dialog.current?.showModal()
        }}
      >
        <Pause size={18} />
        {t('Break', 'বিরতি')}
      </button>
      <button
        className="link-btn"
        onClick={() => {
          stopSpeech()
          skip()
        }}
      >
        {t('Skip', 'এড়িয়ে যাই')}
        <SkipForward size={18} />
      </button>
      <dialog aria-labelledby="rest-heading" ref={dialog}>
        <div className="quick-dialog">
          <Picture icon="rest" />
          <h3 id="rest-heading">{t('Take your time', 'একটু বিশ্রাম নাও')}</h3>
          <button className="primary" onClick={() => dialog.current?.close()}>
            <Play size={20} />
            {t('Resume', 'আবার শুরু')}
          </button>
          <a className="secondary" href="#words">
            {t('My words', 'আমার শব্দ')}
          </a>
        </div>
      </dialog>
    </div>
  )
}
export function Progress({ step, total }: { step: number; total: number }) {
  return (
    <div className="act-progress" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span className={i < step ? 'filled' : ''} key={i} />
      ))}
    </div>
  )
}
export function Finish({ lang, again, menu }: Pick<Props, 'lang'> & { again: () => void; menu: () => void }) {
  const t = translate(lang)
  return (
    <div className="act-finish" role="status">
      <Star size={86} fill="#ffcf4d" stroke="#ec9218" aria-hidden="true" />
      <h2>{t('You earned a star!', 'তুমি একটি তারা পেয়েছ!')}</h2>
      <div className="act-actions">
        <button className="primary" onClick={again}>
          <RotateCcw size={19} />
          {t('Go again', 'আবার করি')}
        </button>
        <button className="secondary" onClick={menu}>
          {t('Choose another', 'অন্যটি বেছে নাও')}
        </button>
      </div>
    </div>
  )
}

export type Entry = [string, Pair, Pair]
export type Choice = [...Entry, ReactNode]
export function ActivityArt({ children }: { children: ReactNode }) {
  return (
    <div className="act-art">
      <Sparkles aria-hidden="true" />
      {children}
      <Star aria-hidden="true" />
    </div>
  )
}

export function Chooser({
  mode,
  lang,
  entries,
  start,
  suggested,
  pick,
}: {
  mode: 'play' | 'adventure'
  lang: Lang
  entries: Choice[]
  start: (i: number) => void
  suggested?: number
  pick: () => Promise<void>
}) {
  const t = translate(lang)
  const [busy, setBusy] = useState(false)
  return (
    <div className="chooser">
      <div className="act-intro">
        <div>
          <h2>
            {mode === 'play'
              ? t('Pick a game', 'একটি খেলা বেছে নাও')
              : t('What shall we do?', 'আমরা কী করব?')}
          </h2>
          <p>
            {mode === 'play'
              ? t('Play on your own or take turns with a friend.', 'একা খেলো বা বন্ধুর সাথে পালা করে খেলো।')
              : t('Try each step and practice what to say.', 'প্রতিটি ধাপে কী বলবে তা শিখে নাও।')}
          </p>
        </div>
        <ActivityArt>
          <ActivityIcon id={mode} />
        </ActivityArt>
      </div>
      <div className="act-choices">
        {entries.map(([icon, label, description, accent], i) => (
          <button key={i} data-suggested={suggested === i} onClick={() => start(i)}>
            {suggested === i && (
              <span className="game-suggestion">
                <Star size={14} />
                {t('Today', 'আজ')}
              </span>
            )}
            <span className="choice-art" aria-hidden="true">
              {accent}
              <Picture icon={icon} />
            </span>
            <span className="choice-copy">
              <strong>{t(...label)}</strong>
              {t(...description)}
            </span>
            <ArrowRight aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="act-actions">
        <button
          className="secondary"
          disabled={busy}
          onClick={() => {
            setBusy(true)
            void pick().finally(() => setBusy(false))
          }}
        >
          <Sparkles />
          {t('Make a smart pick', 'আমার জন্য বেছে দাও')}
        </button>
      </div>
    </div>
  )
}
