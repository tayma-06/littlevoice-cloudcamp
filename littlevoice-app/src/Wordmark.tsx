const letters = [
  'M25 12 L30 69 Q43 69 58 65',
  'M80 32 L81 66 M78 8 l0 .5',
  'M118 13 L116 53 Q115 70 133 61 M102 31 L131 29',
  'M166 12 L167 51 Q168 67 185 59 M151 30 L181 27',
  'M210 9 L208 61',
  'M237 45 L281 43 C282 10 234 13 235 45 Q236 80 278 66',
  'M21 101 Q34 152 53 177 Q69 154 85 103',
  'M126 125 C86 120 86 184 124 177 C155 171 154 128 126 125',
  'M176 130 L176 174 M177 101 l0 .5',
  'M242 133 C213 104 183 167 222 175 Q237 177 245 167',
  'M267 150 L311 147 C312 112 264 117 265 150 Q266 188 308 172',
]
const colors = [
  '#ff88bf', '#ffc72a', '#ff9634', '#ff5657', '#3cd8ed', '#b5df38',
  '#ff6060', '#ffca31', '#ff86b3', '#3cdbd7', '#ff983b',
]
function layer(width: number, color: string | null, y: number, key: string) {
  return (
    <g key={key} transform={'translate(0 ' + y + ')'} strokeWidth={width}>
      {letters.map((d, i) => (
        <path
          key={i}
          transform={i < 6 ? 'translate(13 0)' : undefined}
          stroke={color || colors[i]}
          d={d}
        />
      ))}
    </g>
  )
}
export function Wordmark({ className = 'logoart' }: { className?: string }) {
  return (
    <svg
      viewBox="-14 -21 361 236"
      role="img"
      aria-label="LittleVoice"
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {layer(42, 'white', 6, 'w1')}
      {layer(42, 'white', 0, 'w2')}
      {layer(30, '#522344', 7, 'd1')}
      {layer(30, '#522344', 0, 'd2')}
      {layer(20, '#b43e4d', 4, 'r1')}
      {layer(20, null, 0, 'r2')}
      <path
        d="M33 8l1 11M87 5l2 -1M124 11l0 4M173 9v4M218 5v9M255 28l7 -4M15 99l4 12M104 137q3 -6 11 -7M171 97h1M212 136l6 -5M274 136l7 -6"
        stroke="white"
        opacity=".8"
        strokeWidth="5"
      />
    </svg>
  )
}
