// Each drawing uses the same 200 x 100 canvas and inherits the track color.
function Tree() {
  const nodes = [[100,16],[60,50],[140,50],[40,84],[80,84],[120,84],[160,84]];
  return <>
    <path opacity=".52" d="M100 16V26Q100 32 94 32H66Q60 32 60 38V50M100 22V26Q100 32 106 32H134Q140 32 140 38V50" />
    {[60,140].map(x => <path key={x} transform={'translate(' + x + ' 50)'} opacity=".52"
      d="M0 0V10Q0 16 -6 16H-14Q-20 16 -20 22V34M0 10Q0 16 6 16H14Q20 16 20 22V34" />)}
    {nodes.map(([x,y],i) => <circle key={x} cx={x} cy={y} r={i === 0 ? 10 : 7}
      fill={i === 0 || i === 4 ? 'currentColor' : '#191a26'} />)}
  </>;
}

function Browser() {
  return <>
    <rect x="55" y="10" width="105" height="70" rx="8" opacity=".4" />
    <rect x="41" y="21" width="105" height="70" rx="8" fill="#231c19" />
    <path d="M41 38H146" opacity=".6" />
    {[51,58,65].map(x => <circle key={x} cx={x} cy="30" r="1.6" fill="currentColor" stroke="none" />)}
    <path strokeWidth="3" d="M80 55L69 64 80 73M107 55L118 64 107 73M98 51L89 77" />
    <path d="M144 55L169 73 155 74 148 86Z" fill="currentColor" stroke="#231c19" />
  </>;
}

function Chart() {
  return <>
    {[20,40,60,80].map(y => <path key={y} opacity=".25" strokeDasharray="2 5" d={'M30 '+y+'h140'} />)}
    {[18,31,26,48,34,40,60,53,73].map((h,i) =>
      <rect key={i} x={34+i*15} y={88-h} width="10" height={h} rx="2" fill="currentColor" stroke="none" opacity={.16+i*.06} />)}
    <path strokeWidth="2.5" d="M33 64L69 44 99 51 129 23 161 12" />
    <circle cx="129" cy="23" r="4" fill="#111d20" />
    <circle cx="161" cy="12" r="5" fill="currentColor" />
  </>;
}

function Cloud() {
  return <>
    <path d="M75 60H66a18 18 0 0 1-1-36 23 23 0 0 1 43-1 15 15 0 0 1 23 10 14 14 0 0 1 2 27H125" fill="currentColor" fillOpacity=".09" />
    <path strokeWidth="2.5" d="M100 64V34M89 45L100 34 111 45" />
    <path d="M45 60V73Q45 78 51 78H70M155 60V73Q155 78 149 78H130" strokeDasharray="3 4" opacity=".6" />
    <rect x="68" y="70" width="64" height="20" rx="5" fill="#122623" />
    <path d="M78 80H94M116 80H117M123 80H124" strokeWidth="3" />
  </>;
}

function Layers() {
  return <>
    {[44,26,8].map((y,i) => <g key={y} transform={'translate(100 '+y+')'}>
      <path d="M0 0L57 23 0 46 -57 23Z" fill="#1e1b27" />
      <path d="M0 0L57 23 0 46 -57 23Z" fill="currentColor" fillOpacity={.08+i*.11} />
    </g>)}
    <path d="M100 21L124 31 100 41 76 31Z" fill="currentColor" />
    <path opacity=".5" strokeDasharray="3 4" d="M32 22V75M168 22V75" />
  </>;
}

function Security() {
  return <>
    {[1,-1].map(side => <g key={side} transform={'translate(100 50) scale('+side+' 1)'}>
      <path d="M34 0H70M34 -13H49L59 -23H69M30 13H49L59 23H69" opacity=".5" />
      {[-23,0,23].map(y => <circle key={y} cx="72" cy={y} r="3" />)}
    </g>)}
    <path d="M100 7Q116 18 134 21V46Q134 75 100 93Q66 75 66 46V21Q84 18 100 7Z" fill="currentColor" fillOpacity=".1" />
    <path d="M91 44V36A9 9 0 0 1 109 36V44" strokeWidth="3" />
    <rect x="84" y="43" width="32" height="24" rx="5" fill="currentColor" />
    <path d="M100 53V58" stroke="#241919" strokeWidth="4" />
  </>;
}

const drawings = { Tree, Browser, Chart, Cloud, Layers, Security };

export default function PathArtwork({ name }) {
  const Drawing = drawings[name];
  return <svg aria-hidden="true" viewBox="0 0 200 100" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinejoin="round" strokeLinecap="round"><Drawing /></svg>;
}
