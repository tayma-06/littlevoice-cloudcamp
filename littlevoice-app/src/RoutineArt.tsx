import type { JSX } from 'react'

/** Flat cartoon pictures for the daily routine cards and their steps. */
const art: Record<string, JSX.Element> = {
  water: (
    <g>
      <path d="M38 28h44l-6 68a8 8 0 0 1-8 7H52a8 8 0 0 1-8-7z" fill="#e8f6fd" stroke="#7cc6e8" strokeWidth={5} />
      <path d="M43 52h34l-4 44a6 6 0 0 1-6 6H53a6 6 0 0 1-6-6z" fill="#4fb3e3" />
      <path d="M47 60q7-5 14 0t14 0" fill="none" stroke="#a5e0f7" strokeWidth={4} strokeLinecap="round" />
      <path d="M90 14q7 10 0 14q-7-4 0-14" fill="#7cc6e8" />
    </g>
  ),
  milk: (
    <g>
      <rect x={47} y={18} width={26} height={16} rx={5} fill="#4fb3e3" />
      <path d="M45 40a8 8 0 0 1 8-8h14a8 8 0 0 1 8 8v56a10 10 0 0 1-10 10H55a10 10 0 0 1-10-10z" fill="#fff" stroke="#9db9c8" strokeWidth={5} />
      <rect x={45} y={58} width={30} height={26} fill="#cdeaff" />
      <path d="M52 66h16M52 74h10" stroke="#7cc6e8" strokeWidth={4} strokeLinecap="round" />
    </g>
  ),
  food: (
    <g>
      <path d="M60 36q-6-12 6-18" fill="none" stroke="#96683e" strokeWidth={6} strokeLinecap="round" />
      <path d="M64 28q20-14 26-2q-18 10-26 2" fill="#59b56a" />
      <path d="M60 44c-26-16-44 4-38 28s20 34 30 30q8 4 16 0c10 4 24-6 30-30s-12-44-38-28z" fill="#ff6b5e" />
      <ellipse cx={44} cy={62} rx={8} ry={12} fill="#ff9a8c" />
    </g>
  ),
  book: (
    <g>
      <path d="M60 34c-10-8-26-10-40-6v66c14-4 30-2 40 6 10-8 26-10 40-6V28c-14-4-30-2-40 6z" fill="#f28c6e" />
      <path d="M60 40c-9-7-22-9-33-6v52c11-3 24-1 33 6z" fill="#fff5e0" />
      <path d="M60 40c9-7 22-9 33-6v52c-11-3-24-1-33 6z" fill="#ffeed2" />
      <path d="M60 40v56" stroke="#e5cfa8" strokeWidth={4} />
      <path d="M78 50l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffb347" />
    </g>
  ),
  shirt: (
    <g>
      <path d="M45 28 24 42l9 16 11-6v46h32V52l11 6 9-16-21-14a15 10 0 0 1-30 0z" fill="#9b6df2" />
      <path d="M45 28a15 10 0 0 0 30 0l-6-4a9 7 0 0 1-18 0z" fill="#7c4fd0" />
      <rect x={44} y={72} width={32} height={8} rx={4} fill="#b692f7" />
    </g>
  ),
  rest: (
    <g>
      <path d="M84 14a16 16 0 1 0 16 26 18 18 0 0 1-16-26" fill="#ffd34d" />
      <rect x={16} y={44} width={10} height={52} rx={4} fill="#96683e" />
      <rect x={94} y={58} width={10} height={38} rx={4} fill="#96683e" />
      <rect x={22} y={62} width={76} height={26} rx={9} fill="#f4f6f8" />
      <rect x={22} y={70} width={76} height={20} rx={9} fill="#b48ae0" />
      <rect x={30} y={52} width={26} height={16} rx={7} fill="#fff" stroke="#dfe5ea" strokeWidth={3} />
      <path d="M22 84h76" stroke="#96683e" strokeWidth={7} strokeLinecap="round" />
    </g>
  ),
  play: (
    <g>
      <circle cx={60} cy={62} r={40} fill="#fff5e0" />
      <path d="M60 22a40 40 0 0 1 34 20L60 62z" fill="#ff6b5e" />
      <path d="M94 42a40 40 0 0 1 0 40L60 62z" fill="#ffd34d" />
      <path d="M94 82a40 40 0 0 1-34 20V62z" fill="#45cfc0" />
      <circle cx={60} cy={62} r={40} fill="none" stroke="#e5cfa8" strokeWidth={4} />
      <circle cx={60} cy={62} r={8} fill="#fff" stroke="#e5cfa8" strokeWidth={3} />
    </g>
  ),
  help: (
    <g>
      <rect x={42} y={52} width={40} height={48} rx={16} fill="#f2b98a" />
      {[36, 50, 64].map((x, i) => (
        <rect key={x} x={x} y={22 + (i === 1 ? -6 : 0)} width={13} height={46} rx={6.5} fill="#f2b98a" />
      ))}
      <rect x={78} y={58} width={13} height={28} rx={6.5} fill="#f2b98a" transform="rotate(24 84 72)" />
      <path d="M22 30l-8-6M26 16l-4-9M40 12V3" stroke="#ffd34d" strokeWidth={6} strokeLinecap="round" />
    </g>
  ),
  home: (
    <g>
      <rect x={30} y={52} width={60} height={48} rx={6} fill="#ffd34d" />
      <path d="M20 54 60 20l40 34z" fill="#ff8a7a" />
      <rect x={50} y={70} width={20} height={30} rx={4} fill="#4fb3e3" />
      <rect x={36} y={60} width={12} height={12} rx={3} fill="#fff" />
      <rect x={72} y={60} width={12} height={12} rx={3} fill="#fff" />
    </g>
  ),
  toilet: (
    <g>
      <rect x={28} y={18} width={26} height={44} rx={6} fill="#f4f6f8" stroke="#c3ccd5" strokeWidth={4} />
      <path d="M40 62h44a8 8 0 0 1 8 8v6a26 26 0 0 1-52 0v-6a8 8 0 0 1 8-8z" fill="#f4f6f8" stroke="#c3ccd5" strokeWidth={4} />
      <ellipse cx={62} cy={66} rx={22} ry={9} fill="#4fb3e3" />
      <path d="M52 96h20l4 10H48z" fill="#dfe5ea" />
    </g>
  ),
  yes: (
    <g>
      <circle cx={60} cy={60} r={42} fill="#59b56a" />
      <path d="M40 62l14 14 26-30" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  no: (
    <g>
      <circle cx={60} cy={60} r={42} fill="#ff6b5e" />
      <path d="M44 44l32 32M76 44l-32 32" stroke="#fff" strokeWidth={11} strokeLinecap="round" />
    </g>
  ),
  more: (
    <g>
      <circle cx={60} cy={60} r={42} fill="#45cfc0" />
      <path d="M60 38v44M38 60h44" stroke="#fff" strokeWidth={11} strokeLinecap="round" />
    </g>
  ),
  thanks: (
    <g>
      <path d="M60 26c-6-10-22-6-20 6s14 18 20 22c6-4 22-12 20-22s-14-16-20-6z" fill="#ff8fa8" />
      <rect x={30} y={64} width={26} height={40} rx={12} fill="#f2b98a" transform="rotate(-18 43 84)" />
      <rect x={64} y={64} width={26} height={40} rx={12} fill="#e8a575" transform="rotate(18 77 84)" />
    </g>
  ),
  love: (
    <g>
      <path d="M60 36c-12-18-44-10-40 14s28 36 40 46c12-10 44-26 40-46s-28-32-40-14z" fill="#ff6b8a" />
      <path d="M32 44c-6 4-8 12-4 18" fill="none" stroke="#ffa8bc" strokeWidth={7} strokeLinecap="round" />
    </g>
  ),
  hurt: (
    <g>
      <rect x={18} y={42} width={84} height={36} rx={14} fill="#f2c99a" transform="rotate(-24 60 60)" />
      <rect x={44} y={44} width={32} height={32} rx={6} fill="#fff5e0" transform="rotate(-24 60 60)" />
      <g fill="#d9a86f">
        <circle cx={36} cy={48} r={2.6} />
        <circle cx={30} cy={62} r={2.6} />
        <circle cx={86} cy={56} r={2.6} />
        <circle cx={92} cy={70} r={2.6} />
      </g>
    </g>
  ),
  bag: (
    <g>
      <rect x={28} y={32} width={64} height={72} rx={18} fill="#ffb347" />
      <rect x={28} y={32} width={64} height={26} rx={13} fill="#f28c38" />
      <rect x={42} y={70} width={36} height={28} rx={9} fill="#f28c38" />
      <path d="M44 32a16 14 0 0 1 32 0" fill="none" stroke="#d96f27" strokeWidth={7} />
      <circle cx={60} cy={54} r={5} fill="#fff" />
    </g>
  ),
  snack: (
    <g>
      <rect x={16} y={30} width={22} height={14} rx={5} fill="#4fb3e3" />
      <path d="M14 48a7 7 0 0 1 7-7h12a7 7 0 0 1 7 7v48a9 9 0 0 1-9 9H23a9 9 0 0 1-9-9z" fill="#fff" stroke="#9db9c8" strokeWidth={4} />
      <rect x={14} y={62} width={26} height={22} fill="#cdeaff" />
      <path d="M84 46q-4-8 4-12" fill="none" stroke="#96683e" strokeWidth={5} strokeLinecap="round" />
      <path d="M88 40q14-10 18-2q-12 8-18 2" fill="#59b56a" />
      <path d="M84 52c-18-12-30 2-26 20s14 24 22 22q6 2 10 0c8 2 16-2 22-22s-10-32-28-20z" fill="#ff6b5e" />
    </g>
  ),
  brush: (
    <g>
      <rect x={18} y={58} width={66} height={16} rx={8} fill="#4fb3e3" transform="rotate(-18 51 66)" />
      <rect x={74} y={42} width={26} height={20} rx={6} fill="#f4f6f8" stroke="#c3ccd5" strokeWidth={3} transform="rotate(-18 87 52)" />
      <path d="M80 38v10M87 36v10M94 34v10" stroke="#7cc6e8" strokeWidth={4} strokeLinecap="round" transform="rotate(-18 87 46)" />
      <circle cx={94} cy={82} r={7} fill="#cdeaff" />
      <circle cx={104} cy={66} r={5} fill="#cdeaff" />
      <circle cx={84} cy={96} r={4} fill="#cdeaff" />
    </g>
  ),
  list: (
    <g>
      <rect x={26} y={18} width={68} height={86} rx={12} fill="#ffb347" />
      <rect x={34} y={28} width={52} height={68} rx={6} fill="#fff5e0" />
      <rect x={48} y={10} width={24} height={16} rx={6} fill="#f28c38" />
      {[46, 62, 78].map((y) => (
        <g key={y}>
          <path d={`M40 ${y}l4 4 7-8`} fill="none" stroke="#59b56a" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M58 ${y}h20`} stroke="#b48ae0" strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
    </g>
  ),
}

export function RoutineArt({ icon, className }: { icon: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={'routine-art' + (className ? ' ' + className : '')} aria-hidden="true">
      {art[icon] ?? art.list}
    </svg>
  )
}
