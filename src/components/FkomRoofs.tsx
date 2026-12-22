import type { FkomLevel } from './FkomFloors'
import { pitchedRoofs, pramukaTransform } from '../data/pramukaPlan'

// Two ridge endpoints and a pair of triangular hips. A shorter fall on
// the sunlit side gives the ridge height without moving the eaves.
function HipRoof({ roof }: { roof: typeof pitchedRoofs[number] }) {
  const { x, y, width: w, height: h, id } = roof
  const vertical = h > w
  const hip = Math.min(w, h) * .42
  const a = vertical ? `${w*.43},${hip}` : `${hip},${h*.42}`
  const b = vertical ? `${w*.43},${h-hip}` : `${w-hip},${h*.42}`
  const nw = '0,0', ne = w + ',0', se = w + ',' + h, sw = '0,' + h
  const top = vertical ? a : b
  const bottom = vertical ? b : a
  return (
    <g transform={`translate(${x} ${y})`} data-pitch={id}>
      <rect width={w} height={h} fill="#605e68" />
      <polygon points={`${nw} ${ne} ${top} ${a}`} fill="#696773" />
      <polygon points={`${ne} ${se} ${b} ${top}`} fill="#484454" />
      <polygon points={`${sw} ${se} ${b} ${bottom}`} fill="#595869" />
      <polygon points={`${nw} ${sw} ${bottom} ${a}`} fill="#74727e" />
      <rect width={w} height={h} fill={vertical ? 'url(#tiles-y)' : 'url(#tiles-x)'} />
      <path d={`M0 0L${a} ${b} ${se} M${ne}L${top} M${sw}L${bottom}`}
        fill="none" stroke="#d7d6df" strokeWidth="2.4" opacity=".46" />
      <rect x="1.5" y="1.5" width={w-3} height={h-3} stroke="#32303c" strokeOpacity=".34" strokeWidth="3" fill="none" />
    </g>
  )
}

export function FkomRoofs({level}: {level: FkomLevel}) {
  return <g transform={pramukaTransform}>
    <defs>
      <pattern id="tiles-x" width="5" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 0V8M0 8H5" stroke="#262435" strokeWidth="1.7" opacity=".19" />
        <path d="M2 0V8" stroke="#d7d6df" opacity=".2" />
      </pattern>
      <pattern id="tiles-y" href="#tiles-x" patternTransform="rotate(90)" />
    </defs>
    <g data-covered={level === 'roof'}>
      <g className="low-roofs" data-open={level === 'G'}>
        {pitchedRoofs.filter(r => r.singleStorey).map(roof => <HipRoof key={roof.id} roof={roof} />)}
      </g>
      <g className="pitched-roofs" data-open={level === '1' || level === 'G'}>
        {pitchedRoofs.filter(r => !r.singleStorey && r.id !== 'left').map(roof => <HipRoof key={roof.id} roof={roof} />)}
      </g>
      <g className="pitched-roofs" data-open={level !== 'roof'}>
        {pitchedRoofs.filter(r => r.id === 'left').map(roof => <HipRoof key={roof.id} roof={roof} />)}
      </g>
    </g>
  </g>
}
