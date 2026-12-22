import { useLayoutEffect, useRef } from 'react'
import { localAxes, pramukaAngle } from '../data/pramukaPlan'
import { planTransform, sceneAngle } from '../data/geo'

const upright2 = -sceneAngle(2)
const localUpright2 = upright2 - pramukaAngle

function useReducedMotionSvg() {
  const ref = useRef<SVGGElement>(null)
  useLayoutEffect(() => {
    const svg = ref.current?.ownerSVGElement
    if (!svg || typeof matchMedia !== 'function') return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (media.matches) { svg.setCurrentTime(8); svg.pauseAnimations() }
      else svg.unpauseAnimations()
    }
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  return ref
}

type VehicleSpec = {
  href?: '#car' | '#bus' | '#motorbike'
  color: string
  dur: string
  begin: string
  path: string
  scale?: number
}

function MovingVehicle({ href = '#car', color, dur, begin, path, scale = 1 }: VehicleSpec) {
  return (
    <g color={color}>
      <animateMotion dur={dur} begin={begin} repeatCount="indefinite" rotate="auto" path={path} />
      <use href={href} transform={scale === 1 ? undefined : `scale(${scale})`} />
    </g>
  )
}

function WalkingNpc({ color, path, dur, begin = '0s', rotate = 0, scale = 0.65 }: {
  color: string
  path: string
  dur: string
  begin?: string
  rotate?: number
  scale?: number
}) {
  return (
    <g color={color}>
      <animateMotion dur={dur} begin={begin} repeatCount="indefinite"
        keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear" path={path} />
      <use href="#npc" transform={`${rotate ? `rotate(${rotate}) ` : ''}scale(${scale})`} />
    </g>
  )
}

// Campus 1 traffic, additional parked vehicles, walkers, and court players.
const campus1Traffic: VehicleSpec[] = [
  // Jalan Cut Nyak Dhien (two opposing lanes)
  { href: '#bus', color: '#f59e0b', dur: '26s', begin: '-3s', path: 'M-260 1301L382 1286 890 1277 1320 1273 1920 1244' },
  { color: '#3b82f6', dur: '22s', begin: '-11s', path: 'M-260 1301L382 1286 890 1277 1320 1273 1920 1244' },
  { color: '#f8fafc', dur: '24s', begin: '-19s', path: 'M-260 1301L382 1286 890 1277 1320 1273 1920 1244' },
  { color: '#ef4444', dur: '23s', begin: '-6s', path: 'M1920 1232L1320 1261 890 1265 382 1274 -260 1289' },
  { color: '#14b8a6', dur: '25s', begin: '-15s', path: 'M1920 1232L1320 1261 890 1265 382 1274 -260 1289' },
  { href: '#motorbike', color: '#38bdf8', dur: '19s', begin: '-9s', path: 'M1920 1232L1320 1261 890 1265 382 1274 -260 1289' },
  // Internal campus roads
  { color: '#eab308', dur: '28s', begin: '-4s', path: 'M615 1250L618 1127 617 892 484 879 482 666 765 667 1011 662' },
  { color: '#60a5fa', dur: '30s', begin: '-16s', path: 'M1359 912L1359 662 1014 662 1017 325 702 327 484 352' },
  { href: '#motorbike', color: '#f97316', dur: '20s', begin: '-7s', path: 'M484 360L482 666 484 879 627 882 801 882 994 886' },
]

const campus1ParkedCars = [
  [543, 77, 88, '#14b8a6'], [595, 74, 88, '#e2e8f0'],
  [512, 138, 88, '#3b82f6'], [551, 137, 88, '#ef6550'], [590, 136, 88, '#f8fafc'],
  [472, 247, 90, '#64748b'], [524, 247, 90, '#f43f5e'], [550, 247, 90, '#f8fafc'],
] as const

const campus1Bikes = [
  [625, 135, 88, '#f59e0b'], [632, 135, 88, '#38bdf8'], [639, 135, 88, '#ef4444'],
  [570, 247, 90, '#22c55e'], [577, 247, 90, '#3b82f6'],
] as const

const campus1Npcs = [
  // Plaza, Rectorate & Taman
  [650, 710, '#f59e0b'], [658, 713, '#3b82f6'], [738, 706, '#ef4444'],
  [715, 770, '#10b981'], [724, 773, '#f97316'], [688, 828, '#6366f1'],
  // Library, Canteen & Foundation entrance
  [560, 880, '#ec4899'], [568, 882, '#0ea5e9'], [608, 965, '#f59e0b'],
  // Mosque & Student Center plaza
  [930, 778, '#14b8a6'], [938, 780, '#f59e0b'], [918, 560, '#3b82f6'], [926, 563, '#ef4444'],
  // Basketball court UKM (855..959, 384..435)
  [878, 402, '#ea580c'], [896, 420, '#2563eb'], [918, 398, '#ea580c'], [936, 416, '#2563eb'],
  // Main sports courts (1139..1239, 474..621)
  [1160, 502, '#f59e0b'], [1182, 522, '#2563eb'], [1206, 498, '#f59e0b'], [1222, 516, '#2563eb'],
  [1162, 580, '#10b981'], [1188, 596, '#ef4444'], [1212, 578, '#10b981'], [1225, 594, '#ef4444'],
] as const

const campus1Walkers = [
  ['#f59e0b', 'M607 1105L608 925', '18s', '-2s'],
  ['#3b82f6', 'M628 930L627 1100', '20s', '-9s'],
  ['#ef4444', 'M640 837L792 829', '16s', '-4s'],
  ['#10b981', 'M785 282L920 286', '19s', '-7s'],
  ['#8b5cf6', 'M1055 455L1220 458', '21s', '-11s'],
] as const

export function CampusOneLife() {
  const ref = useReducedMotionSvg()
  return (
    <g ref={ref} transform={planTransform} pointerEvents="none" className="campus-life">
      {campus1ParkedCars.map(([x, y, a, color], i) =>
        <use key={i} href="#car" color={color} transform={`translate(${x} ${y}) rotate(${a})`} />)}
      {campus1Bikes.map(([x, y, a, color], i) =>
        <use key={i} href="#motorbike" color={color} transform={`translate(${x} ${y}) rotate(${a})`} />)}
      {campus1Traffic.map((v, i) => <MovingVehicle key={i} {...v} />)}
      {campus1Npcs.map(([x, y, color], i) =>
        <use key={i} href="#npc" color={color} transform={`translate(${x} ${y}) scale(.65)`} />)}
      {campus1Walkers.map(([color, path, dur, begin], i) =>
        <WalkingNpc key={i} color={color} path={path} dur={dur} begin={begin} scale={0.65} />)}
      <circle r="1.7" fill="#ffffff" stroke="#1e293b" strokeWidth=".5">
        <animateMotion dur="7s" repeatCount="indefinite"
          path="M1160 502L1206 498 1222 516 1182 522 1160 502" />
      </circle>
      <circle r="1.7" fill="#f97316" stroke="#7c2d12" strokeWidth=".5">
        <animateMotion dur="6s" repeatCount="indefinite"
          path="M878 402L918 398 936 416 896 420 878 402" />
      </circle>
    </g>
  )
}

// Campus 2 (FKOM) traffic on Jalan Pramuka & side streets, front plaza, courtyard futsal match, and Basement/Ground parking.
const pramukaUpperLane = 'M1874 685L1634 576.5 1292 440.5 1053 352.5 475 150.5 38 9.5 -366 -132'
const pramukaLowerLane = 'M-354 -165L50 -23.5 487 117.5 1065 319.5 1304 407.5 1646 543.5 1886 652'
const pramukaTraffic: VehicleSpec[] = [
  // Upper lane (closer to FKOM sidewalk, moving left-to-right on screen)
  { href: '#bus', color: '#f59e0b', dur: '24s', begin: '-3s', scale: 2.1, path: pramukaUpperLane },
  { color: '#3b82f6', dur: '20s', begin: '-10s', scale: 2.15, path: pramukaUpperLane },
  { color: '#f8fafc', dur: '22s', begin: '-17s', scale: 2.15, path: pramukaUpperLane },
  { href: '#motorbike', color: '#ef4444', dur: '17s', begin: '-6s', scale: 2.05, path: pramukaUpperLane },
  // Lower lane (moving right-to-left on screen)
  { color: '#e76b53', dur: '21s', begin: '-2s', scale: 2.15, path: pramukaLowerLane },
  { color: '#14b8a6', dur: '23s', begin: '-11s', scale: 2.15, path: pramukaLowerLane },
  { color: '#334155', dur: '25s', begin: '-19s', scale: 2.15, path: pramukaLowerLane },
  { href: '#motorbike', color: '#38bdf8', dur: '16s', begin: '-8s', scale: 2.05, path: pramukaLowerLane },
  // Side street framing FKOM
  { color: '#f1f5f9', dur: '20s', begin: '-9s', scale: 2, path: 'M45 1310L199 858 430 210' },
  { href: '#motorbike', color: '#eab308', dur: '16s', begin: '-3s', scale: 1.95, path: 'M430 210L199 858 45 1310' },
]

const frontParkedCars = [
  [243, 29, '#ebb24a'],
  [519, 29, '#e76b53'],
  [579, 29, '#f8fafc'],
  [639, 29, '#3b82f6'],
] as const

const frontParkedBikes = [
  [148, 24, '#ef4444'], [158, 24, '#38bdf8'], [213, 26, '#10b981'],
  [486, 24, '#f59e0b'], [496, 24, '#6366f1'], [549, 26, '#ec4899'],
] as const

const coveredParkingCars = [
  [-20, 230, '#fafafa'], [90, 200, '#e76b53'], [-20, 290, '#ebb24a'],
  [90, 320, '#387bb6'], [-20, 350, '#14b8a6'], [90, 380, '#cbd5e1'],
  [-20, 440, '#3b82f6'], [90, 470, '#ef4444'], [90, 530, '#fafafa'],
  [-20, 530, '#64748b'], [-20, 590, '#344967'], [90, 590, '#f59e0b'],
] as const

const coveredParkingBikes = [
  [82, 254, '#ef4444'], [96, 254, '#38bdf8'],
  [82, 266, '#f59e0b'], [96, 266, '#10b981'],
  [82, 286, '#6366f1'], [96, 286, '#ec4899'],
] as const

// Static chatting/spectator NPCs in FKOM localAxes (kept clear of 3D extruded wall bases).
const fkomStaticNpcs = [
  // Front plaza (left & right of ASLAB, y <= 116)
  [148, 86, '#f59e0b'], [162, 92, '#3b82f6'], [228, 84, '#10b981'], [242, 88, '#ec4899'],
  [534, 86, '#2563eb'], [548, 90, '#f97316'], [632, 84, '#8b5cf6'], [646, 90, '#14b8a6'],
  // Entrance walkway greeting pair
  [376, 17, '#ef4444'], [389, 21, '#0ea5e9'],
  // Courtyard sideline spectators watching the futsal game (y = 338..350)
  [268, 344, '#6366f1'], [282, 345, '#f59e0b'],
  [446, 344, '#ec4899'], [460, 345, '#14b8a6'], [504, 344, '#3b82f6'],
  // Futsal goalkeepers at left and right goal boxes
  [255, 419, '#eab308'], [521, 419, '#1d4ed8'],
] as const

const fkomLocalWalkers = [
  // Entrance walkway between Jalan Pramuka and ASLAB
  ['#f59e0b', 'M419 -24L419 21', '14s', '-2s'],
  ['#2563eb', 'M403 22L403 -20', '16s', '-8s'],
  // Pedestrians crossing the front plaza
  ['#10b981', 'M174 69L284 69', '17s', '-4s'],
  ['#ef4444', 'M618 69L514 69', '18s', '-9s'],
  // Courtyard sideline walker
  ['#8b5cf6', 'M224 346L354 346', '19s', '-6s'],
  // Active futsal field players (3 Gold vs 3 Blue, keeping center label clear)
  ['#f59e0b', 'M292 384L336 396', '6.5s', '-1s'],
  ['#f59e0b', 'M304 454L352 444', '7.2s', '-3s'],
  ['#f59e0b', 'M418 384L456 392', '6.8s', '-5s'],
  ['#2563eb', 'M486 386L442 402', '6.6s', '-2s'],
  ['#2563eb', 'M478 454L432 444', '7.4s', '-4s'],
  ['#2563eb', 'M348 386L318 402', '7s', '-2.5s'],
] as const

export function PramukaLife({ ground }: { ground: boolean }) {
  const ref = useReducedMotionSvg()
  return (
    <g ref={ref} transform={planTransform} pointerEvents="none" className="campus-life">
      {pramukaTraffic.map((v, i) => <MovingVehicle key={i} {...v} />)}
      {/* Pedestrians walking along Jalan Pramuka sidewalk */}
      <WalkingNpc color="#f59e0b" path="M685 232L835 284" dur="18s" begin="-3s" rotate={upright2} scale={1.42} />
      <WalkingNpc color="#3b82f6" path="M1075 368L936 320" dur="17s" begin="-8s" rotate={upright2} scale={1.42} />
      <use href="#npc" color="#10b981" transform={`translate(868 296) rotate(${upright2}) scale(1.42)`} />

      <g transform={localAxes}>
        {frontParkedCars.map(([x, y, color], i) =>
          <use key={i} href="#car" color={color} transform={`translate(${x} ${y}) rotate(90) scale(2.3)`} />)}
        {frontParkedBikes.map(([x, y, color], i) =>
          <use key={i} href="#motorbike" color={color} transform={`translate(${x} ${y}) rotate(90) scale(2.1)`} />)}

        {ground && <>
          <g fill="none" stroke="#eef3f6" strokeWidth="2.4">
            {Array.from({ length: 16 }, (_, i) =>
              <path key={i} d={`M-43 ${185 + i * 30}h46m64 0h46`} />)}
            <path d="M35 188V633" strokeDasharray="12 12" />
          </g>
          {coveredParkingCars.map(([x, y, color], i) =>
            <use key={i} href="#car" color={color} transform={`translate(${x} ${y}) scale(2.3)`} />)}
          {coveredParkingBikes.map(([x, y, color], i) =>
            <use key={i} href="#motorbike" color={color} transform={`translate(${x} ${y}) scale(2.1)`} />)}
          <MovingVehicle color="#38bdf8" dur="16s" begin="-4s" scale={2.25} path="M35 620L35 205" />
          <WalkingNpc color="#f59e0b" path="M12 560L12 435" dur="15s" begin="-2s" rotate={localUpright2} scale={1.4} />
          <WalkingNpc color="#ec4899" path="M58 290L58 395" dur="16s" begin="-7s" rotate={localUpright2} scale={1.4} />
          <use href="#npc" color="#10b981" transform={`translate(10 318) rotate(${localUpright2}) scale(1.4)`} />
        </>}

        {fkomStaticNpcs.map(([x, y, color], i) =>
          <use key={i} href="#npc" color={color} transform={`translate(${x} ${y}) rotate(${localUpright2}) scale(1.42)`} />)}
        {fkomLocalWalkers.map(([color, path, dur, begin], i) =>
          <WalkingNpc key={i} color={color} path={path} dur={dur} begin={begin} rotate={localUpright2} scale={1.42} />)}

        {/* Futsal ball passing between players on Lapangan Kampus 2 */}
        <circle r="3.1" fill="#ffffff" stroke="#1e293b" strokeWidth=".9">
          <animateMotion dur="8.5s" repeatCount="indefinite"
            path="M298 388L342 448 452 388 512 419 444 450 326 396 262 419 298 388" />
        </circle>
      </g>
    </g>
  )
}
