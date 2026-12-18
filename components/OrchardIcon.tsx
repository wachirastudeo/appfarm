const artwork = {
  dashboard: <>
    <path fill="#ffb937" d="M4 10 12 3l8 7v9q0 2-2 2H6q-2 0-2-2Z"/>
    <path d="m2 11 9-8q1-1 2 0l9 8" stroke="#fa633a" strokeWidth="3" strokeLinecap="round" fill="none"/>
    <path fill="#006352" d="M9 21v-6a3 3 0 0 1 6 0v6Z"/>
    <path fill="#8be550" d="M12 11Q11 5 19 6q0 6-7 5"/>
  </>,
  plots: <>
    <path fill="#11a86e" d="m1 16 11-5 11 5v2l-11 5-11-5Z"/>
    <path fill="#99df49" d="m1 16 11-5 11 5-11 5Z"/>
    <path stroke="#75502b" strokeWidth="2.5" strokeLinecap="round" d="M12 9v8"/>
    <path fill="#00895e" d="M12 14C0 16 2 5 7 6c2-7 11-5 11 1 6 4 1 9-6 7"/>
    <circle cx="10" cy="7" r="5" fill="#32ca77"/><circle cx="15" cy="11" r="2" fill="#ffcf38"/>
  </>,
  operations: <>
    <rect x="2" y="4" width="20" height="18" rx="4" fill="#ffab30"/>
    <path fill="#f55332" d="M2 10V8q0-4 4-4h12q4 0 4 4v2Z"/>
    <path stroke="#773024" strokeWidth="2.5" strokeLinecap="round" d="M7 3v3m10-3v3"/>
    <path stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" d="m8 15 3 3 5-5"/>
  </>,
  finance: <>
    <rect x="2" y="5" width="18" height="14" rx="3" fill="#5135bc"/>
    <circle cx="14" cy="7" r="5.5" fill="#ffbf29"/><circle cx="14" cy="7" r="3" fill="#ffe789"/>
    <rect x="2" y="8" width="20" height="13" rx="3" fill="#9561ff"/>
    <path fill="#6030cb" d="M22 12h-5a3 3 0 0 0 0 6h5Z"/><circle cx="17.5" cy="15" r="1.4" fill="white"/>
  </>,
  activities: <>
    <rect x="3" y="2" width="18" height="20" rx="4" fill="#06986a"/>
    <path stroke="#89edac" strokeWidth="2" d="M7 2v20"/>
    <path fill="#d9fc76" d="M12 15q-4-8 7-8-1 9-7 8"/>
    <path stroke="#fff" strokeWidth="1.6" strokeLinecap="round" d="m11 17 5-6"/>
  </>,
  articles: <>
    <path fill="#d93269" d="M1 5q7-2 11 2 4-4 11-2v15q-6-2-11 2-5-4-11-2Z"/>
    <path fill="#ff8090" d="M3 3q5-1 9 2 4-3 9-2v14q-5-1-9 2-4-3-9-2Z"/>
    <path stroke="#fff" strokeWidth="1.6" strokeLinecap="round" d="M12 6v12M6 8l3 1m-3 3 3 1m6-4 3-1m-3 5 3-1"/>
  </>,
  mixing: <>
    <path fill="#62d9fb" d="M8 2h8v2h-1v5l6 9q2 4-3 4H6q-5 0-3-4l6-9V4H8Z"/>
    <path fill="#534de8" d="M7 14q2-2 5 0t5 0l3 5q0 1-2 1H6q-2 0-2-1Z"/>
    <circle cx="11" cy="17" r="1.5" fill="white"/><circle cx="13" cy="11" r="1" fill="white"/>
  </>,
  water: <>
    <path fill="#20bcff" d="M12 1C10 5 3 10 3 15a9 8 0 0 0 18 0C21 10 14 5 12 1"/>
    <path fill="#116aea" d="M4 15q3 3 8 0t9 0a8.5 8 0 0 1-17 0"/>
    <path stroke="white" strokeWidth="2" strokeLinecap="round" d="M8 12q-2 4 1 6" fill="none"/>
  </>,
  rain: <>
    <path fill="#8087ff" d="M6 15C0 15 0 6 6 6c3-8 14-5 13 2 6 1 5 7-1 7Z"/>
    <path fill="#b5caff" d="M5 13c-4-1-2-6 1-6 3-6 10-4 10 1 4 0 4 5 1 5Z"/>
    <path stroke="#00b5ff" strokeWidth="2.8" strokeLinecap="round" d="m7 18-1 2m7-2-2 4m8-4-1 2"/>
  </>,
  weather: <>
    <circle cx="15" cy="9" r="7" fill="#ffad19"/><circle cx="15" cy="9" r="4.5" fill="#ffe25a"/>
    <path fill="#2bbafb" d="M6 21C0 21 0 12 6 12c3-8 12-5 12 1 6 1 5 8-1 8Z"/>
  </>,
}

export type OrchardSymbol = keyof typeof artwork

export default function OrchardIcon({ name, size = 32 }: { name: OrchardSymbol; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" className="orchard-symbol shrink-0">
      {artwork[name]}
    </svg>
  )
}
