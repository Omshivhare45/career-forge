const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { setTimeout: wait } = require('node:timers/promises');
const { createQueue } = require('../services/execution/queue');
const { createHash } = require('node:crypto');
require('dotenv').config({ path:path.join(__dirname,'../.env'), quiet:true });

const sortBodies = {
  compilation:'int invalid = ;',
  exception:'throw runtime_error("probe");',
  wrongType:'return 42;',
  malformed:'cout<<"bad output";sort(a.begin(),a.end());',
  infinite:'for(volatile int x=0;;) x=1;',
  optimized: 'function<void(int,int)> q=[&](int l,int r){if(l>=r)return;int i=l,j=r,p=a[(l+r)/2];while(i<=j){while(a[i]<p)i++;while(a[j]>p)j--;if(i<=j)swap(a[i++],a[j--]);}q(l,j);q(i,r);};q(0,n-1);',
  alternative: 'sort(a.begin(),a.end());',
  incorrect: '',
  exchange: 'for(int i=0;i<n;i++)for(int j=i+1;j<n;j++)if(a[i]>a[j])swap(a[i],a[j]);',
  bubble: 'for(int i=n;i>1;i--)for(int j=1;j<i;j++)if(a[j-1]>a[j])swap(a[j-1],a[j]);',
  selection: 'for(int i=0;i<n;i++){int k=i;for(int j=i+1;j<n;j++)if(a[j]<a[k])k=j;swap(a[i],a[k]);}',
  poorPivot: 'function<void(int,int)> q=[&](int l,int r){if(l>=r)return;int k=l;for(int i=l;i<r;i++)if(a[i]<a[r])swap(a[k++],a[i]);swap(a[k],a[r]);q(l,k-1);q(k+1,r);};q(0,n-1);'
};
const probes = Object.entries(sortBodies).map(([name,body]) => ({
  name, language:'C++',problem:'a2z-946',
  code:'class Solution { public: vector<int> quickSorting(vector<int>& a){ int n=a.size(); '+body+' return a; }};'
}));

for (const [language,code] of Object.entries({
  Java:'class Solution { public int[] quickSorting(int[] a){java.util.Arrays.sort(a);return a;} }',
  Python:'class Solution:\n    def quickSorting(self, a):\n        return sorted(a)',
  JavaScript:'function quickSorting(a){return a.sort((x,y)=>x-y);}'
})) probes.push({language,code,problem:'a2z-946',name:'alternative'});

async function fingerprintFor(probe) {
  const plan = await require('../services/sheetJudge').sheetTasks(probe.problem,probe.language,probe.code,false,'function');
  return createHash('sha256').update(JSON.stringify(plan)).digest('hex');
}

async function main() {
  const file = path.join(__dirname,'judge-manifest.json');
  const records = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {};
  const instance = await MongoMemoryServer.create({instance:{storageEngine:process.env.MONGOMS_STORAGE_ENGINE || 'wiredTiger'}});
  try {
    await mongoose.connect(instance.getUri());
    const queue = createQueue(mongoose.connection.db);
    await queue.init();
    for (const probe of probes) {
      const key = [probe.problem,probe.language,probe.name].join('/');
      const fingerprint = await fingerprintFor(probe);
      if (records[key]?.fingerprint === fingerprint) continue;
      const user = {_id:new mongoose.Types.ObjectId()};
      const receipt = await queue.enqueue(user,'sheet',{...probe,mode:'function'});
      const start = Date.now();
      let job;
      do {
        if (Date.now()-start>240000) throw Error('Queue deadline exceeded');
        if (!await queue.step()) await wait(500);
        job = await queue.find(user._id,receipt._id);
      } while (!['done','failed'].includes(job.state));
      if (job.failure) throw Error(job.failure.message);
      const {verdict,passedCount,totalCount,runtime,memory} = job.response;
      records[key] = {fingerprint,verdict,passedCount,totalCount,visibleRuntime:runtime,visibleMemory:memory,elapsedMs:Date.now()-start};
      fs.writeFileSync(file+'.tmp',JSON.stringify(records,null,2));
      fs.renameSync(file+'.tmp',file);
      console.log(key,verdict,passedCount,totalCount,runtime);
    }
  } finally { await mongoose.disconnect(); await instance.stop(); }
}
module.exports={probes,fingerprintFor};
if(require.main===module) main().catch(error=>{console.error(error.message);process.exitCode=1;});
