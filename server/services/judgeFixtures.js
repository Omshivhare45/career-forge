const range = n => Array.from({length:n}, (_,i)=>i);
const numeric = (a,b) => a-b;
function fibonacci(n) {
  let a=0,b=1;
  for(let i=0;i<n;i++) [a,b]=[b,a+b];
  return a;
}
function depth(nodes) {
  let next=1, level=0, parents=nodes.length ? 1 : 0;
  while(parents) {
    level++;
    const children=nodes.slice(next,next+2*parents);
    next+=children.length;
    parents=children.filter(x=>x!==null).length;
  }
  return level;
}
function longestUnique(s) {
  let best=0, start=0;
  const seen=new Map();
  for(const [i,ch] of [...s].entries()){
    start=Math.max(start,(seen.get(ch)??-1)+1);
    seen.set(ch,i);
    best=Math.max(best,i-start+1);
  }
  return best;
}
function lcs(a,b) {
  let previous=Array(b.length+1).fill(0);
  for(const x of a){
    const row=[0];
    for(let j=1;j<=b.length;j++) row.push(x===b[j-1]?1+previous[j-1]:Math.max(row[j-1],previous[j]));
    previous=row;
  }
  return previous.at(-1);
}
function merge(intervals) {
  const result=[];
  for(const [a,b] of [...intervals].sort((x,y)=>x[0]-y[0])){
    if(!result.length || a>result.at(-1)[1]) result.push([a,b]);
    else result.at(-1)[1]=Math.max(b,result.at(-1)[1]);
  }
  return result;
}
function twoSum(nums,target) {
  const seen=new Map();
  for(const [i,n] of nums.entries()){
    if(seen.has(target-n)) return [seen.get(target-n),i];
    seen.set(n,i);
  }
  throw Error('Missing pair');
}
const families = new Map();
function add(ids, complexity, space, solve, inputs) {
  for(const id of ids) families.set('a2z-'+id,{complexity,space,solve,inputs});
}
const mixed=range(1000).map(i=>(i*7919)%20001-10000);
add([943,944,947], 'O(n^2)','O(1)', a=>[...a].sort(numeric), [[[10000,-10000,10000,0]],[[...mixed].sort((a,b)=>b-a)]]);
add([945,946,574],'O(n log n) expected','algorithm dependent',a=>[...a].sort(numeric),[]);
add([36],'O(n)','O(1)',a=>[...a].sort(numeric),[[range(500).map(i=>i%7===0?0:2-i%2)]]);
add([37],'O(n)','O(n)',twoSum,[[[-9999,5000,5000,3],10000]]);
add([38],'O(n)','O(1)',a=>Math.max(...a),[[[-10000,-9999,-10000]], [mixed]]);
add([46],'O(n)','O(1)',a=>a.filter(Boolean).concat(a.filter(n=>!n)),[[[0,-3,0,-3,2,0,0,1]]]);
add([81],'O(log n)','O(1)',(a,x)=>a.indexOf(x),[[range(1500).map(x=>x*2-1500),1498]]);
add([92],'O(log n)','O(1)',n=>Math.floor(Math.sqrt(n)),[[46340**2-1],[46340**2]]);
add([365],'O(sqrt(n))','O(1)',n=>n>1&&!range(Math.floor(Math.sqrt(n))+1).some(d=>d>=2&&n%d===0),[[4999],[47**2]]);
add([371,380],'O(n)','O(1)',n=>range(n).reduce((p,x)=>p*(x+1),1),[[0],[9]]);
add([381],'O(n)','O(1)',fibonacci,[[19],[18]]);
add([287],'O(n)','O(1)',n=>fibonacci(n+1),[[43],[42]]);
add([372],'O(log min(a,b))','O(1)',(a,b)=>{while(b) [a,b]=[b,a%b];return a;},[[987,610],[999,333]]);
add([378,396],'O(n)','O(1)',s=>s===[...s].reverse().join(''),[['ab'.repeat(249)+'cc'+'ba'.repeat(249)],['aaabaaaa']]);
add([383,397],'O(n)','O(1)',a=>[...a].reverse(),[[[...'xXabcdX']]]);
add([929],'O(n)','O(alphabet)',longestUnique,[['abcdefghijklmnopqrstuvwxyz'.repeat(145)],['abbaabcdefga']]);
add([308],'O(mn)','O(min(m,n))',lcs,[['ab'.repeat(500),'ba'.repeat(500)]]);
add([627],'O(n)','O(1)',a=>[...a].reverse(),[[[7,1,7,2,1,7]]]);
add([616],'O(n log n)','O(log n)',a=>[...a].sort(numeric),[[[7,1,7,2,1,7]]]);
add([629],'O(n)','O(1)',a=>[...a].sort(numeric),[[[2,0,2,0,1,1,2,0]]]);
add([131],'O(n)','O(height)',depth,[[[4,null,3,2,null,null,6,null,8]]]);
add([712],'O(n log n)','O(n)',merge,[[[[1,3],[3,7],[2,4],[7,9],[11,12]]]]);
function topological(n,edges){
  const degree=Array(n).fill(0), children=range(n).map(()=>[]);
  for(const [u,v] of edges){children[u].push(v); degree[v]++;}
  const order=range(n).filter(i=>degree[i]===0);
  for(const u of order) for(const v of children[u]) if(--degree[v]===0) order.push(v);
  if(order.length!==n) throw Error('Cycle in DAG fixture');
  return order;
}
add([502],'O(V+E)','O(V+E)',topological,[[12,[[0,3],[1,3],[3,8],[8,10],[2,11]]]]);
function generated(id,existing) {
  const family=families.get(id);
  if(!family) return [];
  const seen=new Set(existing.map(t=>t.input));
  const rows=[];
  for(const args of family.inputs) {
    const input=args.map(x=>JSON.stringify(x)).join('\n');
    if(seen.has(input)) continue;
    seen.add(input);
    rows.push({input,expected:family.text ? family.solve(...args) : JSON.stringify(family.solve(...args)),hidden:true});
  }
  return rows;
}


