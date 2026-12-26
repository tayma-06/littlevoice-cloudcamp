/** Flat geometric characters and scenes, drawn by hand as SVG — no painted artwork. */
export type FriendId = 'puppy' | 'bunny' | 'kitten'
export type PlaceId = 'forest' | 'beach' | 'garden'
export const friendIds: FriendId[] = ['puppy', 'bunny', 'kitten']
export const placeIds: PlaceId[] = ['forest', 'beach', 'garden']

function Eyes({ y, left, right }: { y: number; left: number; right: number }) {
  return (
    <g className="eyes">
      {[left, right].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r={6} fill="#3a2a22" />
          <circle cx={x + 2} cy={y - 2} r={2} fill="#fff" />
        </g>
      ))}
    </g>
  )
}

function Puppy() {
  return (
    <g>
      <ellipse cx={120} cy={196} rx={46} ry={30} fill="#fff3e0" />
      <ellipse cx={88} cy={216} rx={17} ry={10} fill="#f2e2c8" />
      <ellipse cx={152} cy={216} rx={17} ry={10} fill="#f2e2c8" />
      <rect x={52} y={64} width={30} height={72} rx={15} fill="#a9713f" transform="rotate(18 67 100)" />
      <rect x={158} y={64} width={30} height={72} rx={15} fill="#8a5a33" transform="rotate(-18 173 100)" />
      <circle cx={120} cy={112} r={58} fill="#fff3e0" />
      <path d="M120 54a58 58 0 0 1 58 58 58 58 0 0 1-6 26 30 30 0 0 0-24-14c-14 0-26-10-28-24z" fill="#a9713f" />
      <ellipse cx={120} cy={130} rx={22} ry={15} fill="#fff" />
      <path d="M113 124h14l-7 9z" fill="#4a3428" />
      <path d="M106 140q7 7 14 4q7 3 14-4" fill="none" stroke="#4a3428" strokeWidth={3.5} strokeLinecap="round" />
      <Eyes y={104} left={98} right={142} />
      <circle cx={88} cy={126} r={8} fill="#f7b8c4" />
      <circle cx={152} cy={126} r={8} fill="#f7b8c4" />
      <path d="M170 190q22 4 18 24" fill="none" stroke="#a9713f" strokeWidth={10} strokeLinecap="round" />
    </g>
  )
}

function Bunny() {
  return (
    <g>
      <ellipse cx={120} cy={196} rx={44} ry={30} fill="#f6a8c6" />
      <ellipse cx={120} cy={200} rx={26} ry={18} fill="#ffd9e6" />
      <ellipse cx={90} cy={218} rx={16} ry={9} fill="#ef8fb4" />
      <ellipse cx={150} cy={218} rx={16} ry={9} fill="#ef8fb4" />
      <rect x={86} y={8} width={28} height={74} rx={14} fill="#f6a8c6" transform="rotate(-7 100 45)" />
      <rect x={93} y={18} width={14} height={52} rx={7} fill="#ffd6e4" transform="rotate(-7 100 45)" />
      <rect x={126} y={8} width={28} height={74} rx={14} fill="#f6a8c6" transform="rotate(7 140 45)" />
      <rect x={133} y={18} width={14} height={52} rx={7} fill="#ffd6e4" transform="rotate(7 140 45)" />
      <circle cx={120} cy={116} r={54} fill="#f6a8c6" />
      <ellipse cx={120} cy={132} rx={19} ry={13} fill="#ffd9e6" />
      <path d="M114 126h12l-6 8z" fill="#e25f8b" />
      <path d="M108 140q6 6 12 3q6 3 12-3" fill="none" stroke="#a34a68" strokeWidth={3.5} strokeLinecap="round" />
      <Eyes y={108} left={100} right={140} />
      <circle cx={90} cy={128} r={8} fill="#ef7ba6" />
      <circle cx={150} cy={128} r={8} fill="#ef7ba6" />
    </g>
  )
}

