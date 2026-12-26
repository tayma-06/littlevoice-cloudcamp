import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  ClipboardList,
  FilePlus,
  FileText,
  MessageCircleQuestionMark,
  Search,
  Trash2,
} from 'lucide-react'
import { ApiError, request, type Lang, type State } from './api'
import './ask.css'

type Source = { kind: 'guide' | 'document' | 'record'; title: string; text: string }
type Reply = {
  language: Lang
  status: 'answered' | 'passages' | 'not_found'
  answer: { text: string; sources: number[] }[]
  sources: Source[]
  search: 'meaning' | 'words'
  model: { name: string; local: boolean } | null
  reason: 'no_model' | 'model_error' | 'unsupported' | null
}
type Library = {
  enabled: boolean
  limit: number
  documents: { id: string; title: string; at: number; passages: number; indexed: boolean }[]
}
type Tools = { lang: Lang; state: State }
type Copy = (en: string, bn: string) => string

export function Ask({ lang, state }: Tools) {
  // Start again when the child or a permission changes, so one child's answer never stays on another's page.
  return <AskPanel key={state.childId + state.consentVersion} lang={lang} state={state} />
}

const icons = { guide: BookOpen, document: FileText, record: ClipboardList }

function Answer({ question, reply, t, lang }: { question: string; reply: Reply; t: Copy; lang: Lang }) {
  const { status, answer, sources, language, model, reason } = reply
  const [open, setOpen] = useState<number[]>(status === 'passages' ? [0] : [])
  const list = useRef<HTMLOListElement>(null)
  const kinds = {
    guide: t('App guide', 'অ্যাপের নির্দেশিকা'),
    document: t('Your document', 'আপনার নথি'),
    record: t('Child’s records', 'শিশুর তথ্য'),
  }
  function show(n: number) {
    setOpen((items) => (items.includes(n - 1) ? items : [...items, n - 1]))
    // Wait for the source to open before moving to it.
    requestAnimationFrame(() => {
      const item = list.current?.children[n - 1] as HTMLElement | undefined
      item?.querySelector('summary')?.focus()
      item?.scrollIntoView({ block: 'nearest' })
    })
  }
  const heading = {
    answered: t('Answer', 'উত্তর'),
    passages: t('From your sources', 'আপনার উৎস থেকে'),
    not_found: t('No answer found', 'উত্তর পাওয়া যায়নি'),
  }[status]
  const note =
    status === 'not_found'
      ? t(
          'Nothing in the guide, your documents or this child’s records answers this. Try other words, or ask a qualified professional about speech or health.',
          'নির্দেশিকা, আপনার নথি বা শিশুর তথ্যে এর উত্তর নেই। অন্যভাবে লিখে দেখুন। কথা বা স্বাস্থ্যের বিষয়ে যোগ্য বিশেষজ্ঞকে জিজ্ঞেস করুন।',
        )
      : status === 'passages'
        ? reason === 'unsupported'
          ? t(
              'The written answer could not be matched to its sources, so it is not shown. These passages are the closest.',
              'লেখা উত্তরটি উৎসের সঙ্গে মেলেনি, তাই দেখানো হয়নি। সবচেয়ে কাছের অংশগুলো নিচে আছে।',
            )
          : reason === 'model_error'
            ? t(
                'The answer model did not respond. These passages are the closest.',
                'উত্তর লেখার মডেল সাড়া দেয়নি। সবচেয়ে কাছের অংশগুলো নিচে আছে।',
              )
            : t(
                'No answer model is running, so here are the closest passages.',
                'উত্তর লেখার মডেল চালু নেই, তাই সবচেয়ে কাছের অংশগুলো দেখানো হলো।',
              )
        : ''
  return (
    <section className="qa-reply" data-status={status} aria-live="polite">
      <p className="qa-question" lang={/[\u0980-\u09ff]/.test(question) ? 'bn' : 'en'}>
        {question}
      </p>
      <h3>{heading}</h3>
      {note && <p>{note}</p>}
      {answer.length > 0 && (
        <p className="qa-answer" lang={language}>
          {answer.map((sentence, i) => (
            <span key={i}>
              {sentence.text}
              {sentence.sources.map((n) => (
                <button
                  key={n}
                  type="button"
                  className="qa-cite"
                  aria-label={t('Show source ', 'উৎস দেখান ') + n.toLocaleString(lang)}
                  onClick={() => show(n)}
                >
                  {n.toLocaleString(lang)}
                </button>
              ))}{' '}
            </span>
          ))}
        </p>
      )}
      {sources.length > 0 && (
        <>
          <h4>{status === 'answered' ? t('Sources', 'উৎস') : t('Closest passages', 'সবচেয়ে কাছের অংশ')}</h4>
          <ol className="qa-sources" ref={list}>
            {sources.map((source, i) => {
              const Icon = icons[source.kind]
              return (
                <li key={i}>
                  <details
                    open={open.includes(i)}
                    onToggle={(e) => {
                      const shown = e.currentTarget.open
                      setOpen((items) => (shown ? [...new Set([...items, i])] : items.filter((x) => x !== i)))
                    }}
                  >
                    <summary>
                      <span className="qa-number">{(i + 1).toLocaleString(lang)}</span>
                      <Icon size={19} aria-hidden="true" />
                      <span className="cg-copy">{source.title}</span>
                      <small>{kinds[source.kind]}</small>
                    </summary>
                    <p>{source.text}</p>
                  </details>
                </li>
              )
            })}
          </ol>
        </>
      )}
      <small>
        {[
          status === 'answered' &&
            model &&
            t('Written by ', 'লিখেছে ') +
              model.name +
              (model.local
                ? t(' on this computer', ' (এই কম্পিউটারে)')
                : t(' through an outside service', ' (বাইরের সেবায়)')),
          reply.search === 'meaning'
            ? t('Searched by meaning and words', 'অর্থ ও শব্দ মিলিয়ে খোঁজা হয়েছে')
            : t('Searched by words only', 'শুধু শব্দ মিলিয়ে খোঁজা হয়েছে'),
        ]
          .filter(Boolean)
          .join(' · ')}
      </small>
    </section>
  )
}

