import assert from 'node:assert/strict';
import {canAccessPanel,scopedData,visibleCells,canReview} from '../lib/access.ts';
const data={sectors:[{id:'s1'},{id:'s2'}],cells:[{id:'c1',sector:'s1'},{id:'c2',sector:'s2'}],people:[{id:'p1',cell:'c1'},{id:'p2',cell:'c1'},{id:'p3',cell:'c2'}],attendance:[{person:'p1',cell:'c1'},{person:'p3',cell:'c2'}],reports:[{cell:'c1'},{cell:'c2'}],devotions:[{person:'p3'}]};
const base={id:'u1',email:'a@test.invalid',name:'A',cell:'c1',sector:'s1',person:'p1'};
const disciple={...base,role:'disciple'};assert.equal(scopedData(disciple,data).people.length,1);assert.equal(scopedData(disciple,data).reports.length,0);assert.equal(canReview(disciple,'c1',data),false);
const leader={...base,role:'cell_leader'};assert.equal(scopedData(leader,data).people.length,2);assert.equal(canReview(leader,'c2',data),false);assert.equal(scopedData(leader,data).devotions.length,0);
assert.deepEqual([...visibleCells({...base,role:'sector_leader'},data)],['c1']);assert.equal(scopedData({...base,role:'pastor'},data).people.length,3);assert.equal(scopedData({...base,role:'pending'},data).people.length,0);
for(const role of ['admin','cell_leader','sector_leader','pastor'])assert.equal(canAccessPanel(role),true);
for(const role of ['disciple','pending'])assert.equal(canAccessPanel(role),false);
console.log('PASS: authorization scopes and management panel restricted to leaders, pastors and administrator.');
// Every role must retain its scope, including accounts without assignments.
const workflow={...data,reports:[{cell:'c1',status:'draft'},{cell:'c1',status:'sent'},{cell:'c2',status:'sent'}]};
assert.equal(scopedData({...base,role:'pastor'},workflow).reports.length,2);
assert.equal(scopedData({...base,role:'cell_leader'},workflow).reports.length,2);
assert.equal(scopedData({...base,role:'sector_leader'},workflow).reports.length,2);
assert.equal(scopedData({...base,role:'admin'},workflow).reports.length,3);
for(const role of ['cell_leader','sector_leader','disciple','pending']){
 const unassigned={...base,role,cell:null,sector:null,person:null};
 assert.equal(visibleCells(unassigned,workflow).size,0);
 assert.equal(scopedData(unassigned,workflow).people.length,0);
 assert.equal(canReview(unassigned,'c1',workflow),false);
}
console.log('PASS: report visibility and unassigned roles preserve access boundaries.');
