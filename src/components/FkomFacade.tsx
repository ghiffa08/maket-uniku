import { laboratories, offices } from '../data/buildings'
import { pramukaTransform } from '../data/pramukaPlan'

// Both storeys use the same street elevation even when individual rooms change.
const bays = new Map<string, number>([['aslab', -1]])
laboratories.forEach((room, index) => {
  bays.set(room.id, index)
  bays.set(offices[index].id, index)
})
export const streetBay = (id: string) => bays.get(id)

function Emblem() {
  return (
    <g stroke="currentColor" strokeWidth="1.8" fill="none">
      <circle r="12" />
      <path d="M-8 -4Q-8 5 0 7Q8 5 8 -4M-5 -5L0 4 5 -5M0 -8V4M-5 8H5" />
    </g>
  )
}

function Entrance({ ground }: { ground: boolean }) {
  return (
    <>
      <rect width="550" height="154" fill="#eeeae0" />
      <path fill="#123785" d="M0 0H550V154H519V78H31V154H0Z" />
      {!ground && (
        <>
          <rect x="66" width="418" height="84" fill="#f7be31" />
          <path d="M0 0H550V13H0Z" fill="#442d21" opacity=".23" />
          <g transform="translate(275 24)" color="#173c7a">
            <Emblem />
          </g>
          <g textAnchor="middle" fill="#112f60" fontSize="21" fontWeight="850" letterSpacing=".6">
            <text x="275" y="55">
              FAKULTAS ILMU KOMPUTER
            </text>
            <text x="275" y="78">
              UNIVERSITAS KUNINGAN
            </text>
          </g>
          {[0, 484].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <rect width="66" height="84" fill="#59616a" />
              <rect x="4" y="18" width="58" height="54" fill="#253a50" stroke="#1956ad" strokeWidth="6" />
              <path d="M7 36H59M7 54H59M33 21V69" stroke="#a3b3c4" strokeWidth="2" />
            </g>
          ))}
        </>
      )}
      <rect x="114" y="95" width="322" height="59" fill="#88909a" />
      <rect x="185" y="98" width="180" height="55" fill="#152534" />
      <path
        d="M197 150V110H353V150M275 110V150M233 110V150M317 110V150"
        stroke="#9fb4be"
        strokeWidth="4"
        fill="#304d61"
      />
      {[72, 438].map((x) => (
        <g key={x} transform={`translate(${x} 95)`}>
          <rect width="40" height="59" fill="#1646ac" />
          <path d="M0 24H40M0 46H40" stroke="#9eacc6" strokeWidth="3" />
          <path d="M33 0H40V59H33Z" fill="#102f74" />
        </g>
      ))}
      <path d="M0 93H550V112H0Z" fill="#0b1d32" opacity=".34" />
      <path d="M25 82H525L548 96H2Z" fill="#605e68" />
      <path d="M0 96H550" stroke="#253447" strokeWidth="6" />
      <path d="M106 152H444L455 161H95Z" fill="#a4a9ad" stroke="#f7f4ec" strokeWidth="2" />
    </>
  )
}

function WindowBay({ end, ground }: { end: boolean; ground: boolean }) {
  return (
    <>
      <rect width="184" height="154" fill="#edece6" />
      {!ground && end && <rect width="184" height="81" fill="#666b70" />}
      {(ground ? [97] : [18, 97]).map((y) => (
        <g data-window-row={y} key={y} transform={`translate(0 ${y})`}>
          <rect
            x="12"
            width="160"
            height="43"
            fill="#20364a"
            stroke={y === 97 ? '#5c6a79' : end ? '#ffd057' : '#163f95'}
            strokeWidth="7"
          />
          <path d="M16 4H102L66 39H16ZM114 4H144L108 39H78Z" fill="#7594a5" opacity=".37" />
          <path d="M52 2V41M92 2V41M132 2V41M16 17H168" stroke="#a2b4bd" strokeWidth="2.5" />
        </g>
      ))}
      <path d="M0 84V154M184 84V154" stroke="#1649a6" strokeWidth="11" />
      <path d="M0 0H184V11H0ZM0 86H184V100H0Z" fill="#112538" opacity=".24" />
      <path d="M0 80H184V90H0Z" fill="#504e59" />
      <path d="M0 90H184M0 153H184" stroke="#303b48" strokeWidth="4" />
      {!ground && (
        <>
          <rect x="71" y="60" width="42" height="16" rx="2" fill="#cacbca" stroke="#8f9497" strokeWidth="2" />
          <circle cx="82" cy="68" r="6" fill="#687685" />
        </>
      )}
    </>
  )
}

