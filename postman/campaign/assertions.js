pm.test('HTTP 200',()=>pm.response.to.have.status(200));
const b=pm.response.json();
pm.test('Timestamp and nonempty calendar',()=>{pm.expect(b.ok).to.equal(true);pm.expect(b.t).to.be.a('number');pm.expect(Object.keys(b.days).length).to.be.above(0);});
pm.test('Every calendar day has complete map geometry',()=>{
 for(const [k,d] of Object.entries(b.days)){
  pm.expect(['calm','normal','active','high']).to.include(d.l);
  const m=b.map.days[k];pm.expect(m.cells).to.match(/^[0-3]+$/);pm.expect(m.cells.length%b.map.n_theta).to.equal(0);pm.expect(m.earth).to.have.lengthOf(2);pm.expect(m.mars).to.have.lengthOf(2);
 }
});
