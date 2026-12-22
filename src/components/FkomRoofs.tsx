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
  const dark = ['rear','leftInner'].includes(id)
  const slate = id === 'labs' || id === 'assistant'
  return (
    <g transform={`translate(${x} ${y})`} data-pitch={id}>
      <rect width={w} height={h} fill="#643c35" />
      <polygon points={`${nw} ${ne} ${top} ${a}`} fill={slate ? '#72696a' : dark ? '#ac6351' : '#e19868'} />
      <polygon points={`${ne} ${se} ${b} ${top}`} fill={slate ? '#484454' : dark ? '#703a35' : '#a25638'} />
      <polygon points={`${sw} ${se} ${b} ${bottom}`} fill={slate ? '#595869' : dark ? '#8e493d' : '#c8754a'} />
      <polygon points={`${nw} ${sw} ${bottom} ${a}`} fill={slate ? '#817979' : dark ? '#bd7259' : '#e5a06b'} />
      <rect width={w} height={h} fill={vertical ? 'url(#tiles-y)' : 'url(#tiles-x)'} />
      <path d={`M0 0L${a} ${b} ${se} M${ne}L${top} M${sw}L${bottom}`}
        fill="none" stroke="#ffe1be" strokeWidth="2.4" opacity=".46" />
      <rect x="1.5" y="1.5" width={w-3} height={h-3} stroke="#482521" strokeOpacity=".34" strokeWidth="3" fill="none" />
    </g>
  )
}

export function FkomRoofs({level}: {level: FkomLevel}) {
  return <g transform={pramukaTransform}>
    <defs>
      <pattern id="tiles-x" width="5" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 0V8M0 8H5" stroke="#411c19" strokeWidth="1.7" opacity=".19" />
        <path d="M2 0V8" stroke="#ffc89e" opacity=".2" />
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