// The campus faces the bottom of the screen. Reverse each local eave so
// the lettering reads left to right from Jalan Pramuka.
export function FkomFacade({
  bay,
  width,
  height,
  ground,
}: {
  ground: boolean
  bay: number
  width: number
  height: number
}) {
  const span = bay === -1 ? 550 : 184
  // Crop at the canopy so the ground floor keeps its original proportions.
  const top = ground ? 80 : 0
  return (
    <svg
      data-street-bay={bay}
      width={width}
      height={height}
      viewBox={`0 ${top} ${span} ${154 - top}`}
      preserveAspectRatio="none"
      overflow="hidden"
      transform={`translate(${width} 0) scale(-1 1)`}
    >
      {bay === -1 ? <Entrance ground={ground} /> : <WindowBay ground={ground} end={bay === 0 || bay === 5} />}
    </svg>
  )
}

export function FkomFence({ angle }: { angle: number }) {
  // Keep the sill on the street edge. Only the vertical faces foreshorten.
  const rad = (angle * Math.PI) / 180
  const up = (h: number) => `translate(${-h * Math.sin(rad)} ${-h * Math.cos(rad)})`
  const vertical = `matrix(1 0 ${0.52 * Math.sin(rad)} ${0.52 * Math.cos(rad)} 0 0)`

  return (
    <g transform={pramukaTransform} pointerEvents="none">
      <defs>
        <pattern id="fkom-rail" width="8" height="16" patternUnits="userSpaceOnUse">
          <rect width="4" height="16" fill="#fffcf1" />
          <rect x="4" width="1" height="16" fill="#a6adb4" />
        </pattern>
      </defs>
      <g transform="translate(403 -16) rotate(180)">
        <path d="M-282 0H325V4H-282Z" fill="#2a3341" opacity=".18" />
        <g transform={vertical} data-fence-face="">
          {[
            [-282, 226],
            [56, 269],
          ].map(([x, width]) => (
            <g key={x} transform={`translate(${x} -17) scale(${width / 226} 1)`}>
              <rect width="226" height="18" fill="url(#fkom-rail)" />
              <path d="M0 1H226" stroke="#faf9f4" strokeWidth="4" />
              <path d="M0 16H226" stroke="#555e64" strokeWidth="5" />
              {[0, 110, 219].map((i) => (
                <rect key={i} x={i} y="-3" width="7" height="21" fill="#61696c" />
              ))}
            </g>
          ))}
          <rect
            x="-42"
            y="-19"
            width="84"
            height="18"
            fill="url(#fkom-rail)"
            stroke="#f7f5ea"
            strokeWidth="2"
          />
          <path d="M-42 -9H42" stroke="#fbfaf6" strokeWidth="2" />
          {[-53, 53].map((x) => (
            <g key={x} transform={`translate(${x} -12)`}>
              <rect x="-12" y="-14" width="24" height="28" fill="#5a5c59" />
              <rect x="-9" y="-10" width="18" height="20" fill="#f1eee5" />
              <path d="M-13 -14H13" stroke="#a9a499" strokeWidth="4" />
              {Math.cos(rad) > 0 && (
                <g transform="scale(.58)" color="#4c535d">
                  <Emblem />
                </g>
              )}
            </g>
          ))}
        </g>
        <g transform={up(8.5)}>
          <path d="M-282 0H-54M54 0H325" stroke="#faf9f4" strokeWidth="3.5" />
          <path d="M-42 0H42" stroke="#dce1e1" strokeWidth="1.5" />
        </g>
        <g transform={up(13.5)}>
          {[-53, 53].map((x) => (
            <rect key={x} x={x - 13} y="-3" width="26" height="6" fill="#a9a499" />
          ))}
        </g>
      </g>
    </g>
  )
}
