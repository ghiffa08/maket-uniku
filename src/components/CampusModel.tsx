import { memo } from 'react'
import { buildings, outlines } from '../data/buildings'
import { contextRoofs, previewScale } from '../data/sitePlan'
import { Landscape, Materials, Trees } from './ModelLandscape'
import { RoofDetail } from './ModelRoofs'

const masonry = new Set(['hukum', 'pascasarjana', 'fkip', 'yayasan', 'masjid', 'kehutanan'])
const trim: Record<string,string> = {
  'student-center': '#ed8448', kantin: '#d65156', digicorner: '#ebb24a',
  'pos-satpam': '#e56252', atm: '#4089be',
}

// Roof pixels are shared with Satelit. Only the facade extends below them.
// Depth is illustrative and limited by the clearance to the surrounding streets.
const depths: Record<string, number> = {
  parkiran: 0, taman: 0, lapangan: 0, 'lapangan-ukm': 0,
  atm: 18, 'pos-satpam': 20, digicorner: 26, ukm: 29, kantin: 37,
  kehutanan: 38, yayasan: 45, masjid: 46, perpustakaan: 48,
  'student-center': 48, pascasarjana: 47, rektorat: 59, feb: 43, hukum: 50, fkip: 58,
}
const side = .26

function volume(points: string, height: number) {
  const vertices = points.split(/\s+/).map(pair => {
    const [x, y] = pair.split(',').map(Number)
    return { x, y }
  })
  const area = vertices.reduce((sum, a, i) => {
    const b = vertices[(i + 1) % vertices.length]
    return sum + a.x * b.y - b.x * a.y
  }, 0)
  const walls = vertices.flatMap((a, i) => {
    const b = vertices[(i + 1) % vertices.length]
    const vx = b.x - a.x, vy = b.y - a.y
    if (!height || (vy * side - vx) * area <= 0) return []
    const width = Math.hypot(vx, vy)
    return [{
      transform: `matrix(${vx/width} ${vy/width} ${side} 1 ${a.x} ${a.y})`,
      sunny: Math.abs(vy) < Math.abs(vx),
      width, order: a.y + b.y + (a.x + b.x) * side,
    }]
  }).sort((a,b) => a.order - b.order)
  return { points, walls, height, order: Math.max(...vertices.map(p => p.y)) }
}

const sites = buildings.flatMap(b => outlines(b).map((points, index) => ({
  ...volume(points, depths[b.id] ?? 45), id: b.id, index,
}))).sort((a,b) => a.order - b.order)
const neighbors = contextRoofs.map(points => volume(points, 5)).sort((a,b) => a.order - b.order)
type Shape = ReturnType<typeof volume>

function Facade({id, width, height, sunny}: {id: string; width: number; height: number; sunny: boolean}) {
  const solid = masonry.has(id)
  const color = solid ? (sunny ? '#ecebf0' : '#b7bcc9') : (sunny ? '#83cfcc' : '#468895')
  const floors = Math.max(1, Math.round(height / (solid ? 21 : 28)))
  const bays = Math.max(1, Math.round(width / (solid ? 82 : 63)))
  const floor = height / floors, bay = width / bays
  const lines = Array.from({length:bays - 1}, (_,i) => `M${(i+1)*bay} 0V${height}`).join('')
  return <>
    <rect width={width} height={height} fill={color} stroke={color} strokeWidth="1.6" />
    {solid ? width > 40 && Array.from({length:floors}, (_,i) =>
      <g key={i} transform={`translate(0 ${floor*(i+.28)})`}>
        {Array.from({length:bays}, (_,j) =>
          <g key={j} transform={`translate(${bay*(j+.35)} 0)`}>
            <rect width={bay*.3} height={floor*.52} fill="#fff" />
            <rect width={bay*.26} height={floor*.47} fill={sunny ? '#70b9bd' : '#4c8593'} />
            <path d={`M0 0h${bay*.26}v4H4v${floor*.47-4}H0Z`} fill="#263747" opacity=".27" />
          </g>)}
      </g>) : <>
      <path d={lines} stroke="#2d5a6b" strokeOpacity=".38" strokeWidth="3" />
      <path d={lines} transform="translate(3 0)" stroke="#e7ffff" strokeOpacity=".42" strokeWidth="2" />
      {Array.from({length:floors-1}, (_,i) =>
        <rect key={i} y={floor*(i+1)} width={width} height="5" fill="#deeeef" />)}
    </>}
    <rect width={width} height={trim[id] ? 9 : 4} fill={trim[id] ?? (sunny ? '#fff' : '#dcdfe6')} />
    {id === 'kantin' && width > 300 && Array.from({length:12}, (_,i) =>
      <g key={i} transform={`translate(${width/2 + (i-6)*21} 9) scale(1 .75)`}>
        <path d="M0 0H21L43 24H22Z" fill={i%2 ? '#fffaf5' : '#ff7876'} />
        <path d="M22 24H43V31H22Z" fill={i%2 ? '#eee4dc' : '#cc5353'} />
      </g>)}
    <rect y={height-5} width={width} height="5" fill="#283748" opacity=".22" />
  </>
}

