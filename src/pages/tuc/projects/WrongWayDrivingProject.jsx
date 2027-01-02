import { useState } from 'react'
import { useInView } from 'react-intersection-observer'
import { Link } from 'react-router-dom'
import {
  FiAlertTriangle,
  FiArrowDown,
  FiArrowLeft,
  FiArrowRight,
  FiCheckCircle,
  FiCpu,
  FiDownload,
  FiMap,
  FiPause,
  FiPlay,
  FiSliders,
} from 'react-icons/fi'
import { useLanguage } from '../../../i18n/useLanguage'
import assetUrl from '../../../utils/assetUrl'

const KICKER = 'text-sm font-bold text-primary-700'
const HEADING = 'mt-2 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl'

// Checked against the originals in December 2026.
const SOURCES = [
  {
    id: 'source-1',
    label: 'ADAC e. V.: Falschfahrer auf Autobahnen, 2025',
    href: 'https://assets.adac.de/image/upload/v1750077083/ADAC-eV/Verkehrspolitik/PDFs/falschfahrer-adac-sp_na7sol.pdf',
  },
  {
    id: 'source-2',
    label: 'Unfallforschung der Versicherer (GDV): Unfälle durch Falschfahrten auf Autobahnen, Unfallforschung kompakt Nr. 127, 2023',
    href: 'https://www.udv.de/resource/blob/138938/b119aa00b5f273166851cf4afecfa69b/127-falschfahrer-data.pdf',
  },
]

const Cite = ({ n, pick }) => (
  <a
    href={`#source-${n}`}
    aria-label={pick(`Source ${n}`, `Quelle ${n}`)}
    className="ml-1 whitespace-nowrap text-xs font-bold text-primary-700 hover:underline"
  >
    [{n}]
  </a>
)

// Hero picture: a motorway at night, seen from the left lane. It is a night
// scene in both themes, so its colours are fixed. t = 0 is the vanishing point,
// t = 1 the lower edge.
const VP = [880, 250]
const at = (bottomX, t) => [VP[0] + (bottomX - VP[0]) * t, VP[1] + 390 * t]
const quad = (x1, x2, t1, t2) =>
  [at(x1, t1), at(x2, t1), at(x2, t2), at(x1, t2)].map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')
const DASHES = [[0.07, 0.085], [0.11, 0.14], [0.19, 0.25], [0.34, 0.46], [0.64, 0.88]]
const POSTS = [0.05, 0.08, 0.125, 0.19, 0.29, 0.45, 0.7]

// The traffic runs in an endless loop on top of the still picture. Every car and
// every glow is an HTML layer of its own that only changes `transform` and
// `opacity`, so the graphics card moves it and nothing is drawn again. Do not move
// them into the SVG, and keep them small: a layer is drawn once, at the size it
// has here, and then scaled.
//
// Coordinates are those of the picture. A car is scaled around the vanishing
// point: small is far away. There is one wrong-way car at a time. When it passes
// the viewer, its light dazzles (`wwd-dazzle`), and the next one starts as a point
// on the horizon behind that light.
const FAR = 0.015
const ONCOMING = { seconds: 11, near: 7.5, drawnAt: 3 }
const AHEAD = { seconds: 22, near: 2.4, drawnAt: 1.2 }

const keyframes = (name, steps) => `@keyframes ${name} { ${steps.join(' ')} }`
const drive = ({ near }, away, step) =>
  Array.from({ length: 41 }, (_, i) => {
    const closeness = away ? 1 - i / 40 : i / 40
    return `${i * 2.5}% { ${step(FAR * (near / FAR) ** (closeness ** 1.45), closeness)} }`
  })

