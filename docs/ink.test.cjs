const assert=require('node:assert/strict');
global.window=global;
require('../js/pi-ink.js');
const {read,guide}=piInk;
assert.equal(read([]),null);
assert.equal(read([[[5,5],[10,15]]]),null);
assert.equal(read([[[20,90],[260,90]]]),null);
for(let n=0;n<10;n++){
  for (const sx of [22,27,32]) {
    const strokes=guide(n).map(line=>line.map(([x,y],i)=>[30+sx*x+1.5*y+4*Math.sin(i),50+29*y+4*Math.cos(i)]));
    assert.equal(read(strokes),n);
    assert.equal(read(strokes.reverse().map(line=>line.reverse())),n);
  }
}
const examples=['4020131729497987826040','4149','1230708284652989','2160825474876929','602696 7079','8020247486885928','603122276988866525','108049','402123468789492725827040','8525234171837849'];
for(const [digit,s] of examples.entries()){
  const lines=s.split(' ').map(line=>line.match(/../g).map(pair=>[25*pair[0],28*pair[1]]));
  assert.equal(read(lines),digit);
}