function Block({ shape, id, index = 0 }: { shape: Shape; id?: string; index?: number }) {
  const { points, walls, height } = shape
  return (
    <g data-wall={id}>
      <polygon data-footprint={id} points={points} transform={`translate(${side * height} ${height})`} fill="#858795" />
      {walls.map(wall => <g key={wall.transform} transform={wall.transform}>
        {id ? <Facade id={id} width={wall.width} sunny={wall.sunny} height={height} /> :
          <rect width={wall.width} height={height} fill={wall.sunny ? '#e2e4e8' : '#c9cdd3'} />}
      </g>)}
      <polygon data-model-location={id} points={points}
        fill={id ? (id === 'masjid' ? '#d6e7df' : 'url(#terrace)') : '#e9eaec'} />
      {id && <RoofDetail id={id} index={index} points={points} />}
    </g>
  )
}

function Grounds() {
  return (
    <g pointerEvents="none">
      {sites.filter(s => !s.walls.length).map(s =>
        <polygon key={s.points} data-model-location={s.id} points={s.points}
          fill={s.id === 'taman' ? '#bad985' : s.id === 'parkiran' ? '#9ba5af' : '#f1a354'}
          stroke="#fafaf9" strokeWidth="5" />
      )}
      <g stroke="white" fill="none" strokeWidth="4">
        {['translate(3102 135) rotate(5)', 'translate(3050 281) rotate(4)', 'translate(2880 500) rotate(3)'].map((t, i) =>
          <g key={t} transform={t} opacity=".85">
            <path d={i === 2 ? 'M0 0h416' : 'M0 0h512'} />
            {Array.from({ length: i === 2 ? 14 : 17 }, (_, k) => <path key={k} d={`M${32*k} 0v51`} />)}
          </g>)}
        <path d="M3160 241l369 28" strokeDasharray="18 16" />
        <path d="M3350 885l230 6" strokeLinecap="round" strokeWidth="19" />
        <circle cx="3462" cy="889" r="23" fill="#7ea594" strokeWidth="9" />
        {/* Courts follow the two distinct perspectives of the aerial image. */}
        {['matrix(.91 .025 .01 .61 4240 909)', 'matrix(.95 .03 .09 .94 5264 1144)',
          'matrix(.95 .03 .09 .94 5280 1340)'].map(transform =>
          <g key={transform} transform={transform}>
            <rect width="400" height="160" fill="#ffae56" />
            <path d="M0 55H58V105H0Z M400 55H342V105H400Z" stroke="none" fill="#419fa7" />
            <path d="M0 0H400V160H0Z M200 0V160 M0 55H58V105H0 M400 55H342V105H400 M0 9A71 71 0 0 1 0 151 M400 9A71 71 0 0 0 400 151" />
            <circle cx="200" cy="80" r="25" />
            <circle cx="58" cy="80" r="18" />
            <circle cx="342" cy="80" r="18" />
          </g>,
        )}
      </g>
    </g>
  )
}

// Static geometry is independent of hover state, pointer motion and zoom.
export const CampusModel = memo(function CampusModel() {
  return (
    <g className="campus-model" aria-hidden="true">
      <Materials />
      <Landscape />
      <g transform={`scale(${previewScale})`} pointerEvents="none">
        {neighbors.map(shape => <Block key={shape.points} shape={shape} />)}
      </g>
      <Grounds />
      <g pointerEvents="none" fill="#263448" opacity=".28" filter="url(#building-shadow)">
        {sites.filter(s => s.height > 0).map(s =>
          <polygon key={s.points} points={s.points} transform={`translate(${s.height*.52} ${s.height*1.15})`} />)}
      </g>
      <Trees />
      {sites.filter(s => s.walls.length > 0).map(shape =>
        <Block key={shape.points} id={shape.id} index={shape.index} shape={shape} />)}
    </g>
  )
})
