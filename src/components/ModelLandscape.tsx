import { entrance, mainRoad, paths, previewScale, roads } from '../data/sitePlan'

// Landscape details use the same reference scale as the road network.
const avenues = [
  [601,152,648,165,4], [668,161,819,162,10], [874,211,875,343,9],
  [637,193,599,353,10], [610,371,584,472,6], [678,390,660,473,5],
  [750,402,737,461,4], [639,480,706,483,5], [751,486,805,486,4],
  [851,485,919,488,5], [985,493,1032,497,4], [1031,269,1026,332,4],
  [868,399,932,399,5], [1008,399,1048,400,4], [1093,401,1095,499,7],
  [1090,68,1096,124,4], [1094,207,1095,336,7], [1180,233,1243,236,5],
  [1301,179,1328,340,9], [1328,386,1328,509,7],
  [741,535,894,535,12], [916,540,1030,545,9], [1105,578,1263,581,10],
  [721,557,706,683,8], [681,574,672,648,5], [700,718,687,805,6],
  [533,563,510,635,5], [547,694,616,696,5], [418,578,515,584,5],
  [572,200,505,313,9], [458,398,422,467,5], [781,34,791,94,5],
  [942,52,1045,58,7], [952,104,1034,120,5], [842,25,814,119,7],
  [1380,188,1413,335,8], [1359,391,1364,532,8],
]

// Small, reproducible groups of canopy trees outside the pedestrian routes.
const groves = [
  [650,54,25,43,10],[827,79,26,46,13],[828,145,28,18,6],
  [752,102,31,7,5],[977,31,27,15,6],[1000,123,40,22,10],
  [1009,193,15,12,3],[900,310,11,24,4],[1042,212,14,16,4],
  [640,455,13,21,5],[769,416,16,7,3],[1009,478,11,5,3],
  [601,532,23,8,4],[644,698,17,7,5],[788,604,29,28,6],
  [1181,590,34,12,5],[1368,475,14,27,6],[1435,480,39,14,7],
  [1520,352,17,12,3],[526,601,12,20,4],[1102,739,9,19,5],
]

const trees = [
  ...avenues.flatMap(([x,y,x2,y2,count]) => {
    const n = Math.max(2, Math.round(count * .55))
    return Array.from({length:n}, (_,i) =>
      [x + (x2 - x) * i / (n - 1), y + (y2 - y) * i / (n - 1), .78 + (i*7 % 4)/12])
  }),
  ...groves.flatMap(([x,y,w,h,count]) => Array.from({length:Math.ceil(count / 3)}, (_,i) =>
    [x + Math.cos(i * 2.4) * w, y + Math.sin(i * 2.4) * h, .9 + (i*7 % 5)/14])),
].sort((a,b) => a[1] - b[1])

export function Materials() {
  return <defs>
    <linearGradient id="terrace" x2=".9" y2=".4">
      <stop stopColor="#b6b2b6" /><stop offset="1" stopColor="#dfd8d1" />
    </linearGradient>
    <linearGradient id="lawn" x2=".7" y2=".9">
      <stop stopColor="#ddecaf" /><stop offset="1" stopColor="#bfdc83" />
    </linearGradient>
    <filter id="building-shadow" x="-15%" y="-15%" width="130%" height="130%">
      <feGaussianBlur stdDeviation="12" />
    </filter>
    <radialGradient id="tree-shadow">
      <stop stopColor="#2d3735" stopOpacity=".38" /><stop offset="1" stopColor="#323b37" stopOpacity="0" />
    </radialGradient>
    <g id="trunk">
      <ellipse cx="-8" cy="2" rx="16" ry="5" fill="url(#tree-shadow)" transform="rotate(-14)" />
      <path d="M0 0V-15" stroke="#79614f" strokeWidth="1.8" />
    </g>
    <g id="pine">
      <use href="#trunk" />
      <path d="M0 -39L-10 -9 0 -5 10 -9Z" fill="#346252" />
      <path d="M0 -39V-5L10 -9Z" fill="#598467" />
      <path d="M0 -39L6 -10 10 -9Z" fill="#719973" />
    </g>
    <g id="broadleaf">
      <use href="#trunk" />
      <path d="M-10 -17L-7 -27 -2 -31 6 -29 10 -22 9 -14 4 -9 -5 -10Z" fill="#7ca550" />
      <path d="M-10 -17L-7 -27 -2 -31 -4 -20 -5 -10Z" fill="#60954e" />
      <path d="M-10 -17L-4 -20 4 -9 -5 -10Z" fill="#538550" />
      <path d="M-2 -31L6 -29 10 -22 1 -21Z" fill="#b1ce67" />
      <path d="M10 -22L9 -14 4 -9 1 -21Z" fill="#92bb53" />
      <path d="M-2 -31L1 -21 -4 -20Z" fill="#98bf56" />
    </g>
    <g id="car">
      <rect x="-9" y="-3" width="17" height="8" rx="2" fill="#202734" opacity=".32" />
      <rect x="-8" y="-4" width="16" height="8" rx="1.6" fill="currentColor" />
      <rect x="-5" y="-3.5" width="10" height="7" rx="1.2" fill="#314853" />
      <rect x="-4" y="-3.5" width="6" height="6" fill="currentColor" />
      <path d="M-8 -4H8V-2H-8Z" fill="#ffffff" opacity=".47" />
    </g>
  </defs>
}

