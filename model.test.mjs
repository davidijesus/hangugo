import test from 'node:test';
import assert from 'node:assert/strict';
import {plans,getStatus,rehydrate} from './model.mjs';
const [ddp,market,walk]=plans;
test('exchange student fills DDP’s open exchange spot',()=>{
 const result=getStatus(ddp,'exchange');
 assert.equal(result.state,'matched');assert.deepEqual(result.counts,{local:2,exchange:2});assert.equal(result.members.at(-1).name,'You');
});
test('local student is waitlisted if local seats are full',()=>{const r=getStatus(ddp,'local');assert.equal(r.state,'waitlisted');assert.equal(r.members.length,3);});
test('joining a partial market group is not a full match',()=>{assert.equal(getStatus(market,'exchange').state,'forming');assert.equal(getStatus(market,'local').state,'forming');});
test('role reversal: local student fills the last walk spot',()=>{assert.equal(getStatus(walk,'local').state,'matched');assert.equal(getStatus(walk,'exchange').state,'waitlisted');});
test('restores confirmed and checked-in states only for complete groups',()=>{
 assert.equal(rehydrate('{"id":"ddp","role":"exchange","stage":"confirmed"}').stage,'confirmed');
 assert.equal(rehydrate('{"id":"ddp","role":"exchange","stage":"checkedIn","reconnect":true}').reconnect,true);
 assert.equal(rehydrate('{"id":"market","role":"exchange","stage":"checkedIn"}'),null);
 assert.equal(rehydrate('invalid'),null);
});
