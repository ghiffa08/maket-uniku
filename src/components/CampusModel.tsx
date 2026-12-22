import { memo } from 'react'
import { courtBox, modelOutlines, pramukaTransform, singleStoreyOutlines } from '../data/pramukaPlan'
import { onMappedFloor, sitesByCampus } from '../data/buildings'
import { PramukaLandscape, pramukaNeighbors } from './PramukaLandscape'
import { planTransform, sceneAngle, type Campus } from '../data/geo'
import { contextRoofs } from '../data/sitePlan'
import { Landscape, Materials, Trees } from './ModelLandscape'
import type { FkomLevel } from './FkomFloors'
import { FkomRoofs } from './FkomRoofs'
import { RoofDetail } from './ModelRoofs'
import { CampusOneLife, PramukaLife } from './ModelLife'

const masonry = new Set(['hukum', 'pascasarjana', 'fkip', 'yayasan', 'masjid', 'kehutanan'])
const trim: Record<string,string> = {
  'student-center': '#ed8448', kantin: '#d65156', 'kantin-fkom': '#d65156', 'bem-fkom': '#d65156', 'ukm-timbal': '#d65156', digicorner: '#ebb24a',
  'pos-satpam': '#e56252', atm: '#4089be',
}

// Roof outlines match the model hit areas. Only the facade extends below them.
// Depth is illustrative and limited by the clearance to the surrounding streets.
const depths: Record<string, number> = {
  fkom: 81, 'parkir-fkom': 0, 'lapangan-fkom': 0,
  parkiran: 0, taman: 0, lapangan: 0, 'lapangan-ukm': 0,
  atm: 18, 'pos-satpam': 20, digicorner: 26, ukm: 29, kantin: 37,
  kehutanan: 38, yayasan: 45, masjid: 46, perpustakaan: 48,
  'student-center': 48, pascasarjana: 39, rektorat: 59, feb: 43, hukum: 50, fkip: 58,
}
const side = .26

function extrude(campus: Campus, dx: number, dy: number) {
  const rad = sceneAngle(campus) * Math.PI / 180
  const cos = Math.cos(rad), sin = Math.sin(rad)
  return { x: dx * cos + dy * sin, y: -dx * sin + dy * cos, cos, sin }
}

function volume(points: string, height: number, campus: Campus = 1) {
  const { x: sx, y: sy, cos, sin } = extrude(campus, side, 1)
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
    if (!height || (vy * sx - vx * sy) * area <= 0) return []
    const width = Math.hypot(vx, vy)
    return [{
      transform: `matrix(${vx/width} ${vy/width} ${sx} ${sy} ${a.x} ${a.y})`,
      sunny: Math.abs(vx * sin + vy * cos) < Math.abs(vx * cos - vy * sin),
      width, order: (a.x + b.x) * sx + (a.y + b.y) * sy,
    }]
  }).sort((a,b) => a.order - b.order)
  return { points, walls, height, dx: sx * height, dy: sy * height, order: Math.max(...vertices.map(p => p.x * sx + p.y * sy)) }
}

const volumes = (campus: Campus, floor: 1 | 'G' = 1) => sitesByCampus[campus]
  .filter(b => b.id === 'aslab' || onMappedFloor(b, floor))
  .flatMap(b => modelOutlines(b).map((points, index) => {
    const singleStorey = b.singleStorey || singleStoreyOutlines.has(points)
    const height = singleStorey ? 27 : depths[b.id] ?? (campus === 2 ? depths.fkom : 45)
    return { ...volume(points, height, campus), id: b.id, index, singleStorey }
  })).sort((a,b) => a.order - b.order)
const campusSites = { 1: volumes(1), 2: volumes(2) }
const groundSites = volumes(2, 'G')
const neighbors = {
  1: contextRoofs.map(points => volume(points, 5, 1)),
  2: pramukaNeighbors.map(points => volume(points, 12, 2)),
}
type Shape = ReturnType<typeof volume> & { singleStorey?: boolean }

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

type BlockProps = { shape: Shape; id?: string; index?: number }
function Walls({ shape, id }: BlockProps) {
  const { points, walls, height, dx, dy } = shape
  return (
    <g data-wall={id} data-single-storey={shape.singleStorey || undefined}>
      <polygon data-footprint={id} points={points} transform={`translate(${dx} ${dy})`} fill="#858795" />
      {walls.map(wall => <g key={wall.transform} transform={wall.transform}>
        {id ? <Facade id={id} width={wall.width} sunny={wall.sunny} height={height} /> :
          <rect width={wall.width} height={height} fill={wall.sunny ? '#e2e4e8' : '#c9cdd3'} />}
      </g>)}
    </g>
  )
}

function Roof({shape: {points}, id, index = 0}: BlockProps) {
  return (
    <g data-roof={id}>
      <polygon data-model-location={id} points={points}
        fill={id ? (id === 'masjid' ? '#d6e7df' : 'url(#terrace)') : '#e9eaec'} />
      {id && <RoofDetail id={id} index={index} points={points} />}
    </g>
  )
}