const lawns = [
  'M589 154L644 0H1056L1062 150 870 174 654 167Z',
  'M1081 56L1260 50 1293 124 1085 119Z',
  'M655 186L845 190 840 302 636 318Z',
  'M866 192L1062 170 1064 354 1040 354 1041 222 916 218 898 351 858 351Z',
  'M592 178L644 186 586 475 414 478Z',
  'M642 376L833 377 807 489 607 485Z',
  'M856 377L1063 377 1046 503 835 489Z',
  'M1087 185L1301 180 1330 350 1089 343Z',
  'M1088 378L1335 378 1337 531 1070 525Z',
  'M409 501L682 518 666 651 512 648 531 570 369 560Z',
  'M715 514L1041 529 1050 547 714 537Z',
  'M711 544L727 544 715 666 696 666Z',
  'M1066 551L1336 559 1336 575 1092 574Z',
].join(' ')

const cars = [
  [685,38,95,'#ea6a5a'],[699,39,95,'#4499d5'],[736,42,95,'#f7f8fb'],
  [755,45,95,'#234860'],[646,117,93,'#f8c351'],[673,118,93,'#51a1bf'],
  [766,362,1,'#ea5452'],[912,368,1,'#3899db'],[690,619,-84,'#ef6550'],
  [1160,548,1,'#88c24c'],[1074,301,89,'#fff'],[1301,104,67,'#fac45e'],
] as const

export function Landscape() {
  return (
    <g transform={`scale(${previewScale})`} pointerEvents="none">
      <path fill="url(#lawn)" d={lawns} />
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={paths} stroke="#fff" strokeWidth="5" />
        <path data-campus-roads="" d={roads} stroke="#fff" strokeWidth="13" />
        <path d={roads} stroke="#47505d" strokeWidth="10.5" />
        <path d={entrance} stroke="#414854" strokeWidth="16" />
        <path id="main-road" d={mainRoad} stroke="#414854" strokeWidth="23" />
        <path d={roads} stroke="#f9fafc" strokeDasharray="6 8" strokeWidth="1.1" />
        <path d={entrance} stroke="#fff" strokeDasharray="8 8" strokeWidth="1.5" />
        <path d={mainRoad} stroke="white" strokeDasharray="11 11" strokeWidth="1.6" />
      </g>
      <text fill="white" stroke="#414854" strokeWidth="5" paintOrder="stroke" fontSize="12" dy="4" textAnchor="middle" fontWeight="600">
        <textPath href="#main-road" startOffset="51%">Jalan Cut Nyak Dhien</textPath>
      </text>
    </g>
  )
}

export function Trees() {
  return (
    <g transform={`scale(${previewScale})`} pointerEvents="none">
      {cars.map(([x,y,angle,color]) =>
        <use key={x} href="#car" color={color} transform={`translate(${x} ${y}) rotate(${angle})`} />)}
      <g transform="translate(674 780) rotate(5)">
        <path d="M-23 0v-33M23 0v-33" stroke="#636d7c" strokeWidth="2.2" />
        <path d="M-27 -25h54v-16h-54Z" fill="#209ed1" />
        <text transform="translate(0 -29)" fill="white" fontSize="11" fontWeight="800" textAnchor="middle">UNIKU</text>
      </g>
      {trees.map(([x,y,r],i) => <use key={i} href={i % 4 === 1 ? '#pine' : '#broadleaf'}
        transform={`translate(${x} ${y}) scale(${r*.79})`} />)}
    </g>
  )
}
