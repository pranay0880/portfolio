type Mood = "idle" | "thinking" | "happy";

/**
 * Original "Vegapunk" mascot: a helmeted droid in a hoodie, with LED eyes on the visor.
 * Drawn inline so each part can be animated with CSS. Colours follow the portfolio palette.
 */
export function AnimeMascot({ size = 48, mood = "idle" }: Readonly<{ size?: number; mood?: Mood }>) {
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      aria-hidden="true"
      className={`anime-mascot anime-mascot--${mood}`}
    >
      <defs>
        <linearGradient id="am-helmet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fdfaf5" />
          <stop offset="100%" stopColor="#d9c6a8" />
        </linearGradient>
        <linearGradient id="am-visor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#393e46" />
          <stop offset="100%" stopColor="#111418" />
        </linearGradient>
        <linearGradient id="am-hoodie" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#393e46" />
          <stop offset="100%" stopColor="#222831" />
        </linearGradient>
      </defs>

      <g className="anime-mascot__body">
        {/* hoodie */}
        <path d="M14 120 C14 96 30 84 60 84 C90 84 106 96 106 120 Z" fill="url(#am-hoodie)" />
        {/* hood rim behind the helmet */}
        <path d="M30 92 C26 78 40 70 60 70 C80 70 94 78 90 92 Z" fill="#2c3139" />
        {/* drawstrings */}
        <path d="M50 90 L48 108 M70 90 L72 108" stroke="#bd4444" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="48" cy="109" r="2.2" fill="#f1dec4" />
        <circle cx="72" cy="109" r="2.2" fill="#f1dec4" />
        {/* chest patch */}
        <rect x="80" y="98" width="16" height="11" rx="3" fill="#bd4444" />
        <text x="88" y="106.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#f1dec4" fontFamily="monospace">
          P3
        </text>

        {/* side ear-pods with blinking light */}
        <rect x="18" y="42" width="10" height="22" rx="4" fill="#393e46" />
        <rect x="92" y="42" width="10" height="22" rx="4" fill="#393e46" />
        <circle className="anime-mascot__led" cx="97" cy="53" r="2.5" fill="#bd4444" />

        {/* antenna: short bent stalk with a ball, sways */}
        <g className="anime-mascot__ear anime-mascot__ear--l">
          <path d="M34 26 Q28 14 20 10" stroke="#393e46" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="19" cy="9" r="4" fill="#bd4444" />
        </g>

        {/* helmet: tall egg-shaped dome, narrower on top */}
        <path
          d="M60 8 C80 8 94 30 94 54 C94 74 80 86 60 86 C40 86 26 74 26 54 C26 30 40 8 60 8 Z"
          fill="url(#am-helmet)"
          stroke="#393e46"
          strokeWidth="2.5"
        />
        {/* glossy black glass visor filling most of the face */}
        <path
          d="M60 16 C76 16 87 34 87 54 C87 70 76 79 60 79 C44 79 33 70 33 54 C33 34 44 16 60 16 Z"
          fill="url(#am-visor)"
          stroke="#111418"
          strokeWidth="1.5"
        />
        {/* big reflection highlight + small glint */}
        <path d="M42 30 C46 22 54 19 60 20 C52 24 47 30 45 38 C43 36 41 33 42 30 Z" fill="#fdfaf5" fillOpacity="0.75" />
        <circle cx="76" cy="30" r="2.5" fill="#fdfaf5" fillOpacity="0.6" />
        <path d="M80 62 C78 70 72 75 64 76" stroke="#fdfaf5" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" fill="none" />

        {/* visor display: his ID in glowing LED digits */}
        <g className="anime-mascot__eyes">
          <text
            x="60"
            y="62"
            textAnchor="middle"
            fontSize="22"
            fontWeight="800"
            fontFamily="monospace"
            letterSpacing="2"
            fill="#ff6b5e"
          >
            01
          </text>
        </g>
        {/* happy LED eyes (^ ^) */}
        <g className="anime-mascot__happy-eyes" stroke="#ff6b5e" strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="M42 58 L48 51 L54 58" />
          <path d="M66 58 L72 51 L78 58" />
        </g>
        {/* LED mouth bar (animates while thinking) */}
        <rect className="anime-mascot__mouth" x="55" y="68" width="8" height="2.5" rx="1.2" fill="#ff6b5e" />
      </g>

      {/* thinking gear */}
      <g className="anime-mascot__gear">
        <circle cx="106" cy="16" r="6" fill="none" stroke="#393e46" strokeWidth="3" strokeDasharray="3 2.3" />
        <circle cx="106" cy="16" r="2" fill="#393e46" />
      </g>
      {/* answer spark */}
      <g className="anime-mascot__bulb">
        <path d="M108 4 l2.5 7 7 2.5 -7 2.5 -2.5 7 -2.5 -7 -7 -2.5 7 -2.5 Z" fill="#bd4444" />
      </g>

      <path className="anime-mascot__spark anime-mascot__spark--b" d="M8 96 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5 Z" fill="#bd4444" />
    </svg>
  );
}