const TRAFFIC_CSS = `
  .wwd-scene { container-type: size; }
  .wwd-stage { position: absolute; width: max(100cqw, 200cqh); aspect-ratio: 2; left: 50%; top: 50%; translate: -50% -50%; }
  .wwd-stage > *, .wwd-stage > * > * { position: absolute; }
  .wwd-car { inset: 0; transform-origin: ${(VP[0] / 1280) * 100}% ${(VP[1] / 640) * 100}%; }
  .wwd-car, .wwd-glow, .wwd-dazzle { will-change: transform, opacity; }
  .wwd-glow { border-radius: 50%; background: radial-gradient(closest-side, #fffbebf2, #fef3c799 12%, #fde68a24 45%, #fde68a00); }
  .wwd-dazzle { background: radial-gradient(closest-side, #fff7dbd9, #fde68a73 35%, #fde68a1f 65%, #fde68a00); }
  .wwd-oncoming { animation: wwd-oncoming ${ONCOMING.seconds}s linear -4s infinite; }
  .wwd-glow { animation: wwd-glow ${ONCOMING.seconds}s linear -4s infinite; }
  .wwd-dazzle { animation: wwd-dazzle ${ONCOMING.seconds}s linear -4s infinite; }
  .wwd-ahead { animation: wwd-ahead ${AHEAD.seconds}s linear -8s infinite; }
  .wwd-ahead-2 { animation-delay: -18s; }
  .wwd-paused * { animation-play-state: paused; }
  /* The blur of the menu bar is computed again for every frame while the picture
     moves: more than half of all the drawing here. So the bar is solid meanwhile, in
     the colour it has over the night sky. Without the blur alone, text would show
     through it. */
  body:has(.wwd-moving) .backdrop-blur-xl {
    backdrop-filter: none; -webkit-backdrop-filter: none;
    background-color: rgb(var(--bg-white));
    background-color: color-mix(in srgb, rgb(var(--bg-white)) 90%, #0a101d);
  }
  ${keyframes('wwd-oncoming', drive(ONCOMING, false, (scale) => `transform: scale(${(scale / ONCOMING.drawnAt).toFixed(4)});`))}
  ${keyframes('wwd-glow', drive(ONCOMING, false, (scale, closeness) =>
    `transform: scale(${(ONCOMING.drawnAt * scale ** -0.35).toFixed(4)}); opacity: ${Math.min(1, closeness / 0.2, (1 - closeness) / 0.1).toFixed(2)};`))}
  @keyframes wwd-dazzle { 0% { opacity: 1; } 5% { opacity: .75; } 17%, 82% { opacity: 0; } 93% { opacity: .6; } 100% { opacity: 1; } }
  ${keyframes('wwd-ahead', drive(AHEAD, true, (scale, closeness) =>
    `transform: scale(${(scale / AHEAD.drawnAt).toFixed(4)}); opacity: ${Math.min(1, closeness / 0.3).toFixed(2)};`))}
  @media (prefers-reduced-motion: reduce) {
    .wwd-stage * { animation: none; }
    .wwd-dazzle { opacity: 0; }
    .wwd-oncoming { transform: scale(${1 / ONCOMING.drawnAt}); }
    .wwd-glow { transform: scale(${ONCOMING.drawnAt}); }
    .wwd-ahead { transform: scale(${0.13 / AHEAD.drawnAt}); }
    .wwd-ahead-2 { transform: scale(${0.06 / AHEAD.drawnAt}); }
  }
`

// Places a box given in picture coordinates, enlarged around the vanishing point.
const box = (x, y, width, height, enlarged = 1, size = enlarged) => {
  const centre = [x + width / 2, y + height / 2].map((n, i) => VP[i] + (n - VP[i]) * enlarged)
  return {
    left: `${((centre[0] - (width * size) / 2) / 1280) * 100}%`,
    top: `${((centre[1] - (height * size) / 2) / 640) * 100}%`,
    width: `${((width * size) / 1280) * 100}%`,
    height: `${((height * size) / 640) * 100}%`,
  }
}

const OncomingCar = () => (
  <div className="wwd-car wwd-oncoming">
    <svg viewBox="804 318 74 58" style={box(804, 318, 74, 58, ONCOMING.drawnAt)}>
      <path d="M806 354 L812 326 Q814 320 822 320 H860 Q868 320 870 326 L876 354 V374 H806 Z" fill="#0b1120" />
    </svg>
    <div className="wwd-glow" style={box(698, 238, 236, 236, ONCOMING.drawnAt, 1)} />
    <div className="wwd-glow" style={box(748, 238, 236, 236, ONCOMING.drawnAt, 1)} />
    <svg viewBox="804 318 74 58" style={box(804, 318, 74, 58, ONCOMING.drawnAt)}>
      <circle cx="816" cy="356" r="8" fill="#ffffff" />
      <circle cx="866" cy="356" r="8" fill="#ffffff" />
    </svg>
  </div>
)

// Traffic in the right direction, seen from behind in the right lane: it passes
// the viewer and drives off. At scale 1 it stands on the lower edge of the picture.
const CarAhead = ({ className = '' }) => (
  <div className={`wwd-car wwd-ahead ${className}`}>
    <svg viewBox="1030 470 240 176" style={box(1030, 470, 240, 176, AHEAD.drawnAt)}>
      <defs>
        <radialGradient id="wwd-tail">
          <stop offset="0" stopColor="#f87171" stopOpacity="0.9" />
          <stop offset="0.3" stopColor="#ef4444" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ef4444" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="1066" y="616" width="34" height="26" rx="6" fill="#020617" />
      <rect x="1200" y="616" width="34" height="26" rx="6" fill="#020617" />
      <path d="M1052 560 Q1052 542 1066 536 L1084 490 Q1089 476 1106 476 H1194 Q1211 476 1216 490 L1234 536 Q1248 542 1248 560 V614 Q1248 624 1238 624 H1062 Q1052 624 1052 614 Z" fill="#0b1120" />
      <path d="M1084 534 L1099 495 Q1102 488 1110 488 H1190 Q1198 488 1201 495 L1216 534 Z" fill="#27364f" />
      <rect x="1122" y="578" width="56" height="16" rx="3" fill="#94a3b8" opacity="0.7" />
      <circle cx="1077" cy="562" r="46" fill="url(#wwd-tail)" />
      <circle cx="1223" cy="562" r="46" fill="url(#wwd-tail)" />
      <rect x="1060" y="554" width="36" height="15" rx="6" fill="#ef4444" />
      <rect x="1204" y="554" width="36" height="15" rx="6" fill="#ef4444" />
    </svg>
  </div>
)

