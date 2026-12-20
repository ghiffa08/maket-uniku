// Small service structures give the flat terraces a sense of scale.
// Locations are in native photo coordinates, like the enclosing polygons.
const equipment: Record<string, number[][]> = {
  rektorat: [[3170,1000,126,82,55], [3312,1000,58,72,31], [3590,1240,64,82,38]],
  pascasarjana: [[2660,886,75,100,46], [2628,1006,74,44,28]],
  perpustakaan: [[2170,1852,105,73,44]],
  yayasan: [[2610,2570,81,65,29]],
  'student-center': [[4264,1091,114,62,37], [4392,1091,54,62,30]],
  kehutanan: [[4164,141,52,64,31]],
  feb: [[5100,657,98,50,26], [5803,1186,85,76,37]],
  fkip: [[5555,1804,148,80,52], [5720,1806,64,72,28], [5170,2171,81,96,42]],
  hukum: [[5004,1132,84,78,41]],
}

const trims: Record<string, string> = {
  kantin: '#ee6c68', 'student-center': '#ff995a', digicorner: '#ffc454',
  masjid: '#91d1bc', 'pos-satpam': '#fa7865', atm: '#4caad4',
}

function Vent({box}: { box: number[] }) {
  const [x,y,w,h,height] = box
  const dx = -height * .15, dy = -height * .46
  return <g transform={`translate(${x} ${y})`}>
    <rect x={height * .16} y={height * .18} width={w} height={h} fill="#42404b" opacity=".19" />
    <path fill="#8a909b" d={`M0 ${h}h${w}l${dx} ${dy}h${-w}Z`} />
    <path fill="#cdd1da" d={`M${w} 0v${h}l${dx} ${dy}v${-h}Z`} />
    <rect x={dx} y={dy} width={w} height={h} fill="#fbfbfd" />
    <path d={`M${w*.25} ${h}h${w*.46}l${dx*.72} ${dy*.72}h${-w*.46}Z`} fill="#606778" />
  </g>
}

export function RoofDetail({id, index, points}: {id: string; index: number; points: string}) {
  const clip = 'roof-' + id + '-' + index
  return (
    <g pointerEvents="none">
      <clipPath id={clip}><polygon points={points} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <polygon points={points} stroke="#6a6371" opacity=".25" strokeWidth="37" fill="none" />
        <polygon points={points} stroke={trims[id] ?? '#fafaff'} strokeWidth="24" fill="none" />
        {equipment[id]?.map(box => <Vent key={box[0]} box={box} />)}
        {id === 'masjid' && <g transform="translate(4356 1951)">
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
