'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {checkDrawer, convert, solve, ticks, inUnit}=require('./clearance.js');
const read=(a,b,c,d,unit='cm')=>checkDrawer({opening:[a,b], drawer:[c,d],unit});
const fixtures=[
  ['right blocked',0,55,2,56,'blocked',2,-1,-2,-1,-1.5],
  ['left blocked',3,58,2,56,'blocked',-1,2,1,2,1.5],
  ['ample room',0,58,2,56,'clear',2,2,-2,2,0],
  ['opening too narrow',0,29,2,56,'blocked',2,-27,-2,-27,null],
  ['right flush',0,56,2,56,'touch',2,0,-2,0,-1],
  ['left flush',2,58,2,56,'touch',0,2,0,2,1],
  ['both flush',2,56,2,56,'touch',0,0,0,0,null],
  ['only a flush fit after shifting',4,58,2,56,'blocked',-2,2,2,2,null],
  ['both sides blocked',3,55,2,56,'blocked',-1,-1,1,-1,null],
  ['offset opening',46,112,50,110,'clear',4,2,-4,2,-1],
  ['corrected placement',0,55,0.5,54.5,'clear',0.5,0.5,-0.5,0.5,0],
  ['different decimal scales',0.3,0.87,0.31,0.86,'clear',0.01,0.01,-0.01,0.01,0]
];
for(const [name,a,b,c,d,state,left,right,min,max,center] of fixtures){
  test(name,()=>{
    const result=read(a,b,c,d);
    assert.deepEqual([result.state,result.left,result.right,result.min,result.max,result.center],
      [state,left,right,min,max,center]);
    assert.equal(result.canShift,min<max);
    if(min<max) {
      for(const shift of [min,max]) {
        const endpoint=read(a,b,Number((c+shift).toFixed(7)),Number((d+shift).toFixed(7)));
        assert.equal(endpoint.state,'touch');
      }
      assert.equal(read(a,b,Number((c+center).toFixed(7)),Number((d+center).toFixed(7))).state,'clear');
    }
  });
}
test('overlap cannot exceed the physical drawer width',()=>{
  const a=read(10,30,2,6), b=read(10,30,32,38);
  assert.equal(a.overlapLeft,4);assert.equal(a.left,-8);assert.equal(a.center,16);
  assert.equal(b.overlapRight,6);assert.equal(b.right,-8);assert.equal(b.center,-15);
});
test('mm / cm / in conversions do not introduce false contact',()=>{
  assert.equal(convert(1,'in','mm'),25.4);
  assert.equal(convert(2.54,'cm','in'),1);
  assert.equal(convert('0,75','in','mm'),19.05);
  assert.equal(convert('.125','in','mm'),3.175);
  assert.equal(ticks(2.54,'cm'),ticks(1,'in'));
  const s=solve([ticks(0,'mm'),ticks(1,'in'),ticks(.1,'cm'),ticks(25.4,'mm')]);
  assert.equal(s.state,'touch');
  assert.equal(inUnit(s.left,'mm'),1);
  assert.equal(read(0,550,20,560,'mm').right,-10);
  assert.equal(read(0,1,0,1.000001,'in').right,-.000001);
});
test('a thousands separator must not turn a 1000 mm opening into 1 mm',()=>{
  assert.throws(()=>read(0,'1,000',20,560,'mm'), RangeError);
  assert.throws(()=>convert(' 12,345 ','mm','cm'), RangeError);
  assert.equal(read(0,'1000',20,560,'mm').right,440);
  assert.equal(convert('1.000','mm','mm'),1);
  assert.equal(ticks('0,125','in'),ticks('.125','in'));
  assert.equal(ticks('1,25','cm'),ticks('1.25','cm'));
});
test('reject missing, reversed, zero-width and malformed readings',()=>{
  for(const args of [[1,1,0,2],[20,15,0,2],[0,1,2,2],[0,5,4,1],[-1,55,2,56],[0,55,2,56,'feet']])
    assert.throws(()=>read(...args));
  for(const n of [undefined,null,NaN,Infinity,'',' ',false,{},'.','1/2','00,0.1','1cm','0x10','1e3','-2','0.0000001',1000001])
    assert.throws(()=>read(0,n,2,3));
  assert.throws(()=>checkDrawer({opening:[1],drawer:[2,3,4]}));
  assert.throws(()=>solve([1, ,2,4]));
});
test('interval oracle: clearing both edges requires a strictly interior shift',()=>{
  for(let a=0;a<=5;a++) for(let b=a+1;b<=9;b++) for(let c=0;c<=5;c++) for(let d=c+1;d<=9;d++){
    const r=read(a,b,c,d);
    for(let twice=-18;twice<=18;twice++){
      const s=twice/2;
      assert.equal(s>r.min && s<r.max,c+s>a && d+s<b);
    }
    assert.equal(r.canShift,b-a>d-c);
    assert.equal(r.overlapLeft,Math.max(0, Math.min(a,d)-c));
    assert.equal(r.overlapRight,Math.max(0,d-Math.max(b,c)));
  }
});