const NightRoad = () => (
  <svg viewBox="0 0 1280 640" className="inset-0 h-full w-full">
    <defs>
      <linearGradient id="wwd-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#070c18" />
        <stop offset="1" stopColor="#1c2a44" />
      </linearGradient>
      <linearGradient id="wwd-road" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1e293b" />
        <stop offset="1" stopColor="#111827" />
      </linearGradient>
    </defs>

    <rect width="1280" height="640" fill="#0a101d" />
    <rect width="1280" height="250" fill="url(#wwd-sky)" />
    <path d="M0 250 V232 Q160 208 330 228 T660 226 T960 236 T1280 214 V250 Z" fill="#0a101d" />

    {/* Opposite carriageway, median, own carriageway */}
    <polygon points={quad(-520, 330, 0, 1)} fill="#151e2f" />
    <polygon points={quad(500, 1400, 0, 1)} fill="url(#wwd-road)" />
    <polygon points={quad(512, 526, 0.03, 1)} fill="#cbd5e1" opacity="0.75" />
    <polygon points={quad(1330, 1346, 0.03, 1)} fill="#cbd5e1" opacity="0.75" />
    {DASHES.map(([a, b]) => (
      <polygon key={a} points={quad(935, 951, a, b)} fill="#e2e8f0" opacity="0.85" />
    ))}

    {/* Guard rail on the median, marker posts on the right */}
    <polygon
      points={[[0.03, 110], [2.4, 110], [2.4, 70], [0.03, 70]].map(([t, h]) => `${at(400, t)[0]},${at(400, t)[1] - h * t}`).join(' ')}
      fill="#64748b"
      opacity="0.25"
    />
    {POSTS.map((t) => {
      const [x, y] = at(1440, t)
      return (
        <g key={t}>
          <rect x={x - 5 * t} y={y - 120 * t} width={10 * t} height={120 * t} fill="#94a3b8" opacity="0.6" />
          <rect x={x - 3 * t} y={y - 104 * t} width={6 * t} height={18 * t} fill="#ffffff" />
        </g>
      )
    })}
  </svg>
)

const NightScene = ({ pick }) => {
  // The traffic stands still while the picture is off screen, or when the visitor
  // stops it.
  const { ref, inView } = useInView({ initialInView: true })
  const [stopped, setStopped] = useState(false)

  return (
    <>
      <div
        ref={ref}
        role="img"
        aria-label={pick(
          'View from a car on a motorway at night. A pair of headlights is coming straight toward the viewer in the same lane.',
          'Blick aus einem Auto auf eine nächtliche Autobahn. Auf der eigenen Spur kommt ein Scheinwerferpaar direkt auf den Betrachter zu.',
        )}
        className={`wwd-scene relative h-full w-full overflow-hidden ${inView && !stopped ? 'wwd-moving' : 'wwd-paused'}`}
      >
        <style>{TRAFFIC_CSS}</style>
        <div className="wwd-stage">
          <NightRoad />
          <CarAhead className="wwd-ahead-2" />
          <CarAhead />
          <OncomingCar />
          <div className="wwd-dazzle" style={box(430, -60, 880, 800)} />
        </div>
      </div>
      <button
        type="button"
        onClick={() => setStopped(!stopped)}
        aria-label={stopped ? pick('Play the animation', 'Animation abspielen') : pick('Pause the animation', 'Animation anhalten')}
        className="absolute bottom-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#ffffff40] bg-[#0a101dcc] text-white transition hover:border-[#ffffff99] motion-reduce:hidden md:right-6"
      >
        {stopped ? <FiPlay className="h-4 w-4" aria-hidden="true" /> : <FiPause className="h-4 w-4" aria-hidden="true" />}
      </button>
    </>
  )
}

// The traffic scene from the project pitch, reduced to one edge node and told in
// three steps. Road greys, vehicle colours and signal reds are the same in both
// themes; labels and panels flip by role.
const WRONG_WAY_CAR = [
  { x: 462, y: 366, r: -2 },
  { x: 444, y: 292, r: -17 },
  { x: 421, y: 225, r: -27 },
]
const TRAFFIC = [
  { x: 625, y: 58, dx: -35 },
  { x: 390, y: 86, dx: -45 },
  { x: 160, y: 58, dx: -60 },
  { x: 560, y: 148, dx: 60 },
  { x: 300, y: 148, dx: 70 },
]
const MOVE = 'transform 900ms ease-in-out'

