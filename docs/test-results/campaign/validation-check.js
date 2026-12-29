const fs=require('fs'),vm=require('vm'),assert=require('assert');
const ctx={window:{},document:{addEventListener(){}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync('app/src/main/assets/local-tool/campaign.js','utf8'),ctx);
const j=JSON.parse(fs.readFileSync('docs/test-results/campaign/provider-response-2026-12-29.json'));assert(ctx.window.marsCampaignValid(j));
const clone=()=>JSON.parse(JSON.stringify(j)),key=Object.keys(j.days)[0];
for(const change of [x=>x.ok=false,x=>x.map.days[key].cells='9',x=>delete x.map.days[key],x=>x.map.n_theta=0,x=>x.map.days[key].mars=[0,-1],x=>x.t='invalid',x=>x.map.r_max=x.map.r_min]){const x=clone();change(x);assert(!ctx.window.marsCampaignValid(x));}
console.log('PASS: recorded provider payload accepted; seven malformed payloads rejected.');
