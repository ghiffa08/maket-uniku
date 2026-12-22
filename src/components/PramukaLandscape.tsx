import { courtBox, localAxes, pramukaAngle } from '../data/pramukaPlan'
import { planTransform, sceneAngle } from '../data/geo'

// Jalan Pramuka and the buildings framing the campus, in the second survey.
const road = 'M-720 -276L44 -7 481 134 1059 336 1298 424 1640 560 2240 832'
export const pramukaNeighbors = [
  '164,104 243,130 178,298 105,276',
  '9,100 99,130 55,254 -39,224',
  '295,155 408,192 372,306 255,266',
  '347,-75 508,-23 471,84 313,44',
  '620,-111 733,-72 663,88 563,51',
  '1018,122 1353,224 1393,103 1464,132 1405,333 977,225',
  '1449,28 1583,77 1545,178 1416,130',
  '1409,557 1464,582 1393,764 1339,749',
  '1320,840 1436,877 1394,980 1518,1035 1495,1111 1267,1007',
  '37,539 159,577 99,760 -29,724',
  '75,850 164,882 100,1056 10,1017',
  '228,962 345,997 275,1227 145,1182',
  '409,1007 531,1047 443,1287 327,1241',
  '596,1186 664,1210 620,1365 540,1345',
  '918,1140 1018,1172 950,1343 866,1310',
]
const trees = [[411,259],[385,320],[310,495],[264,602],[218,726],[212,801],
  [1257,698],[1217,812],[1182,900],[1147,990],[1366,511],[1398,520],
  [258,385],[217,417],[863,90],[948,154],[1365,796],[536,1155],[1090,1170]]
const upright = -sceneAngle(2)

export function PramukaLandscape() {
  return (
    <g transform={planTransform} pointerEvents="none">
      <g transform={localAxes}>
        <path fill="url(#lawn)" d="M-64 -20H838V697H-70Z" />
        <rect x="78" y="-16" width="610" height="178" fill="#d8dce0" />
        <rect x="365" y="-80" width="76" height="190" fill="#a7b2bc" />
        <g fill="none" stroke="#fff" strokeWidth="3">
          <path d="M138 4h180m156 0h180" />
          {Array.from({length:7}, (_, i) => <path key={i} d="M138 4v50M474 4v50" transform={`translate(${i*30} 0)`} />)}
        </g>
      </g>
      <g fill="none" strokeLinejoin="round">
        <path d="M462 123L199 858 8 1420 M1338 443L1104 1160 1010 1422 M-400 664L199 858 M1170 965L2390 1480"
          stroke="#fff" strokeWidth="25" />
        <path d={road} stroke="#fff" strokeWidth="87" />
        <path d={road} stroke="#434e5c" strokeWidth="70" />
        <path d={road} stroke="#fff" strokeWidth="3" strokeDasharray="20 22" />
      </g>
      <g transform="translate(601 176) rotate(-160.75)">
        <rect x="-108" y="-5" width="216" height="10" fill="#434e5c" />
        <text textAnchor="middle" fontSize="23" fontWeight="600" fill="white"
          stroke="#434e5c" strokeWidth="7" paintOrder="stroke" y="8">Jalan Pramuka</text>
      </g>
      {trees.map(([x,y], i) => <use key={i} href={i%4 ? '#broadleaf' : '#pine'}
        transform={`translate(${x} ${y}) rotate(${upright}) scale(${1.45 + (i%3)*.25})`} />)}
      <g transform={localAxes}>
        {[344,462].map(x => <use key={x} href="#broadleaf" transform={`translate(${x} 9) rotate(${upright - pramukaAngle}) scale(1.05)`} />)}
        {[38, 97, 156].map(offset => <use key={offset} href="#broadleaf"
          transform={`translate(${courtBox.x + offset} ${courtBox.y + courtBox.height + 40}) rotate(${upright - pramukaAngle}) scale(1.1)`} />)}
        <use href="#car" color="#4f9ed8" transform="translate(303 29) rotate(90) scale(2.3)" />
        <use href="#car" color="#f6f8fa" transform="translate(183 29) rotate(90) scale(2.3)" />
      </g>
    </g>
  )
}
