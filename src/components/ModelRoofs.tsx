import { pramukaAngle } from '../data/pramukaPlan'

// Small service structures give the flat terraces a sense of scale.
// Locations are in the local map grid, like the enclosing polygons.
const equipment: Record<string, number[][]> = {
  fkom: [[5040,2110,88,98,41], [3510,2570,125,69,55]],
  rektorat: [[3384,1297,106,73,52], [3505,1297,54,66,30], [3782,1606,63,80,34]],
  pascasarjana: [[2959,1177,70,103,43], [2959,1290,70,42,28]],
  perpustakaan: [[2754,2211,96,65,39]],
  yayasan: [[3174,2852,66,52,27]],
  'student-center': [[4274,1404,106,58,36], [4392,1404,54,58,31]],
  kehutanan: [[4181,220,54,61,27]],
  feb: [[4915,888,102,47,28], [5474,1480,86,78,39]],
  fkip: [[5294,2144,118,66,48], [5426,2145,62,64,24], [4900,2423,76,82,41]],
  hukum: [[4880,1462,77,74,35]],
}

const trims: Record<string, string> = {
  aslab: '#309d9a', fkom: '#f9b959', kantin: '#ee6c68', 'kantin-fkom': '#ee6c68', 'bem-fkom': '#ee6c68', 'ukm-timbal': '#ee6c68', 'student-center': '#ff995a', digicorner: '#ffc454',
  masjid: '#91d1bc', 'pos-satpam': '#fa7865', atm: '#4caad4',
}

function Vent({box, angle}: { box: number[]; angle: number }) {
  const [x,y,w,h,height] = box
  const dx = -height * .15, dy = -height * .46
  return <g transform={`translate(${x} ${y}) rotate(${angle} ${w/2} ${h/2})`}>
    <rect x={height * .16} y={height * .18} width={w} height={h} fill="#42404b" opacity=".19" />
    <path fill="#8a909b" d={`M0 ${h}h${w}l${dx} ${dy}h${-w}Z`} />
    <path fill="#cdd1da" d={`M${w} 0v${h}l${dx} ${dy}v${-h}Z`} />
    <rect x={dx} y={dy} width={w} height={h} fill="#fbfbfd" />
    <path d={`M${w*.25} ${h}h${w*.46}l${dx*.72} ${dy*.72}h${-w*.46}Z`} fill="#606778" />
  </g>
}

export function RoofDetail({id, index, points}: {id: string; index: number; points: string}) {
  const lab = id.startsWith('lab-')
  const clip = 'roof-' + id + '-' + index
  return (
    <g pointerEvents="none">
      <clipPath id={clip}><polygon points={points} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <polygon points={points} stroke="#6a6371" opacity=".25" strokeWidth={lab ? 14 : 37} fill="none" />
        <polygon points={points} stroke={lab ? trims.fkom : trims[id] ?? '#fafaff'} strokeWidth={lab ? 9 : 24} fill="none" />
        {equipment[id]?.map(box => <Vent key={box.join(',')} box={box} angle={id === 'fkom' ? pramukaAngle : 0} />)}
        {id === 'masjid' && <g transform="translate(4366 2305) scale(.82)">
          <ellipse rx="150" ry="84" cx="-30" cy="14" fill="#374f59" opacity=".19" />
          <ellipse rx="132" ry="79" fill="#f5fcfa" />
          <path d="M-122 0L-92 -61 -48 -96 0 -130 48 -96 92 -61 122 0 85 48 0 69 -85 48Z" fill="#53afa4" />
          <path d="M0 -130L-85 48 -122 0 -92 -61Z" fill="#35868a" />
          <path d="M0 -130L85 48 122 0 92 -61Z" fill="#94dcca" />
          <path d="M0 -130L85 48 0 69Z" fill="#72cbbb" />
          <path d="M0 -122V-165" stroke="#dba846" strokeWidth="7" />
          <circle cy="-160" r="9" fill="#ffd27b" />
        </g>}
      </g>
    </g>
  )
}