function Kitten() {
  return (
    <g>
      <ellipse cx={120} cy={196} rx={44} ry={30} fill="#f4f6f8" />
      <ellipse cx={90} cy={218} rx={16} ry={9} fill="#dfe5ea" />
      <ellipse cx={150} cy={218} rx={16} ry={9} fill="#dfe5ea" />
      <path d="M72 66 80 16l38 40z" fill="#98a2b3" />
      <path d="M80 58 85 30l24 26z" fill="#f6b8c6" />
      <path d="M168 66 160 16l-38 40z" fill="#7c8694" />
      <path d="M160 58 155 30l-24 26z" fill="#f6b8c6" />
      <circle cx={120} cy={114} r={56} fill="#f4f6f8" />
      <path d="M120 58a56 56 0 0 1 55 44c-12 8-30 6-39-4s-14-26-16-40z" fill="#98a2b3" />
      <ellipse cx={120} cy={132} rx={18} ry={12} fill="#fff" />
      <path d="M114 126h12l-6 8z" fill="#e2798f" />
      <path d="M108 140q6 6 12 3q6 3 12-3" fill="none" stroke="#5b6470" strokeWidth={3.5} strokeLinecap="round" />
      <Eyes y={106} left={99} right={141} />
      <circle cx={90} cy={126} r={7} fill="#f6b8c6" />
      <circle cx={150} cy={126} r={7} fill="#f6b8c6" />
      <g stroke="#c3ccd5" strokeWidth={3} strokeLinecap="round">
        <path d="M58 118 34 112" />
        <path d="M58 130 36 132" />
        <path d="M182 118 206 112" />
        <path d="M182 130 204 132" />
      </g>
      <path d="M164 196q26-2 24-26" fill="none" stroke="#98a2b3" strokeWidth={11} strokeLinecap="round" />
    </g>
  )
}

function Scene({ place }: { place: PlaceId }) {
  if (place === 'beach')
    return (
      <g>
        <rect width={240} height={240} fill="#b5e7ff" />
        <circle cx={196} cy={42} r={24} fill="#ffd94d" />
        <path d="M0 128q30-12 60 0t60 0t60 0t60 0v112H0z" fill="#4fb3e3" />
        <path d="M0 132q30-10 60 0t60 0t60 0t60 0" fill="none" stroke="#a5e0f7" strokeWidth={5} />
        <ellipse cx={120} cy={228} rx={150} ry={44} fill="#f7dd9c" />
        <path d="M42 196a13 13 0 0 1 26 0z" fill="#f6a8c6" />
        <path d="M46 196l4-11 4 11M54 196l3-11M42 196l8-9" stroke="#e2798f" strokeWidth={2.5} fill="none" />
        <path d="M196 204l5 8 9 1-7 6 2 9-9-5-8 5 2-9-7-6 9-1z" fill="#ffb347" />
      </g>
    )
  if (place === 'garden')
    return (
      <g>
        <rect width={240} height={240} fill="#ffe9f2" />
        <circle cx={40} cy={40} r={22} fill="#ffd94d" />
        <ellipse cx={120} cy={240} rx={160} ry={52} fill="#8fd17c" />
        {[
          [36, 178, '#ff8fa8'],
          [200, 170, '#ffd34d'],
          [62, 208, '#b48ae0'],
        ].map(([x, y, c]) => (
          <g key={x}>
            <rect x={Number(x) - 2.5} y={Number(y)} width={5} height={26} rx={2.5} fill="#4f9e57" />
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx={Number(x) + 10 * Math.cos((a * Math.PI) / 180)} cy={Number(y) - 4 + 10 * Math.sin((a * Math.PI) / 180)} r={6.5} fill={String(c)} />
            ))}
            <circle cx={x} cy={Number(y) - 4} r={5} fill="#fff" />
          </g>
        ))}
        <g transform="translate(186 52)">
          <ellipse cx={-6} cy={0} rx={7} ry={10} fill="#b48ae0" transform="rotate(-24)" />
          <ellipse cx={6} cy={0} rx={7} ry={10} fill="#d3b6f0" transform="rotate(24)" />
          <rect x={-1.5} y={-8} width={3} height={16} rx={1.5} fill="#6d5a80" />
        </g>
      </g>
    )
  return (
    <g>
      <rect width={240} height={240} fill="#bfe6ff" />
      <circle cx={198} cy={40} r={22} fill="#ffd94d" />
      <ellipse cx={60} cy={52} rx={30} ry={12} fill="#fff" />
      <ellipse cx={84} cy={46} rx={20} ry={10} fill="#fff" />
      <ellipse cx={120} cy={242} rx={170} ry={56} fill="#8fd17c" />
      <rect x={28} y={120} width={14} height={52} rx={5} fill="#96683e" />
      <circle cx={35} cy={104} r={30} fill="#59b56a" />
      <circle cx={18} cy={116} r={18} fill="#6cc47e" />
      <circle cx={52} cy={116} r={18} fill="#6cc47e" />
      <g transform="translate(200 96)">
        <ellipse cx={-5} cy={0} rx={6} ry={9} fill="#ff8fa8" transform="rotate(-24)" />
        <ellipse cx={5} cy={0} rx={6} ry={9} fill="#ffb3c6" transform="rotate(24)" />
        <rect x={-1.5} y={-7} width={3} height={14} rx={1.5} fill="#7a4a5c" />
      </g>
    </g>
  )
}