function AskPanel({ lang, state }: Tools) {
  const t: Copy = (en, bn) => (lang === 'bn' ? bn : en)
  const { childId } = state
  const [library, setLibrary] = useState<Library>()
  const [replies, setReplies] = useState<{ id: number; question: string; reply: Reply }[]>([])
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState<'' | 'ask' | 'save'>('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [remove, setRemove] = useState('')
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const live = useRef(false)
  const maxText = 20_000
  const count = Array.from(text).length

  async function run(kind: 'ask' | 'save', action: () => Promise<void>) {
    if (busy) return
    setBusy(kind)
    setError('')
    setNotice('')
    try {
      await action()
    } catch (err) {
      if (!live.current) return
      const status = err instanceof ApiError ? err.status : 0
      setError(
        status === 429
          ? t(
              'Too many questions at once. Wait a minute and try again.',
              'একসঙ্গে অনেক প্রশ্ন হয়েছে। এক মিনিট পরে আবার চেষ্টা করুন।',
            )
          : status === 413
            ? t('This document is too long. Split it into parts.', 'নথিটি বেশি বড়। কয়েক ভাগে যোগ করুন।')
            : status === 409
              ? t('Remove a document before adding another.', 'নতুন নথি যোগ করার আগে একটি মুছুন।')
              : status === 403 || status === 401
                ? t(
                    'The caregiver area is locked or a permission changed. Enter your PIN again.',
                    'অভিভাবক পাতা লক হয়েছে বা অনুমতি বদলেছে। আবার পিন দিন।',
                  )
                : t(
                    'Could not complete this step. Check the connection and try again.',
                    'কাজটি করা যায়নি। সংযোগ দেখে আবার চেষ্টা করুন।',
                  ),
      )
    } finally {
      if (live.current) setBusy('')
    }
  }
  useEffect(() => {
    live.current = true
    void request<Library>('/ask/list', {}, childId)
      .then((data) => live.current && setLibrary(data))
      .catch(
        () => live.current && setError(t('Could not open the document list.', 'নথির তালিকা খোলা যায়নি।')),
      )
    return () => {
      live.current = false
    }
  }, [])

  function ask(value: string) {
    const asked = value.trim()
    if (!asked) return
    setQuestion(asked)
    void run('ask', async () => {
      const reply = await request<Reply>('/ask/question', { question: asked, language: lang }, childId)
      if (!live.current) return
      setReplies((items) => [{ id: Date.now(), question: asked, reply }, ...items].slice(0, 5))
      setQuestion('')
    })
  }
  async function readFile(file?: File) {
    if (!file) return
    setError('')
    // A character can take four bytes, so anything larger cannot fit.
    const value = file.size <= maxText * 4 ? await file.text().catch(() => '') : ''
    if (!value.trim() || value.includes('\0') || value.includes('\ufffd')) {
      setError(
        t(
          'Choose a plain text file of up to 20,000 characters. For PDF or Word, copy the text and paste it here.',
          'সর্বোচ্চ ২০,০০০ অক্ষরের সাধারণ লেখার ফাইল দিন। পিডিএফ বা ওয়ার্ড হলে লেখা কপি করে এখানে পেস্ট করুন।',
        ),
      )
      return
    }
    setText(value)
    setTitle((old) => old || file.name.replace(/\.[^.]+$/, '').slice(0, 100))
  }

  const examples = [
    t('What happens when I turn off a permission?', 'অনুমতি বন্ধ করলে কী হয়?'),
    t('How do I invite a therapist?', 'থেরাপিস্টকে কীভাবে আমন্ত্রণ জানাব?'),
    library?.enabled
      ? t('What is the current practice goal?', 'বর্তমান অনুশীলনের লক্ষ্য কী?')
      : t('Can this app diagnose a speech delay?', 'এই অ্যাপ কি কথা দেরিতে শেখা নির্ণয় করতে পারে?'),
  ]
  const full = !!library && library.documents.length >= library.limit
  return (
    <div className="qa">
      <h2>
        <MessageCircleQuestionMark size={26} aria-hidden="true" /> {t('Ask a question', 'প্রশ্ন করুন')}
      </h2>
      <p>
        {library?.enabled
          ? t(
              'Answers come only from the app guide, documents you add and this child’s records. Every answer shows its source.',
              'উত্তর আসে শুধু অ্যাপের নির্দেশিকা, আপনার যোগ করা নথি ও এই শিশুর তথ্য থেকে। প্রতিটি উত্তরের উৎস দেখানো হয়।',
            )
          : t(
              'Answers come only from the app guide. Every answer shows its source.',
              'উত্তর আসে শুধু অ্যাপের নির্দেশিকা থেকে। প্রতিটি উত্তরের উৎস দেখানো হয়।',
            )}
      </p>
      <form
        className="qa-form"
        onSubmit={(e) => {
          e.preventDefault()
          ask(question)
        }}
      >
        <label>
          {t('Your question', 'আপনার প্রশ্ন')}
          <input
            name="question"
            required
            maxLength={300}
            pattern=".*\S.*"
            autoComplete="off"
            value={question}
            placeholder={t('For example, how long does an invitation last?', 'যেমন, আমন্ত্রণের কোড কতক্ষণ চলে?')}
            onChange={(e) => setQuestion(e.target.value)}
          />
        </label>
        <button className="primary" disabled={!!busy}>
          <Search size={19} aria-hidden="true" />
          {busy === 'ask' ? t('Searching…', 'খুঁজছি…') : t('Ask', 'জিজ্ঞেস করুন')}
        </button>
      </form>
      {replies.length === 0 && (
        <div className="qa-examples" role="group" aria-label={t('Example questions', 'প্রশ্নের উদাহরণ')}>
          {examples.map((example) => (
            <button key={example} type="button" disabled={!!busy} onClick={() => ask(example)}>
              {example}
            </button>
          ))}
        </div>
      )}
      {busy === 'ask' && (
        <p role="status">
          {t(
            'Reading your sources. A model on this computer can take up to a minute.',
            'উৎসগুলো দেখা হচ্ছে। এই কম্পিউটারের মডেলের এক মিনিট পর্যন্ত লাগতে পারে।',
          )}
        </p>
      )}
      {error && (
        <p role="alert" className="cg-error">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="cg-success">
          {notice}
        </p>
      )}
      {replies.map(({ id, question, reply }) => (
        <Answer key={id} question={question} reply={reply} t={t} lang={lang} />
      ))}

      <section className="cg-form cg-item">
        <h3>{t('Your documents', 'আপনার নথি')}</h3>
        {library && !library.enabled && (
          <p>
            {t(
              'Turn on “Caregiver assistant” in Settings to add documents and to include this child’s goal, notes and practice counts.',
              'নথি যোগ করতে এবং শিশুর লক্ষ্য, মন্তব্য ও অনুশীলনের হিসাব যুক্ত করতে সেটিংস থেকে “অভিভাবকের সহকারী” চালু করুন।',
            )}
          </p>
        )}
        {library?.enabled && (
          <>
            {library.documents.length === 0 && (
              <p>
                {t(
                  'Add a visit summary, a school letter or your own instructions.',
                  'থেরাপিস্টের সারাংশ, স্কুলের চিঠি বা নিজের নির্দেশনা যোগ করুন।',
                )}
              </p>
            )}
            {library.documents.map((item) => (
              <div className="cg-row qa-document" key={item.id}>
                <FileText size={22} aria-hidden="true" />
                <div className="cg-copy">
                  <strong>{item.title}</strong>
                  <p>
                    {new Date(item.at).toLocaleDateString(lang)} · {item.passages.toLocaleString(lang)}{' '}
                    {t(item.passages === 1 ? 'passage' : 'passages', 'অংশ')} ·{' '}
                    {item.indexed
                      ? t('Ready for meaning search', 'অর্থ দিয়ে খোঁজার জন্য প্রস্তুত')
                      : t('Word search only', 'শুধু শব্দ দিয়ে খোঁজা যাবে')}
                  </p>
                </div>
                {remove === item.id ? (
                  <div className="cg-row">
                    <button type="button" className="secondary" onClick={() => setRemove('')}>
                      {t('Cancel', 'বাতিল')}
                    </button>
                    <button
                      type="button"
                      className="secondary cg-remove"
                      disabled={!!busy}
                      onClick={() =>
                        void run('save', async () => {
                          const data = await request<Library>('/ask/delete', { id: item.id }, childId)
                          if (!live.current) return
                          setLibrary(data)
                          setReplies([])
                          setRemove('')
                          setNotice(t('Document deleted.', 'নথি মুছে ফেলা হয়েছে।'))
                        })
                      }
                    >
                      {t('Confirm', 'নিশ্চিত করুন')} · {t('Delete document', 'নথি মুছুন')}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="secondary cg-remove"
                    disabled={!!busy}
                    aria-label={t('Delete ', 'মুছুন ') + item.title}
                    onClick={() => setRemove(item.id)}
                  >
                    <Trash2 size={17} aria-hidden="true" />
                    {t('Delete', 'মুছুন')}
                  </button>
                )}
              </div>
            ))}
            {full ? (
              <p>
                {t(
                  'This is the most documents one child can have.',
                  'একজন শিশুর জন্য এর বেশি নথি রাখা যায় না।',
                )}
              </p>
            ) : (
              <details className="qa-add">
                <summary>
                  <FilePlus size={20} aria-hidden="true" /> {t('Add a document', 'নথি যোগ করুন')}
                </summary>
                <form
                  className="cg-form"
                  onSubmit={(e) => {
                    e.preventDefault()
                    void run('save', async () => {
                      const data = await request<Library>('/ask/add', { title, text }, childId)
                      if (!live.current) return
                      setLibrary(data)
                      setTitle('')
                      setText('')
                      setNotice(t('Document added.', 'নথি যোগ হয়েছে।'))
                    })
                  }}
                >
                  <div className="cg-fields">
                    <label>
                      {t('Document name', 'নথির নাম')}
                      <input
                        name="title"
                        required
                        maxLength={100}
                        pattern=".*\S.*"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                      />
                    </label>
                    <label>
                      {t('Text file (optional)', 'লেখার ফাইল (ঐচ্ছিক)')}
                      <input
                        type="file"
                        accept=".txt,.md,text/plain,text/markdown"
                        onChange={(e) => {
                          void readFile(e.target.files?.[0])
                          e.target.value = ''
                        }}
                      />
                    </label>
                  </div>
                  <label>
                    {t('Text', 'লেখা')}
                    <textarea
                      name="text"
                      required
                      rows={7}
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                    />
                  </label>
                  <small>
                    {count.toLocaleString(lang)} / {maxText.toLocaleString(lang)} ·{' '}
                    {t(
                      'Kept encrypted on this computer. Leave out names and addresses.',
                      'এই কম্পিউটারে এনক্রিপ্ট করে রাখা হয়। নাম ও ঠিকানা লিখবেন না।',
                    )}
                  </small>
                  <button className="primary" disabled={!!busy || count > maxText}>
                    {busy === 'save' ? t('Saving…', 'রাখা হচ্ছে…') : t('Add document', 'নথি যোগ করুন')}
                  </button>
                </form>
              </details>
            )}
          </>
        )}
      </section>
    </div>
  )
}
