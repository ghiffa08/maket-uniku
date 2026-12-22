import { planTransform } from '../data/geo'
import { entrance, mainRoad, paths, roads } from '../data/sitePlan'

// Landscape details use the same reference scale as the road network.
const avenues = [
  [430,161,475,47,6],[484,198,642,202,7],[693,32,701,154,6],
  [392,303,692,306,13],[770,77,771,286,9],[890,121,997,112,7],
  [1060,45,1054,173,6],[1347,52,1354,205,7],[665,323,743,309,5],
  [510,383,508,629,11],[758,384,763,627,11],[806,366,813,617,9],
  [991,481,988,613,6],[1039,388,1040,475,5],[1111,448,1254,448,7],
  [1369,285,1380,625,14],[1364,711,1369,914,10],
  [368,404,358,613,9],[290,704,249,861,8],[270,974,437,971,7],
  [509,709,749,712,10],[519,851,778,850,11],[813,855,972,858,7],
  [820,704,970,707,8],[708,919,928,921,8],[1043,958,1299,958,10],
  [445,971,438,1096,6],[650,936,649,1107,7],[589,1168,590,1257,5],
  [650,1169,650,1258,5],[1450,140,1534,306,7],
]

const groves = [
  [713,274,25,17,12],[902,191,35,27,12],[943,242,38,18,9],
  [1117,171,38,26,8],[1227,74,38,15,7],[714,430,18,29,6],
  [572,755,31,22,11],[681,810,33,38,9],[972,825,6,14,6],
  [123,864,43,29,9],[166,591,20,30,8],[332,1059,26,17,10],
  [1445,587,21,27,10],[742,966,43,10,7],[1190,1000,30,20,10],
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
    <g id="bus">
      <rect x="-13" y="-3.6" width="25" height="9.4" rx="2.2" fill="#202734" opacity=".32" />
      <rect x="-12" y="-4.6" width="24" height="9.2" rx="2" fill="currentColor" />
      <rect x="-10" y="-4.1" width="20.5" height="8.2" rx="1.3" fill="#2c4351" />
      <rect x="-9.2" y="-3.9" width="17" height="7.6" rx="1" fill="currentColor" />
      <rect x="-3" y="-2.5" width="5.5" height="4.8" rx=".8" fill="#ffffff" opacity=".55" />
      <path d="M-12 -4.6H12V-2.4H-12Z" fill="#ffffff" opacity=".38" />
    </g>
    <g id="motorbike">
      <ellipse cx="-.4" cy=".7" rx="4.6" ry="2" fill="#202734" opacity=".3" />
      <rect x="-4.2" y="-1.5" width="8.4" height="3" rx="1.3" fill="#2b3746" />
      <path d="M-2.2 -1.8H2.8L3.8 0L2.8 1.8H-2.2Z" fill="currentColor" />
      <path d="M1.6 -2.7V2.7" stroke="#475569" strokeWidth=".9" strokeLinecap="round" />
      <circle cx="-.4" cy="0" r="1.45" fill="#f8fafc" stroke="#1e293b" strokeWidth=".5" />
    </g>
    <g id="npc">
      <ellipse cx="-1.6" cy=".7" rx="3.2" ry="1.3" fill="#202734" opacity=".3" />
      <path d="M-1.3 -4.2H1.3L1.1 0H.2L0 -3 -.2 0H-1.1Z" fill="#293849" />
      <path d="M-2.4 -8.8Q-2.2 -9.8 0 -9.8Q2.2 -9.8 2.4 -8.8L2 -3.9H-2Z" fill="currentColor" />
      <path d="M0 -9.8Q2.2 -9.8 2.4 -8.8L2 -3.9H.2Z" fill="#ffffff" opacity=".18" />
      <circle cy="-11.5" r="1.85" fill="#f3c7a1" />
      <path d="M-1.85 -11.7A1.9 1.9 0 0 1 1.85 -11.7Q1.5 -13.6 0 -13.6Q-1.5 -13.6 -1.85 -11.7Z" fill="#272b36" />
    </g>
  </defs>
}

const lawns = [
  'M384 322L476 16 733 19 764 311 480 340Z',
  'M761 14L1057 22 1040 205 1007 317 781 315Z',
  'M1074 32L1297 43 1347 253 1061 249Z',
  'M379 364L471 368 469 704 293 702Z',
  'M491 367L760 343 774 655 494 651Z',
  'M785 341L1004 338 995 647 802 652Z',
  'M1031 343L1341 339 1344 646 1029 648Z',
  'M1031 680L1343 678 1343 920 1020 922Z',
  'M497 681L775 681 785 866 498 865Z',
  'M800 683L999 677 993 872 813 871Z',
  'M292 733L472 733 466 971 243 974Z',
  'M476 900L603 899 604 1115 435 1111Z',
  'M638 902L954 906 941 931 658 930 655 1104 634 1104Z',
  'M1021 947L1340 946 1340 968 1010 972Z',
].join(' ')

const cars = [
  [504,78,88,'#ea6a5a'],[517,78,88,'#4499d5'],[569,76,88,'#f7f8fb'],
  [606,73,88,'#234860'],[459,247,90,'#f8c351'],[498,247,90,'#51a1bf'],
  [676,664,1,'#ea5452'],[872,667,1,'#3899db'],[617,1021,-89,'#ef6550'],
  [1159,936,1,'#88c24c'],[1014,546,89,'#fff'],[1346,221,73,'#fac45e'],
] as const

export function Landscape() {
  return (
    <g transform={planTransform} pointerEvents="none">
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
    <g transform={planTransform} pointerEvents="none">
      {cars.map(([x,y,angle,color]) =>
        <use key={x} href="#car" color={color} transform={`translate(${x} ${y}) rotate(${angle})`} />)}
      <g transform="translate(617 1204)">
        <path d="M-23 0v-33M23 0v-33" stroke="#636d7c" strokeWidth="2.2" />
        <path d="M-27 -25h54v-16h-54Z" fill="#209ed1" />
        <text transform="translate(0 -29)" fill="white" fontSize="11" fontWeight="800" textAnchor="middle">UNIKU</text>
      </g>
      {trees.map(([x,y,r],i) => <use key={i} href={i % 4 === 1 ? '#pine' : '#broadleaf'}
        transform={`translate(${x} ${y}) scale(${r*.79})`} />)}
    </g>
  )
}
