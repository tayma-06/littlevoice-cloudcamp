import { Brain } from 'lucide-react'
import type { Lang, Preference, State } from './api'

type Props = {
  lang: Lang
  state: State
  busy: boolean
  label: (id: string) => string
  save: (path: string, data: object, message: string) => Promise<boolean>
}

export function LearningProfile({ lang, state, busy, label, save }: Props) {
  const t = (en: string, bn: string) => (lang === 'bn' ? bn : en)
  const repeated = state.learning.mistakes.filter((item) => item.count > 1)
  return (
    <>
      <div className="cg-row cg-head">
        <h2>
          <Brain size={26} />
          {t('Learning profile', 'শিখনের প্রোফাইল')}
        </h2>
        <span className="cg-tag">
          {t('Updated after every activity', 'প্রতিটি কাজের পর হালনাগাদ')}
        </span>
      </div>
      <p>
        {t(
          'Interests come from choices, words and game answers. Confirm or hide any guess before using it.',
          'আগ্রহ বেছে নেওয়া, শব্দ ও খেলার উত্তর থেকে অনুমান করা হয়। ব্যবহারের আগে অনুমান নিশ্চিত করুন বা লুকান।',
        )}
      </p>
      {!state.consent.history && (
        <p>
          {t(
            'This session only. Enable practice history in Settings to keep the profile.',
            'শুধু এই সেশনের জন্য। প্রোফাইল রাখতে সেটিংস থেকে অনুশীলনের ইতিহাস চালু করুন।',
          )}
        </p>
      )}
      {state.plan && (
        <p>
          {t(
            'The approved care plan sets the level for its activity. This profile does not change it.',
            'অনুমোদিত পরিকল্পনা তার কাজের মাত্রা ঠিক করে। এই প্রোফাইল তা বদলায় না।',
          )}
        </p>
      )}
      <div className="cg-columns">
        <div className="cg-chart">
          <h3>{t('Observed interests', 'পর্যবেক্ষিত আগ্রহ')}</h3>
          {state.learning.interests.length === 0 && (
            <p>
              {t(
                'Choose a story, play a game or say a picture message to start building this profile.',
                'এই প্রোফাইল শুরু করতে গল্প বেছে নাও, খেলো অথবা ছবি দিয়ে বার্তা বলো।',
              )}
            </p>
          )}
          {state.learning.interests.map((interest) => {
            const labels: Record<Preference, string> = {
              auto: t('Keep', 'রাখি'),
              favorite: t('Favorite', 'প্রিয়'),
              hidden: t('Hide', 'লুকাই'),
            }
            const trends = {
              rising: t('growing', 'বাড়ছে'),
              steady: t('steady', 'স্থির'),
              quiet: t('less recent', 'কম সম্প্রতি'),
            }
            return (
              <div className="cg-interest" key={interest.tag}>
                <div className="cg-row">
                  <strong>{interest.label[lang === 'bn' ? 1 : 0]}</strong>
                  <span className="cg-copy">
                    {interest.score}% · {interest.evidence.toLocaleString(lang)}{' '}
                    {t('signals', 'সংকেত')} · {trends[interest.trend]}
                  </span>
                </div>
                <div className="cg-bar" aria-hidden="true">
                  <div>
                    <i style={{ width: interest.score + '%' }} />
                  </div>
                </div>
                <div className="cg-row">
                  {(['auto', 'favorite', 'hidden'] as Preference[]).map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      className={interest.choice === choice ? 'primary' : 'secondary'}
                      disabled={busy}
                      aria-pressed={interest.choice === choice}
                      onClick={() =>
                        void save(
                          '/learning/interest',
                          { tag: interest.tag, choice },
                          t('Preference saved.', 'পছন্দ সংরক্ষিত।'),
                        )
                      }
                    >
                      {labels[choice]}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        <aside className="cg-aside">
          <label>
            {t('Challenge level', 'চ্যালেঞ্জের মাত্রা')}
            <select
              value={state.learning.overrides.difficulty}
              disabled={busy}
              onChange={(e) =>
                void save(
                  '/learning/difficulty',
                  { level: e.target.value },
                  t('Challenge level saved.', 'মাত্রা সংরক্ষিত।'),
                )
              }
            >
              <option value="auto">{t('Adapt automatically', 'স্বয়ংক্রিয়ভাবে ঠিক করুন')}</option>
              <option value="gentle">{t('Gentle', 'ধীর')}</option>
              <option value="steady">{t('Steady', 'মাঝারি')}</option>
              <option value="stretch">{t('Stretch', 'কঠিন')}</option>
            </select>
          </label>
          <h3>{t('Learning plan', 'শিখনের পরিকল্পনা')}</h3>
          <ul className="cg-plan">
            {state.learning.plan.map((item, i) => (
              <li key={i}>{t(...item)}</li>
            ))}
          </ul>
          <h3>{t('Practice goal', 'অনুশীলনের লক্ষ্য')}</h3>
          <p>
            {state.goal.toLocaleString(lang)}{' '}
            {t('stars a day', 'টি তারা প্রতিদিন')}
          </p>
          <h3>{t('Recurring practice', 'বারবার অনুশীলন')}</h3>
          {repeated.length === 0 && (
            <p>{t('No repeated answers to review yet.', 'এখনো বারবার ভুল উত্তর নেই।')}</p>
          )}
          {repeated.slice(0, 3).map((item) => (
            <div className="cg-row" key={item.word}>
              <span className="cg-copy">{label(item.word)}</span>
              <strong>{item.count.toLocaleString(lang)}</strong>
            </div>
          ))}
          <h3>{t('Skills', 'দক্ষতা')}</h3>
          {state.learning.skills.map((skill) => {
            const levels = {
              emerging: t('emerging', 'শুরু'),
              developing: t('developing', 'বিকাশমান'),
              strong: t('strong', 'শক্তিশালী'),
            }
            return (
              <div className="cg-row" key={skill.id}>
                <span className="cg-copy">{skill.label[lang === 'bn' ? 1 : 0]}</span>
                <strong>{levels[skill.level]}</strong>
                {skill.accuracy !== null && <small>{skill.accuracy}%</small>}
              </div>
            )
          })}
          <small>
            {state.learning.model
              ? t('Refined by the optional local model.', 'ঐচ্ছিক স্থানীয় মডেল দ্বারা উন্নত।')
              : t('Made from the rule-based engine.', 'নিয়মভিত্তিক ইঞ্জিন থেকে তৈরি।')}
          </small>
        </aside>
      </div>
      <p>
        {t(
          'These are practice estimates, not a measure of speech development or therapy.',
          'এগুলো অনুশীলনের অনুমান; কথার বিকাশের মাপকাঠি বা চিকিৎসা নয়।',
        )}
      </p>
    </>
  )
}