const Car = ({ x, y, r = 0, color, children }) => (
  <g style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg)`, transition: MOVE }} className="motion-reduce:!transition-none">
    <rect x="-19" y="-10" width="38" height="20" rx="6" fill={color} stroke="#0f172a" strokeOpacity="0.35" />
    <rect x="-9" y="-7" width="6" height="14" rx="2" fill="#0f172a" opacity="0.55" />
    <rect x="5" y="-7" width="7" height="14" rx="2" fill="#0f172a" opacity="0.55" />
    {children}
  </g>
)

const SVG_LABEL = 'text-[25px] font-bold sm:text-[16px]'

const ScenarioScene = ({ step, pick }) => {
  const car = WRONG_WAY_CAR[step]
  return (
    <svg
      viewBox="0 0 720 450"
      role="img"
      aria-label={[
        pick(
          'Step 1: a red car turns from the access road into the exit ramp and drives up toward the motorway, against the permitted direction.',
          'Schritt 1: Ein rotes Auto biegt von der Zufahrtsstraße in die Ausfahrt ein und fährt entgegen der erlaubten Richtung auf die Autobahn zu.',
        ),
        pick(
          'Step 2: GPS positions of the red car reach the edge node. Its estimated heading points up the ramp, the permitted direction points down.',
          'Schritt 2: GPS-Positionen des roten Autos erreichen den Edge-Knoten. Die geschätzte Fahrtrichtung zeigt die Rampe hinauf, die erlaubte hinunter.',
        ),
        pick(
          'Step 3: the edge node sends an alert to a vehicle approaching on the motorway. The red car is still on the ramp.',
          'Schritt 3: Der Edge-Knoten warnt ein Fahrzeug, das sich auf der Autobahn nähert. Das rote Auto ist noch auf der Rampe.',
        ),
      ][step]}
      className="block h-auto w-full"
    >
      <defs>
        <marker id="wwd-dir" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M1 1 L9 5 L1 9" fill="none" stroke="#ffffff" strokeWidth="2" />
        </marker>
        <marker id="wwd-signal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill="#dc2626" />
        </marker>
        <marker id="wwd-data" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill="#0d9488" />
        </marker>
      </defs>

      {/* Roads */}
      <g fill="none" stroke="#475569">
        <path d="M0 72 H720" strokeWidth="58" />
        <path d="M0 138 H720" strokeWidth="58" />
        <path d="M330 180 C420 180 425 235 440 280 C452 318 462 345 462 410" strokeWidth="38" />
        <path d="M0 412 H720" strokeWidth="50" />
      </g>
      <path d="M215 160 L262 199 H332 V160 Z" fill="#475569" />
      <g fill="none" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="13 12" opacity="0.8">
        <path d="M0 72 H720" />
        <path d="M0 138 H720" />
        <path d="M0 412 H720" />
      </g>
      <g fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.9">
        <path d="M516 58 H482" markerEnd="url(#wwd-dir)" />
        <path d="M256 86 H222" markerEnd="url(#wwd-dir)" />
        <path d="M400 124 H434" markerEnd="url(#wwd-dir)" />
        <path d="M640 124 H674" markerEnd="url(#wwd-dir)" />
        <path d="M352 183 Q376 185 392 197" markerEnd="url(#wwd-dir)" />
      </g>

      {/* Traffic; the teal car is connected to the edge node */}
      {TRAFFIC.map(({ x, y, dx }) => (
        <Car key={`${x}-${y}`} x={x + dx * step} y={y} r={dx < 0 ? 180 : 0} color="#e2e8f0" />
      ))}
      <Car x={48 + 38 * step} y={124} color="#2dd4bf" />

      {/* Edge node */}
      <g>
        <rect
          x="86" y="256" width="236" height="76" rx="14"
          strokeWidth={step > 0 ? 3 : 1.5}
          className={`fill-current text-[color:var(--wwd-panel)] ${step > 0 ? 'stroke-teal-600' : 'stroke-slate-400'}`}
        />
        <g fill="none" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round">
          <rect x="102" y="274" width="28" height="14" rx="3" />
          <rect x="102" y="292" width="28" height="14" rx="3" />
          <path d="M109 281 H109.5 M109 299 H109.5" strokeWidth="4" />
        </g>
        <text x="144" y="302" fill="currentColor" className="text-[25px] font-bold text-slate-900 sm:text-[17px]">
          {pick('Edge node', 'Edge-Knoten')}
        </text>
      </g>

      {/* Step 2: positions, telemetry, comparison */}
      {step > 0 && (
        <g fill="#fca5a5">
          <circle cx="462" cy="386" r="4" />
          <circle cx="461" cy="362" r="4" />
          <circle cx="457" cy="339" r="4" />
          {step > 1 && <circle cx="450" cy="312" r="4" />}
          {step > 1 && <circle cx="442" cy="287" r="4" />}
          {step > 1 && <circle cx="434" cy="261" r="4" />}
        </g>
      )}
      {step === 1 && (
        <>
          <path d="M422 296 H332" fill="none" stroke="#0d9488" strokeWidth="3" strokeDasharray="7 6" markerEnd="url(#wwd-data)" />
          <text x="376" y="284" textAnchor="middle" fill="currentColor" className={`${SVG_LABEL} text-slate-800`}>GPS</text>
          <rect x="508" y="222" width="196" height="118" rx="14" strokeWidth="1.5" className="fill-current stroke-slate-400 text-[color:var(--wwd-panel)]" />
          <path d="M534 268 V240" stroke="#dc2626" strokeWidth="5" markerEnd="url(#wwd-signal)" />
          <path d="M534 296 V318" stroke="#64748b" strokeWidth="5" />
          <path d="M523 312 L534 326 L545 312 Z" fill="#64748b" />
          <text x="558" y="264" fill="currentColor" className="text-[25px] font-bold text-red-700 sm:text-[17px]">{pick('Estimated', 'Geschätzt')}</text>
          <text x="558" y="318" fill="currentColor" className="text-[25px] font-bold text-slate-800 sm:text-[17px]">{pick('Permitted', 'Erlaubt')}</text>
        </>
      )}

      {/* Step 3: alert */}
      {step === 2 && (
        <>
          <path d="M204 252 C190 215 152 196 134 144" fill="none" stroke="#dc2626" strokeWidth="3" strokeDasharray="7 6" markerEnd="url(#wwd-signal)" />
          <text x="24" y="222" fill="currentColor" className={`${SVG_LABEL} text-red-700`}>{pick('Alert', 'Warnung')}</text>
        </>
      )}

      <Car x={car.x} y={car.y} r={car.r - 90} color="#dc2626" />
      {step !== 1 && (
        <text x={step === 0 ? 496 : 462} y={step === 0 ? 362 : 236} fill="currentColor" className={`${SVG_LABEL} text-red-700`}>
          {pick('Wrong-way car', 'Falschfahrer')}
        </text>
      )}

      <g fill="currentColor" className="text-slate-800">
        <text x="14" y="30" className={SVG_LABEL}>{pick('Motorway', 'Autobahn')}</text>
        <text x="14" y="376" className={SVG_LABEL}>{pick('Access road', 'Zufahrtsstraße')}</text>
        {step === 0 && <text x="456" y="222" className={SVG_LABEL}>{pick('Exit ramp', 'Ausfahrt')}</text>}
      </g>
    </svg>
  )
}

const Scenario = ({ pick }) => {
  const [step, setStep] = useState(0)
  const steps = [
    {
      title: pick('The wrong turn', 'Falsch abgebogen'),
      body: pick(
        'A driver enters the exit ramp from the access road and may not have noticed the mistake.',
        'Jemand fährt von der Zufahrtsstraße in die Ausfahrt und hat den Fehler womöglich noch nicht bemerkt.',
      ),
    },
    {
      title: pick('Two directions, one contradiction', 'Zwei Richtungen, ein Widerspruch'),
      body: pick(
        'GPS positions show where the car is heading. An edge node compares this with the permitted lane direction.',
        'GPS-Positionen zeigen, wohin das Auto fährt. Ein Edge-Knoten vergleicht das mit der erlaubten Spurrichtung.',
      ),
    },
    {
      title: pick('A warning where it counts', 'Eine Warnung an die Richtigen'),
      body: pick(
        'The alert goes to a vehicle that is approaching the danger, while the wrong-way car is still on the ramp.',
        'Die Warnung geht an ein Fahrzeug, das auf die Gefahr zufährt, während der Falschfahrer noch auf der Rampe ist.',
      ),
    },
  ]

  return (
    <figure>
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 lg:grid-cols-[1fr_20rem]">
        <div className="self-center [--wwd-panel:#ffffff] dark:[--wwd-panel:#0f172a]">
          <ScenarioScene step={step} pick={pick} />
        </div>
        <ol className="flex flex-col divide-y divide-slate-200 border-t border-slate-200 bg-white lg:border-l lg:border-t-0">
          {steps.map(({ title, body }, index) => {
            const active = step === index
            return (
              <li key={title} className="flex flex-1">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStep(index)}
                  className={`flex w-full gap-4 p-5 text-left transition ${active ? 'bg-primary-50' : 'hover:bg-slate-50'}`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-black ${
                      active ? 'bg-primary-700 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span>
                    <span className="block text-base font-bold leading-6 text-slate-900">{title}</span>
                    <span className="mt-1 block text-sm leading-6 text-slate-600">{body}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
      <figcaption className="mt-3 text-sm leading-6 text-slate-600">
        {pick(
          'The planned scenario, to be simulated in SUMO. Select a step to follow it.',
          'Das geplante Szenario, das in SUMO simuliert werden soll. Wähle einen Schritt, um es zu verfolgen.',
        )}
      </figcaption>
    </figure>
  )
}

// Where the analysed wrong-way accidents began (source 2, figure 7, n = 146). "Other"
// adds up the three smallest groups: 6.2 + 3.4 + 0.7.
const ORIGINS = [
  { en: 'Entering through an exit ramp', de: 'Einfahrt über eine Ausfahrt', value: 41.1, focus: true },
  { en: 'U-turn in moving traffic', de: 'Wenden im fließenden Verkehr', value: 37.7 },
  { en: 'Leaving a rest area the wrong way', de: 'Raststätte oder Parkplatz falsch verlassen', value: 11.0 },
  { en: 'Other manoeuvres', de: 'Andere Manöver', value: 10.3 },
]

const OriginChart = ({ pick }) => (
  <figure className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
    <figcaption className="text-lg font-bold leading-7 text-slate-900">
      {pick('How the analysed wrong-way accidents began', 'So begannen die untersuchten Falschfahrt-Unfälle')}
    </figcaption>
    <ul className="mt-6 space-y-5">
      {ORIGINS.map(({ en, de, value, focus }) => (
        <li key={en}>
          <div className="flex items-baseline justify-between gap-4 text-sm leading-6">
            <span className={focus ? 'font-bold text-slate-900' : 'text-slate-600'}>{pick(en, de)}</span>
            <span className={`shrink-0 whitespace-nowrap tabular-nums ${focus ? 'text-xl font-black text-slate-900' : 'font-bold text-slate-600'}`}>
              {pick(`${value.toFixed(1)}%`, `${value.toFixed(1).replace('.', ',')} %`)}
            </span>
          </div>
          <div
            aria-hidden="true"
            className={`mt-1.5 h-3 rounded-r ${focus ? 'bg-[#dc2626]' : 'bg-[#94a3b8] dark:bg-[#64748b]'}`}
            style={{ width: `${(value / 41.1) * 100}%` }}
          />
        </li>
      ))}
    </ul>
    <p className="mt-6 text-xs leading-5 text-slate-600">
      {pick(
        '146 accidents in Germany, 2002 to 2022, for which the first manoeuvre is known. Rounded values.',
        '146 Unfälle in Deutschland, 2002 bis 2022, bei denen das erste Manöver bekannt ist. Werte gerundet.',
      )}
      <Cite n={2} pick={pick} />
    </p>
  </figure>
)

const Service = ({ children, active = true }) => (
  <div
    className={`flex min-h-[4.5rem] flex-1 items-center rounded-xl border px-4 py-3 text-sm font-semibold leading-5 ${
      active ? 'border-slate-200 bg-white text-slate-900 shadow-sm' : 'border-dashed border-slate-300 text-slate-500'
    }`}
  >
    {children}
  </div>
)

const Then = () => (
  <span className="flex shrink-0 items-center justify-center text-slate-500" aria-hidden="true">
    <FiArrowDown className="h-4 w-4 sm:hidden" />
    <FiArrowRight className="hidden h-4 w-4 sm:block" />
  </span>
)

// The architecture slide as something to try: choosing a configuration changes
// which services are deployed.
const ChainConfigurator = ({ pick }) => {
  const [vision, setVision] = useState(false)

  const options = [
    { value: false, label: pick('GPS only', 'Nur GPS') },
    { value: true, label: pick('GPS + vision', 'GPS + Kamera') },
  ]

  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-bold text-slate-900">
          {pick('Choose a configuration', 'Wähle eine Konfiguration')}
        </p>
        <div
          role="group"
          aria-label={pick('Configuration of the detection chain', 'Konfiguration der Erkennungskette')}
          className="inline-flex w-fit gap-1 rounded-full border border-slate-200 bg-white p-1"
        >
          {options.map(({ value, label }) => (
            <button
              key={label}
              type="button"
              aria-pressed={vision === value}
              onClick={() => setVision(value)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                vision === value ? 'bg-primary-700 text-white' : 'text-slate-600 hover:text-primary-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-7 grid gap-4 lg:grid-cols-[1fr_auto_11rem] lg:items-center">
        <div className="space-y-4">
          <div className="rounded-2xl border border-primary-200 bg-primary-50 p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-base font-bold text-slate-900">{pick('GPS-based detection', 'GPS-basierte Erkennung')}</h3>
              <span className="text-xs font-bold text-primary-700">{pick('Required', 'Erforderlich')}</span>
            </div>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              {pick('Input: simulated GPS positions and the lane map from SUMO', 'Eingabe: simulierte GPS-Positionen und die Fahrspurkarte aus SUMO')}
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <Service>{pick('Estimate heading from GPS positions', 'Fahrtrichtung aus GPS-Positionen schätzen')}</Service>
              <Then />
              <Service>{pick('Check heading against the permitted lane direction', 'Fahrtrichtung mit der erlaubten Spurrichtung vergleichen')}</Service>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-4 sm:p-5 ${
              vision ? 'border-primary-200 bg-primary-50' : 'border-dashed border-slate-300'
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className={`text-base font-bold ${vision ? 'text-slate-900' : 'text-slate-600'}`}>
                {pick('Visual verification', 'Visuelle Überprüfung')}
              </h3>
              <span className={`text-xs font-bold ${vision ? 'text-primary-700' : 'text-slate-500'}`} aria-live="polite">
                {vision
                  ? pick('Optional, selected', 'Optional, ausgewählt')
                  : pick('Optional, not deployed', 'Optional, nicht bereitgestellt')}
              </span>
            </div>
            <p className={`mt-1 text-xs leading-5 ${vision ? 'text-slate-600' : 'text-slate-500'}`}>
              {pick('Input: camera frames', 'Eingabe: Kamerabilder')}
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <Service active={vision}>{pick('Detect vehicles, for example with YOLO', 'Fahrzeuge erkennen, zum Beispiel mit YOLO')}</Service>
              <Then />
              <Service active={vision}>{pick('Track movement across frames', 'Bewegung über mehrere Bilder verfolgen')}</Service>
            </div>
          </div>
        </div>

        <span className="flex justify-center text-slate-500" aria-hidden="true">
          <FiArrowDown className="h-5 w-5 lg:hidden" />
          <FiArrowRight className="hidden h-5 w-5 lg:block" />
        </span>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <FiAlertTriangle className="h-5 w-5 text-red-700" aria-hidden="true" />
          <h3 className="mt-3 text-base font-bold leading-6 text-slate-900">
            {pick('Wrong-way decision', 'Entscheidung: Falschfahrt?')}
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            {pick('Uses the available evidence.', 'Nutzt die verfügbaren Hinweise.')}
          </p>
        </div>
      </div>
    </div>
  )
}

const WrongWayDrivingProject = () => {
  const { pick } = useLanguage()

  const facts = [
    {
      value: pick('about 2,000', 'rund 2.000'),
      body: pick('wrong-way drivers are reported on German motorways every year.', 'Falschfahrer werden jedes Jahr auf deutschen Autobahnen gemeldet.'),
      source: 1,
    },
    {
      value: '7 %',
      valueEn: '7%',
      body: pick(
        'of motorway deaths are caused by wrong-way driving, although it accounts for only 0.5% of accidents.',
        'der Getöteten auf Autobahnen gehen auf Falschfahrten zurück, aber nur 0,5 % der Unfälle.',
      ),
      source: 2,
    },
    {
      value: pick('3.5 to 4 min', '3,5 bis 4 Min.'),
      body: pick('pass between a report coming in and the warning on the radio.', 'vergehen vom Eingang einer Meldung bis zur Warnung im Radio.'),
      source: 2,
    },
  ]

  const parts = [
    {
      Icon: FiMap,
      title: pick('Simulate', 'Simulieren'),
      body: pick(
        'SUMO will supply normal traffic and wrong-way entries, including the GPS positions of the vehicles. Nobody has to take a risk on a real road.',
        'SUMO soll normalen Verkehr und Falschfahrten liefern, samt GPS-Positionen der Fahrzeuge. Niemand muss dafür auf einer echten Straße etwas riskieren.',
      ),
    },
    {
      Icon: FiCpu,
      title: pick('Detect', 'Erkennen'),
      body: pick(
        'A detection chain will run on physical edge devices. It estimates a vehicle’s heading and compares it with the permitted lane direction.',
        'Eine Erkennungskette soll auf physischen Edge-Geräten laufen. Sie schätzt die Fahrtrichtung eines Fahrzeugs und vergleicht sie mit der erlaubten Spurrichtung.',
      ),
    },
    {
      Icon: FiSliders,
      title: pick('Configure', 'Konfigurieren'),
      body: pick(
        'A feature model will describe which microservices are deployed: GPS-based detection always, visual verification if wanted.',
        'Ein Feature-Modell soll beschreiben, welche Microservices bereitgestellt werden: die GPS-basierte Erkennung immer, die visuelle Überprüfung auf Wunsch.',
      ),
    },
  ]

  const bring = [
    pick('Basic programming skills, for example in Python and Java or C#', 'Grundkenntnisse im Programmieren, zum Beispiel in Python und Java oder C#'),
    pick('Interest in software engineering, traffic simulation or edge computing', 'Interesse an Softwaretechnik, Verkehrssimulation oder Edge Computing'),
  ]

  return (
    <div className="min-h-screen bg-white font-sans text-slate-950">
      <header className="relative overflow-hidden border-b border-slate-200 bg-[#0a101d] text-white">
        <div className="relative z-10 px-6 pt-24 md:px-10 md:pt-28 lg:pb-24">
          <div className="mx-auto max-w-6xl">
            <Link
              to="/ai-team-projects"
              className="inline-flex items-center gap-2 rounded-full border border-[#ffffff40] bg-[#0a101dcc] px-4 py-2 text-sm font-bold text-white transition hover:border-[#ffffff99]"
            >
              <FiArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {pick('AI Team Projects', 'AI-Team-Projekte')}
            </Link>
            <div className="mt-10 max-w-xl lg:mt-16">
              <h1 className="text-lg font-bold leading-7 text-primary-300 sm:text-xl">
                {pick('Wrong-Way Driving Detection at the Edge', 'Falschfahrererkennung an der Edge')}
              </h1>
              <p className="mt-3 font-heading text-[2rem] font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                <span className="block">{pick('Two headlights.', 'Zwei Scheinwerfer.')}</span>{' '}
                <span className="block">{pick('In your lane.', 'Auf deiner Spur.')}</span>
              </p>
              <p className="mt-6 text-lg leading-8 text-[#e2e8f0]">
                {pick(
                  'Someone took the exit ramp from the wrong end. A regional warning says that a wrong-way driver is nearby. Whether the car is coming toward you, it hardly tells you.',
                  'Jemand ist vom falschen Ende in die Ausfahrt gefahren. Eine regionale Warnung sagt dir, dass ein Falschfahrer in der Nähe ist. Ob er auf dich zukommt, erfährst du kaum.',
                )}
              </p>
              <p className="mt-6 text-sm font-bold text-white">
                {pick('AI Team Project, coming next semester', 'AI-Team-Projekt, ab nächstem Semester')}
              </p>
              <a
                href={assetUrl('/documents/project-descriptions/wrong-way-driving-detection-project-pitch.pdf')}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-600"
              >
                <FiDownload className="h-4 w-4" aria-hidden="true" />
                {pick('Download project pitch (PDF)', 'Projekt-Pitch herunterladen (PDF)')}
              </a>
            </div>
          </div>
        </div>
        <div className="h-72 lg:absolute lg:inset-0 lg:h-auto">
          <NightScene pick={pick} />
        </div>
      </header>

      <main className="px-6 py-16 md:px-10 md:py-20">
        <div className="mx-auto max-w-6xl space-y-24">
          <section>
            <p className={KICKER}>{pick('Why', 'Warum')}</p>
            <h2 className={HEADING}>{pick('Rare, but far too often fatal', 'Selten, aber viel zu oft tödlich')}</h2>
            <dl className="mt-8 grid gap-8 border-y border-slate-200 py-8 md:grid-cols-3">
              {facts.map(({ value, valueEn, body, source }) => (
                <div key={body} className="flex flex-col">
                  <dt className="order-2 mt-2 text-base leading-7 text-slate-600">
                    {body}
                    <Cite n={source} pick={pick} />
                  </dt>
                  <dd className="order-1 font-heading text-4xl font-black tracking-tight text-slate-950">
                    {valueEn ? pick(valueEn, value) : value}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-12 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
              <div>
                <h3 className="text-2xl font-black leading-tight tracking-tight text-slate-950">
                  {pick('It often starts on the exit ramp', 'Oft beginnt es an der Ausfahrt')}
                </h3>
                <div className="mt-4 space-y-4 text-base leading-7 text-slate-700">
                  <p>
                    {pick(
                      'In four out of ten analysed accidents, the wrong-way driver had entered the motorway through an exit ramp. No other starting point was more frequent.',
                      'Bei vier von zehn untersuchten Unfällen war der Falschfahrer über eine Ausfahrt auf die Autobahn gelangt. Kein anderer Beginn war häufiger.',
                    )}
                  </p>
                  <p>
                    {pick(
                      'The driver may still be unaware of the mistake and continue toward the motorway. On the ramp, there is still a chance to notice it before others are in danger.',
                      'Die Person am Steuer hat den Fehler womöglich noch gar nicht bemerkt und fährt weiter in Richtung Autobahn. Auf der Rampe besteht noch die Chance, ihn zu erkennen, bevor andere in Gefahr geraten.',
                    )}
                  </p>
                </div>
              </div>
              <OriginChart pick={pick} />
            </div>
          </section>

          <section>
            <p className={KICKER}>{pick('What', 'Was')}</p>
            <h2 className={`${HEADING} max-w-4xl`}>
              {pick(
                'Can we detect wrong-way drivers before they reach the motorway?',
                'Können wir Falschfahrer erkennen, bevor sie die Autobahn erreichen?',
              )}
            </h2>
            <p className="mb-8 mt-5 max-w-3xl text-lg leading-8 text-slate-700">
              {pick(
                'That is the question of this project. The idea is edge computing. The “edge” is the edge of the network: small computers close to the road instead of a distant data centre. Data has a shorter way to travel, and when a car is going the wrong way, every second counts. Students will build a testbed to try it out.',
                'Das ist die Frage dieses Projekts. Die Idee heißt Edge Computing. Die „Edge“ ist der Rand des Netzwerks: kleine Rechner nahe an der Straße statt eines entfernten Rechenzentrums. Die Daten haben einen kürzeren Weg, und bei einer Falschfahrt zählt jede Sekunde. Um das auszuprobieren, bauen Studierende eine Testumgebung.',
              )}
            </p>
            <Scenario pick={pick} />
          </section>

          <section>
            <p className={KICKER}>{pick('How', 'Wie')}</p>
            <h2 className={HEADING}>{pick('Simulated traffic, real edge devices', 'Simulierter Verkehr, echte Edge-Geräte')}</h2>
            <div className="mt-8 grid gap-8 md:grid-cols-3">
              {parts.map(({ Icon, title, body }) => (
                <div key={title}>
                  <Icon className="h-7 w-7 text-primary-700" aria-hidden="true" />
                  <h3 className="mt-3 text-xl font-bold text-slate-900">{title}</h3>
                  <p className="mt-2 text-base leading-7 text-slate-600">{body}</p>
                </div>
              ))}
            </div>
            <h3 className="mb-5 mt-14 text-xl font-bold text-slate-900">
              {pick('The planned detection chain', 'Die geplante Erkennungskette')}
            </h3>
            <ChainConfigurator pick={pick} />
          </section>

          <section className="grid gap-10 rounded-3xl bg-slate-950 px-6 py-10 text-white sm:px-10 md:grid-cols-2">
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white">{pick('You start from zero', 'Ihr startet bei null')}</h2>
              <p className="mt-4 text-base leading-7 text-[#e2e8f0]">
                {pick(
                  'Many questions are still open, and answering them is part of the project. That is why there is a strong focus on requirements engineering and the assurance strategy that goes with it.',
                  'Viele Fragen sind noch offen und werden im Projekt erarbeitet. Ein Schwerpunkt liegt deshalb auf dem Requirements Engineering und der dazugehörigen Absicherungsstrategie.',
                )}
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white">{pick('What you should bring', 'Was du mitbringen solltest')}</h2>
              <ul className="mt-4 space-y-3">
                {bring.map((item) => (
                  <li key={item} className="flex gap-3 text-base leading-7 text-[#e2e8f0]">
                    <FiCheckCircle className="mt-1.5 h-4 w-4 shrink-0 text-primary-300" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <footer className="flex flex-col gap-8 border-t border-slate-200 pt-8 md:flex-row md:items-start md:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-sm font-bold text-slate-900">{pick('Sources', 'Quellen')}</h2>
              <ol className="mt-2 space-y-2 text-sm leading-6 text-slate-600">
                {SOURCES.map(({ id, label, href }, index) => (
                  <li key={id} id={id} className="flex scroll-mt-32 gap-2">
                    <span>[{index + 1}]</span>
                    <a href={href} target="_blank" rel="noreferrer" className="min-w-0 underline underline-offset-4 hover:text-primary-700">
                      {label}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
            <Link
              to="/ai-team-projects"
              className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-primary-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-800"
            >
              {pick('Explore all AI Team Projects', 'Alle AI-Team-Projekte ansehen')}
              <FiArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default WrongWayDrivingProject