export const characters: Record<FriendId, () => ReturnType<typeof Puppy>> = {
  puppy: Puppy,
  bunny: Bunny,
  kitten: Kitten,
}

export function FriendArt({
  friend,
  place,
  className,
  label,
}: {
  friend: FriendId
  place?: PlaceId
  className?: string
  label?: string
}) {
  const Character = characters[friend] ?? Puppy
  return (
    <svg
      viewBox="0 0 240 240"
      className={'friend-art' + (className ? ' ' + className : '')}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {place && <Scene place={place} />}
      <g className="char" transform={place ? 'translate(0 12)' : undefined}>
        <Character />
      </g>
    </svg>
  )
}

/** Flat icons for the four activities, matching the character style. */
export function ActivityIcon({ id }: { id: 'talk' | 'play' | 'story' | 'adventure' }) {
  if (id === 'talk')
    return (
      <svg viewBox="0 0 120 120" aria-hidden="true" className="activity-icon">
        <g stroke="#6d4bb0" strokeWidth={6} strokeLinecap="round" fill="none">
          <path d="M92 34a26 26 0 0 1 0 24" />
          <path d="M100 24a40 40 0 0 1 0 44" />
        </g>
        <rect x={34} y={14} width={34} height={58} rx={17} fill="#9b6df2" />
        <rect x={34} y={14} width={34} height={20} rx={10} fill="#b692f7" />
        <path d="M28 60a23 23 0 0 0 46 0" fill="none" stroke="#6d4bb0" strokeWidth={7} strokeLinecap="round" />
        <path d="M51 84v14" stroke="#6d4bb0" strokeWidth={7} strokeLinecap="round" />
        <path d="M36 104h30" stroke="#6d4bb0" strokeWidth={7} strokeLinecap="round" />
      </svg>
    )
  if (id === 'play')
    return (
      <svg viewBox="0 0 120 120" aria-hidden="true" className="activity-icon">
        <rect x={22} y={62} width={34} height={34} rx={7} fill="#ff7a6e" />
        <rect x={64} y={62} width={34} height={34} rx={7} fill="#ffd34d" />
        <rect x={43} y={28} width={34} height={34} rx={7} fill="#45cfc0" />
        <path d="M60 28v-14" stroke="#8a6d3b" strokeWidth={4} strokeLinecap="round" />
        <path d="M60 14l18 6-18 6z" fill="#ff7a6e" />
      </svg>
    )
  if (id === 'story')
    return (
      <svg viewBox="0 0 120 120" aria-hidden="true" className="activity-icon">
        <path d="M60 30c-10-8-26-10-40-6v66c14-4 30-2 40 6 10-8 26-10 40-6V24c-14-4-30-2-40 6z" fill="#f28c6e" />
        <path d="M60 36c-9-7-22-9-33-6v52c11-3 24-1 33 6z" fill="#fff5e0" />
        <path d="M60 36c9-7 22-9 33-6v52c-11-3-24-1-33 6z" fill="#ffeed2" />
        <path d="M60 36v56" stroke="#e5cfa8" strokeWidth={4} />
        <path d="M78 46l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffb347" />
      </svg>
    )
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="activity-icon">
      <rect x={30} y={30} width={60} height={70} rx={18} fill="#ffb347" />
      <rect x={30} y={30} width={60} height={26} rx={13} fill="#f28c38" />
      <rect x={44} y={66} width={32} height={26} rx={9} fill="#f28c38" />
      <path d="M44 30a16 14 0 0 1 32 0" fill="none" stroke="#d96f27" strokeWidth={7} />
      <circle cx={60} cy={52} r={5} fill="#fff" />
    </svg>
  )
}