function pattern(number,n) {
  const lines=fn=>range(n).map(i=>fn(i+1));
  const stars=count=>'*'.repeat(count);
  const spaces=count=>' '.repeat(count);
  const letters=range(n).map(i=>String.fromCharCode(65+i));
  const digits=k=>range(k).map(i=>i+1);
  const pyramid=lines(k=>spaces(n-k)+stars(2*k-1));
  const wings=lines(k=>stars(k)+spaces(2*(n-k))+stars(k));
  const mirror=rows=>rows.concat(rows.slice(0,-1).reverse());
  const shapes=[
    ()=>lines(()=>stars(n)),()=>lines(stars),()=>lines(k=>digits(k).join('')),
    ()=>lines(k=>String(k).repeat(k)),()=>lines(stars).reverse(),
    ()=>lines(k=>digits(k).join('')).reverse(),()=>pyramid,()=>pyramid.reverse(),
    ()=>pyramid.concat([...pyramid].reverse()),()=>mirror(lines(stars)),
    ()=>lines(k=>range(k).map(i=>(k+i)%2).join(' ')),
    ()=>lines(k=>digits(k).join('')+spaces(2*(n-k))+digits(k).reverse().join('')),
    ()=>lines(k=>digits(k).map(i=>k*(k-1)/2+i).join(' ')),
    ()=>lines(k=>letters.slice(0,k).join('')),()=>lines(k=>letters.slice(0,k).join('')).reverse(),
    ()=>lines(k=>letters[k-1].repeat(k)),()=>lines(k=>spaces(n-k)+mirror(letters.slice(0,k)).join('')),
    ()=>lines(k=>letters.slice(-k).join(' ')),()=>[...wings].reverse().concat(wings),()=>mirror(wings),
    ()=>lines(k=>k===1||k===n?stars(n):'*'+spaces(n-2)+'*'),
    ()=>range(2*n-1).map(i=>range(2*n-1).map(j=>1+Math.max(Math.abs(n-1-i),Math.abs(n-1-j))).join(' '))
  ];
  return shapes[number-1]().join('\n');
}
const patternIds=[401,412,416,417,418,419,420,421,422,402,403,404,405,406,407,408,409,410,411,413,414,415];
patternIds.forEach((id,index)=>{
  add([id],'O(output length)','O(n) row buffer',n=>pattern(index+1,n),[[index>=13&&index<=17?26:12]]);
  families.get('a2z-'+id).text=true;
});
const digitCases=[[5000],[4097]];
add([367],'O(log n)','O(1)',n=>String(n).length,digitCases);
add([368],'O(log n)','O(1)',n=>[...String(n)].filter(x=>Number(x)%2).length,digitCases);
add([375],'O(log n)','O(1)',n=>Math.max(...String(n)),digitCases);
add([376],'O(log n)','O(1)',n=>Number([...String(n)].reverse().join('')),digitCases);
add([374],'O(log n)','O(1)',n=>String(n)===[...String(n)].reverse().join(''),[[4004],[4000]]);
add([366],'O(digits)','O(1)',n=>[...String(n)].reduce((s,x)=>s+Number(x)**String(n).length,0)===n,[[9474],[1000000000]]);
add([364],'O(sqrt(n))','O(1)',n=>range(n).filter(x=>x>0&&n%x===0).reduce((a,b)=>a+b,0)===n,[[496],[4999]]);
add([369],'O(n log log n)','O(n)',n=>range(n+1).filter(x=>families.get('a2z-365').solve(x)).length,[[997]]);
add([373],'O(log min(a,b))','O(1)',(a,b)=>a*b/families.get('a2z-372').solve(a,b),[[997,999]]);
add([370],'O(sqrt(n))','O(output)',n=>range(n).map(i=>i+1).filter(i=>n%i===0),[[997],[900]]);
const sum=a=>a.reduce((s,x)=>s+x,0);
const sorted=a=>a.every((x,i)=>!i||a[i-1]<=x);
const reverse=a=>[...a].reverse();
const positive=range(100).map(i=>1+(i*37)%100);
add([343],'O(n)','O(1)',(n,a)=>sum(a),[[100,positive]]);
add([341],'O(n)','O(1)',(n,a)=>a.filter(x=>x%2).length,[[100,positive]]);
add([340],'O(n)','O(1)',(n,a)=>sorted(a),[[5,[-1000000000,1,2,3,2]]]);
add([342],'O(n)','O(1)',(n,a)=>reverse(a),[[100,positive]]);
add([384],'O(n)','O(n)',sum,[[positive]]);
add([382],'O(n)','O(n)',reverse,[[positive]]);
add([379],'O(n)','O(n)',sorted,[[[1,2,3,4,5,6,5]]]);
add([386],'O(n)','O(n)',n=>n*(n+1)/2,[[999]]);
add([385],'O(log n)','O(1)',n=>n===0?0:1+(n-1)%9,[[1999999999]]);
add([377],'O(sqrt(n))','O(1)',families.get('a2z-365').solve,[[9973],[9409]]);
add([394],'O(n)','O(n)',s=>s.replace(/^0+/,'').replace(/[02468]+$/,''),[['00011234000'],['000222']]);
add([395],'O(total characters)','O(prefix length)',a=>{
  let prefix=a[0];
  for(const word of a) while(!word.startsWith(prefix)) prefix=prefix.slice(0,-1);
  return prefix;
},[[['aabbcc','aabb','aab','aac']]]);
add([393],'O(n)','O(alphabet)',(a,b)=>[...a].every((x,i)=>a.indexOf(x)===b.indexOf(b[i])),[['abac','xyxx'],['abac','xyxz']]);
add([398],'O(n)','O(n)',(a,b)=>a.length===b.length&&(a+a).includes(b),[['ababaa','aaabab']]);
add([399],'O(n + k log k)','O(k)',s=>{
  const count={};
  for(const x of s) count[x]=(count[x]||0)+1;
  return Object.keys(count).sort((a,b)=>count[b]-count[a]||a.localeCompare(b));
},[['zzbbaaccaaa']]);
add([40],'O(n)','O(1)',a=>a.slice(1).concat(a[0]),[[[9,9,2,3,9]]]);
add([39],'O(n)','O(1)',(a,k)=>a.slice(k%a.length).concat(a.slice(0,k%a.length)),[[[1,2,3,4,5],4]]);
add([41],'O(n)','O(1)',(a,x)=>a.indexOf(x),[[[8,5,9,5,8],5]]);
add([47],'O(n)','O(1)',a=>new Set(a).size,[[[-3,-3,-3,1,1,8]]]);
add([44],'O(n)','O(1)',a=>a.length*(a.length+1)/2-sum(a),[[[4,1,3,0,5]]]);
add([48],'O(n+m)','O(n+m)',(a,b)=>[...new Set([...a,...b])].sort(numeric),[[[1,1,3,7],[1,2,3,3,8]]]);
add([22],'O(n)','O(1)',a=>[...a].sort(numeric)[Math.floor(a.length/2)],[[[3,1,1,3,3,2,3]]]);
add([35],'O(n^2)','O(1)',a=>a.map((_,i)=>reverse(a.map(r=>r[i]))),[[[[1,2,3],[9,3,2],[5,6,1]]]]);
add([911],'O(mn)','O(1)',a=>a.map(r=>r.map((x,j)=>r.includes(0)||a.some(row=>row[j]===0)?0:x)),[[[[0,2,3],[1,4,5],[6,0,9]]]]);
for(const [id,factor] of [[20,1],[26,2]]){
  add([id],'O(n log n)','O(n)',a=>sum(a.map((x,i)=>a.slice(i+1).filter(y=>x>factor*y).length)),[[[6,3,3,1,1,2,0]]]);
}
const bounds=[1,3,3,3,5,9];
add([80],'O(log n)','O(1)',(a,x)=>a.filter(n=>n<x).length,[[bounds,3]]);
add([82],'O(log n)','O(1)',(n,a,x)=>a.filter(v=>v<=x).length,[[6,bounds,3]]);
add([89],'O(log n)','O(1)',(a,x)=>a.filter(n=>n<x).length,[[[1,4,8,10],9]]);
add([85],'O(log n)','O(1)',(a,x)=>[a.indexOf(x),a.lastIndexOf(x)],[[bounds,3]]);
add([87],'O(log n)','O(1)',(a,x)=>a.indexOf(x),[[[8,9,1,2,5],9]]);
add([88],'O(n) worst case','O(1)',(a,x)=>a.includes(x),[[[3,3,3,1,3,3],1]]);
add([83],'O(log n)','O(1)',a=>Math.min(...a),[[[11,12,2,3,8]]]);
add([84],'O(log n)','O(1)',a=>a.indexOf(Math.min(...a)),[[[11,12,2,3,8]]]);
add([90],'O(log n)','O(1)',a=>a.find(x=>a.indexOf(x)===a.lastIndexOf(x)),[[[1,1,4,4,5,5,8]]]);
add([77],'O(log min(m,n))','O(1)',(a,b)=>{
  const v=a.concat(b).sort(numeric);
  return (v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2;
},[[[-1000000],[999999]]]);



const chain=[7,1,8,2,9,4];
const remove=(a,i)=>a.filter((_,j)=>j!==i);
const insert=(a,i,x)=>[...a.slice(0,i),x,...a.slice(i)];
add([624,347],'O(n)','O(n)',a=>a,[[chain]]);
add([352],'O(1)','O(1)',a=>a.slice(1),[[chain]]);
add([354,350],'O(n)','O(1)',a=>a.slice(0,-1),[[chain]]);
add([353,349],'O(n)','O(1)',(a,k)=>remove(a,k-1),[[chain,4]]);
add([351],'O(n)','O(1)',(a,x)=>remove(a,a.indexOf(x)),[[chain,8]]);
add([356,361],'O(1)','O(1)',(a,x)=>[x,...a],[[chain,3]]);
add([358],'O(n)','O(1)',(a,x)=>[...a,x],[[chain,3]]);
add([357,360],'O(n)','O(1)',(a,x,k)=>insert(a,k-1,x),[[chain,3,4]]);
add([362],'O(n)','O(1)',(a,x)=>insert(a,a.length-1,x),[[chain,3]]);
add([628],'O(n)','O(1)',a=>a.filter((_,i)=>i%2===0).concat(a.filter((_,i)=>i%2)),[[chain]]);
add([626],'O(n)','O(1)',(a,n)=>remove(a,a.length-n),[[chain,6]]);
add([448],'O(n)','O(1)',a=>a[Math.floor(a.length/2)],[[chain]]);
add([619],'O(n)','O(1)',a=>remove(a,Math.floor(a.length/2)),[[chain]]);
add([618],'O(n)','O(1)',a=>a.every((x,i)=>a[a.length-i-1]===x),[[[1,4,4,1,4,1]]]);
add([620],'O(n)','O(1)',(a,pos)=>pos>=0,[[chain,5]]);
add([623],'O(n)','O(1)',(a,pos)=>pos<0?0:a.length-pos,[[chain,5]]);
add([614],'O(n)','O(1)',(a,k)=>{
  const out=[];
  for(let i=0;i<a.length;i+=k){
    const part=a.slice(i,i+k);
    out.push(...(part.length===k?part.reverse():part));
  }
  return out;
},[[chain,4]]);
add([615],'O(n)','O(1)',(a,k)=>a.slice(-(k%a.length)).concat(a.slice(0,-(k%a.length))),[[chain,14]]);
add([613],'O(n+m)','O(1)',(a,b)=>a.concat(b).sort(numeric),[[[1,4,4,8],[1,1,8,9]]]);
add([609],'O(n)','O(1)',(a,x)=>a.filter(y=>x!==y),[[[4,4,1,2,4,4],4]]);
add([610],'O(n)','O(1)',a=>[...new Set(a)],[[[1,1,1,4,4,4,9,9]]]);
add([141],'O(bits)','O(1)',(a,b)=>[...((a^b)>>>0).toString(2)].filter(x=>x==='1').length,[[1023,1024]]);
add([143,144],'O(n)','O(1)',a=>a.find(x=>a.indexOf(x)===a.lastIndexOf(x)),[[[8]]]);
add([146],'O(1)','O(1)',(a,b)=>{
  const prefix=x=>[x,1,x+1,0][x%4];
  return (a?prefix(a-1):0)^prefix(b);
},[[15,64]]);
add([542],'O(n)','O(1)',a=>{
  let end=0;
  for(let i=0;i<=end&&i<a.length;i++) end=Math.max(end,i+a[i]);
  return end>=a.length-1;
},[[[3,2,1,0,4,0,0,1]]]);
add([545],'O(n)','O(1)',s=>{
  let low=0,high=0;
  for(const x of s){
    low=Math.max(0,low+(x==='('?1:-1));
    high+=x===')'?-1:1;
    if(high<0)return false;
  }
  return low===0;
},[['*((*))*)('],['(*()**))']]);
add([922],'O(k)','O(1)',(a,k)=>Math.max(...range(k+1).map(i=>sum(a.slice(0,i))+sum(a.slice(a.length-k+i)))),[[[8,1,2,9,6,1,5],4]]);
function tree(values){
  const nodes=values.map(value=>value==null?null:{value});
  let next=1;
  for(const node of nodes){
    if(!node)continue;
    node.left=nodes[next++];
    node.right=nodes[next++];
  }
  return nodes[0];
}
const sparse=[9,3,12,null,6,10,14,4,7,null,11];
function walk(node,order){
  if(!node)return [];
  const left=walk(node.left,order),right=walk(node.right,order);
  if(order==='pre')return [node.value,...left,...right];
  if(order==='post')return [...left,...right,node.value];
  return [...left,node.value,...right];
}
for(const [id,order] of [[133,'in'],[137,'pre'],[135,'post'],[139,'in'],[138,'pre']]){
  add([id],'O(n)','O(height)',a=>walk(tree(a),order),[[sparse]]);
}
function levels(a){
  const rows=[];
  let nodes=[tree(a)].filter(Boolean);
  while(nodes.length){
    rows.push(nodes.map(x=>x.value));
    nodes=nodes.flatMap(x=>[x.left,x.right]).filter(Boolean);
  }
  return rows;
}
add([134],'O(n)','O(width)',levels,[[sparse]]);
add([123],'O(n)','O(height)',a=>levels(a).map(r=>r.at(-1)),[[sparse]]);
add([126],'O(n)','O(width)',a=>levels(a).map((r,i)=>i%2?r.reverse():r),[[sparse]]);
add([129],'O(n)','O(height)',(a,b)=>JSON.stringify(tree(a))===JSON.stringify(tree(b)),[[[1,2,null,3],[1,2,null,null,3]]]);
add([100],'O(n)','O(height)',a=>walk(tree(a),'in').every((v,i,b)=>!i||b[i-1]<v),[[[8,3,12,1,9]]]);
add([99],'O(n)','O(n)',(a,k)=>a.some((x,i)=>x!=null&&a.slice(i+1).includes(k-x)),[[sparse,25]]);
add([117],'O(log^2 n)','O(log n)',a=>a.filter(x=>x!=null).length,[[range(29).map(x=>x+1)]]);



function frequencyRanks(a) {
  const counts = new Map();
  for (const x of a) counts.set(x,(counts.get(x)||0)+1);
  return [...counts].sort(([x,m],[y,n])=>n-m||x-y);
}
const ties = [[[10000,7,2,7,2,10000,3,3,1,7,2]],[[9999]]];
add([344],'O(n)','O(n)',a=>frequencyRanks(a)[0][0],ties);
add([345],'O(n)','O(n)',a=>{
  const ranks=frequencyRanks(a);
  return ranks.find(([,n])=>n<ranks[0][1])?.[0]??-1;
},ties);
add([346],'O(n)','O(n)',a=>{
  const ranks=frequencyRanks(a);
  return ranks[0][1]+ranks.at(-1)[1];
},ties);
add([43],'O(n)','O(1)',a=>[...new Set(a)].sort(numeric).at(-2)??-1,[[[-10000,-9999,-9999]],[[9999,9999]]]);
add([45],'O(n+m)','O(1)',(a,b)=>{
  const rest=b.slice();
  return a.filter(x=>{
    const i=rest.indexOf(x);
    if(i<0)return false;
    rest.splice(i,1);
    return true;
  });
},[[[-10000,-2,-2,0,0,10000],[-2,-2,-2,0,10000]]]);
add([30],'O(n)','O(1)',a=>a.filter((x,i)=>a.slice(i+1).every(y=>y<x)),[[[9999,9999,-3,-3,-10000]]]);
add([34],'O(n)','O(n)',a=>a.filter(x=>x>0).flatMap((x,i)=>[x,a.filter(y=>y<0)[i]]),[[[-10000,-1,-5,3,7,10000]]]);
add([33],'O(m*n)','O(1)',matrix=>{
  const result=[];
  while(matrix.length && matrix[0].length){
    result.push(...matrix[0]);
    matrix=matrix[0].map((_,i)=>matrix.slice(1).map(row=>row[i])).reverse();
  }
  return result;
},[[[[100],[-99],[0]]],[[range(4).map(i=>range(7).map(j=>7*i+j-10))][0]]]);
function pascalRows(n){
  const rows=[[1]];
  while(rows.length<n){
    const prev=rows.at(-1);
    rows.push(range(prev.length+1).map(i=>(prev[i-1]||0)+(prev[i]||0)));
  }
  return rows;
}
add([813],'O(c)','O(1)',(r,c)=>pascalRows(r).at(-1)[c-1],[[30,15],[29,29]]);
add([812],'O(r)','O(1)',r=>pascalRows(r).at(-1),[[30],[23]]);
add([32],'O(n^2)','O(n)',pascalRows,[[30],[17]]);
function sumTuples(a,k,target){
  const found=new Map();
  function visit(start,selected,sum){
    if(selected.length===k){
      if(sum===target){
        const tuple=selected.slice().sort(numeric);
        found.set(JSON.stringify(tuple),tuple);
      }
      return;
    }
    for(let i=start;i<a.length;i++) visit(i+1,selected.concat(a[i]),sum+a[i]);
  }
  visit(0,[],0);
  return [...found.values()];
}
add([27],'O(n^2)','O(n)',a=>sumTuples(a,3,0),[[[10000,-10000,0,0,0,3,-3,3]]]);
add([28],'O(n^3)','O(n)',(a,k)=>sumTuples(a,4,k),[[[10000,-10000,0,0,0,3,-3,3],3]]);
add([31],'O(n)','O(1)',a=>{
  const b=a.slice();
  let i=b.length-2;
  while(i>=0&&b[i]>=b[i+1])i--;
  if(i<0)return b.reverse();
  let j=b.length-1;
  while(b[j]<=b[i])j--;
  [b[i],b[j]]=[b[j],b[i]];
  return b.slice(0,i+1).concat(b.slice(i+1).reverse());
},[[[0,100,50,50,0]],[[100,100,0]]]);
add([23],'O(n)','O(1)',a=>frequencyRanks(a).filter(([,n])=>n*3>a.length).map(([x])=>x).sort(numeric),[[[-10000,5,5,-10000,3]],[[2,2,4,4,5,5]]]);
add([21],'O(n)','O(1)',a=>[a.find((x,i)=>a.indexOf(x)!==i),range(a.length).map(i=>i+1).find(x=>!a.includes(x))],[[[6,2,3,4,5,6]]]);
add([24],'O(n)','O(1)',a=>Math.max(...a.flatMap((_,i)=>{
  let product=1;
  return a.slice(i).map(x=>product*=x);
})),[[[-10,0,-8,-9,-2,0,7]],[[10,10,10,10,10,10,10,10,10]]]);
add([25],'O(n+m)','O(1)',(a,b)=>a.slice(0,a.length-b.length).concat(b).sort(numeric),[[[0,0,0],[-10000,0,10000]]]);
add([563],'O(n)','O(n)',a=>{
  let best=0;
  for(const start of a){
    let end=start;
    while(a.includes(end+1))end++;
    best=Math.max(best,end-start+1);
  }
  return best;
},[[[-1000000000,1000000000,4,2,3,3,5,1]]]);
function subranges(a,k=0,count=false,xor=false){
  let result=0;
  for(let i=0;i<a.length;i++){
    let sum=0;
    for(let j=i;j<a.length;j++){
      sum=xor?sum^a[j]:sum+a[j];
      if(sum===k)result=count?result+1:Math.max(result,j-i+1);
    }
  }
  return result;
}
add([564],'O(n)','O(n)',subranges,[[[-100000,0,100000,1,-1,7],0]]);
add([605],'O(n)','O(n)',subranges,[[[7,-1000,0,1000,1,-1,8]]]);
add([561],'O(n)','O(n)',(a,k)=>subranges(a,k,true),[[[1000,-1000,0,0,-7,7],0]]);
add([562],'O(n)','O(n)',(a,k)=>subranges(a,k,true,true),[[[1000000000,1,1,7,7,1],1000000000]]);
add([75],'O(log n)','O(1)',a=>a.indexOf(Math.max(...a)),[
  [range(1000).map(i=>i-1000)], [[-2147483647,3,1,2147483647,-4]]
]);
add([65],'O(m log n)','O(1)',matrix=>{
  const max=Math.max(...matrix.flat());
  const i=matrix.findIndex(row=>row.includes(max));
  return [i,matrix[i].indexOf(max)];
},[[[[4,7,3,9],[6,2,8,5]]],[[[100000],[1],[99999]]]]);

// Repeatedly subdivide the largest current gap for these small oracle inputs.
add([78],'O(n log(range/precision))','O(1)',(n,positions,k)=>{
  const gaps=range(n-1).map(i=>positions[i+1]-positions[i]);
  const parts=gaps.map(()=>1);
  const widths=()=>gaps.map((gap,i)=>gap/parts[i]);
  while(k-->0){
    const current=widths();
    parts[current.indexOf(Math.max(...current))]++;
  }
  return Math.max(...widths());
},[[10,[0,1,2,3,4,5,6,7,8,10],2],[10,[1,2,3,4,5,6,7,8,9,19],3]]);
module.exports={families,generated};