function Block(props: BlockProps) {
  return <><Walls {...props} /><Roof {...props} /></>
}

function Grounds({ campus, sites }: {campus: Campus; sites: typeof groundSites}) {
  return (
    <g pointerEvents="none">
      {sites.filter(s => !s.walls.length).map(s =>
        <polygon key={s.points} data-model-location={s.id} points={s.points}
          fill={s.id === 'taman' ? '#bad985' : s.id === 'parkiran' || s.id === 'parkir-fkom' ? '#9ba5af' : '#f1a354'}
          stroke="#fafaf9" strokeWidth="5" />
      )}
      {campus === 2 ? <g transform={pramukaTransform} fill="none" stroke="#fff" strokeWidth="3">
        <g transform={`translate(${courtBox.x} ${courtBox.y}) scale(${courtBox.width/400} ${courtBox.height/160})`}>
          <path d="M5 5H395V155H5Z M200 5V155 M5 34H65V126H5 M395 34H335V126H395" />
          <circle cx="200" cy="80" r="28" />
        </g>
      </g> : <g transform={planTransform} stroke="white" fill="none" strokeWidth="1.3">
        {['translate(496 66) rotate(-2)', 'translate(493 126) rotate(-2)', 'translate(452 235)'].map((t,i) =>
          <g key={t} transform={t} opacity=".85">
            <path d={i === 2 ? 'M0 0h130' : 'M0 0h156'} />
            {Array.from({length:i === 2 ? 11 : 13}, (_,k) => <path key={k} d={`M${13*k} 0v23`} />)}
          </g>)}
        <path d="M488 109l157 -5" strokeDasharray="6 6" />
        <path d="M594 387l71 6" strokeLinecap="round" strokeWidth="5" />
        <circle cx="632" cy="390" r="7" fill="#7ea594" strokeWidth="2" />
        {['matrix(.26 0 0 .32 855 384)', 'matrix(.25 0 0 .43 1139 474)',
          'matrix(.25 0 0 .43 1140 552)'].map(transform =>
          <g key={transform} transform={transform} strokeWidth="4">
            <rect width="400" height="160" fill="#ffae56" />
            <path d="M0 55H58V105H0Z M400 55H342V105H400Z" stroke="none" fill="#419fa7" />
            <path d="M0 0H400V160H0Z M200 0V160 M0 55H58V105H0 M400 55H342V105H400 M0 9A71 71 0 0 1 0 151 M400 9A71 71 0 0 0 400 151" />
            <circle cx="200" cy="80" r="25" />
            <circle cx="58" cy="80" r="18" />
            <circle cx="342" cy="80" r="18" />
          </g>,
        )}
      </g>}
    </g>
  )
}

// Static geometry is independent of hover state, pointer motion and zoom.
export const CampusModel = memo(function CampusModel({campus, level}: {campus: Campus; level?: FkomLevel}) {
  const sites = level === 'G' || level === 'B' ? groundSites : campusSites[campus]
  const blocks = sites.filter(s => s.walls.length > 0)
  const shadow = extrude(campus, .52, 1.15)
  return (
    <g className="campus-model" aria-hidden="true">
      <Materials />
      {campus === 1 ? <Landscape /> : <PramukaLandscape />}
      <g transform={planTransform} pointerEvents="none">
        {neighbors[campus].map(shape => <Block key={shape.points} shape={shape} />)}
      </g>
      <Grounds campus={campus} sites={sites} />
      <g pointerEvents="none" fill="#263448" opacity=".28" filter="url(#building-shadow)">
        {sites.filter(s => s.height > 0).map(s =>
          <polygon key={s.points} points={s.points} transform={`translate(${s.height*shadow.x} ${s.height*shadow.y})`} />)}
      </g>
      {campus === 1 ? <><CampusOneLife /><Trees /></> : <PramukaLife ground={sites === groundSites} />}
      {/* Adjacent FKOM rooms share a continuous roof plane. Draw all walls
          below it, so the facade of one room cannot cut into the next. */}
      {campus === 2 ? <>
        {blocks.map(shape => <Walls key={shape.points} shape={shape} id={shape.id} />)}
        <g className="floor-plan" pointerEvents="none">
          {blocks.map(shape => <polygon key={shape.points} data-model-location={shape.id}
            points={shape.points} stroke="#fffcf8" strokeWidth="8" strokeLinejoin="miter"
            fill={shape.id === 'fkom' || (shape.id === 'aslab' && level === 'G') ? '#ddd9d4' : shape.id === 'aslab' ? '#8ec6c1'
              : shape.id.startsWith('kantor-') ? '#9dd5c8'
              : shape.id.startsWith('sekre-') ? '#c9bde8'
              : shape.id.startsWith('kelas-') ? '#a9cce5'
              : shape.id.startsWith('lab-') ? '#f0b18d' : '#f5d69d'} />)}
        </g>
        <FkomRoofs level={level ?? 'roof'} />
      </> : blocks.map(shape =>
        <Block key={shape.points} id={shape.id} index={shape.index} shape={shape} />)}
    </g>
  )
})
