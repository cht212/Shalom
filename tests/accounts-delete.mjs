import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import ts from 'typescript';

const require=createRequire(import.meta.url);
function fixture(){
 let actor={id:'admin1',role:'admin'},caller={role:'admin',active:1};
 let target={id:'target',username:'test.user',email:'test@invalid.local',role:'disciple',active:1},total=2,fail=false;
 const committed=[],sqlCalls=[];
 const server={actor:async()=>actor,state:async()=>({data:{}}),json:(value,status=200)=>Response.json(value,{status}),unauth:()=>new Response(null,{status:401}),denied:()=>new Response(null,{status:403}),
  db:()=>({async atomic(operation){
   const writes=[];
   const result=await operation(sql=>{
    let values=[];
    const statement={bind(...args){values=args;return statement},async first(){sqlCalls.push(sql);if(sql.startsWith('SELECT role,active'))return caller;if(sql.startsWith('SELECT a.id'))return target;if(sql.startsWith('SELECT COUNT'))return {total};throw Error('Unexpected query')},async run(){sqlCalls.push(sql);if(fail&&sql.startsWith('DELETE FROM accounts'))throw Error('Mock constraint');writes.push({sql,values});return {meta:{changes:1}}}};
    return statement;
   });
   committed.push(...writes);return result;
  }})};
 const source=readFileSync(resolve('app/api/accounts/route.ts'),'utf8');
 const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const record={exports:{}};
 new Function('require','module','exports',compiled)(name=>name.endsWith('/server')?server:require(name),record,record.exports);
 return {route:record.exports,committed,sqlCalls,setActor(value){actor=value},setCaller(value){caller=value},setTarget(value){target=value},setTotal(value){total=value},setFailure(value){fail=value}};
}
function request(body={id:'target',confirmation:'test.user'},origin='https://shalom.test'){
 return new Request('https://shalom.test/api/accounts',{method:'DELETE',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)});
}
test('only authenticated administrators may delete; self-deletion and cross-origin requests are blocked',async()=>{
 const f=fixture();f.setActor(null);assert.equal((await f.route.DELETE(request())).status,401);
 for(const role of ['disciple','pending','cell_leader','sector_leader','pastor']){f.setActor({id:'u',role});assert.equal((await f.route.DELETE(request())).status,403)}
 f.setActor({id:'admin1',role:'admin'});
 assert.equal((await f.route.DELETE(request({id:'admin1',confirmation:'me'}))).status,400);
 assert.equal((await f.route.DELETE(request(undefined,'https://other.test'))).status,403);
 assert.equal(f.sqlCalls.length,0);
});
test('deletion revalidates access and requires an existing target, exact confirmation and a remaining admin',async()=>{
 const f=fixture();f.setCaller(null);assert.equal((await f.route.DELETE(request())).status,403);
 f.setCaller({role:'admin',active:0});assert.equal((await f.route.DELETE(request())).status,403);
 f.setCaller({role:'admin',active:1});f.setTarget(null);assert.equal((await f.route.DELETE(request())).status,404);
 f.setTarget({id:'target',username:'test.user',role:'admin',active:1});
 assert.equal((await f.route.DELETE(request({id:'target',confirmation:'wrong'}))).status,400);
 f.setTotal(1);assert.equal((await f.route.DELETE(request())).status,409);
 assert.ok(f.sqlCalls[0].startsWith('LOCK TABLE accounts'));
 assert.equal(f.committed.filter(item=>item.sql.startsWith('DELETE')).length,0);
});
test('removal revokes sessions, credentials and invitations atomically while preserving church content',async()=>{
 const f=fixture();assert.equal((await f.route.DELETE(request())).status,200);
 const deleted=f.committed.filter(item=>item.sql.startsWith('DELETE'));
 assert.deepEqual(deleted.map(item=>item.sql),['DELETE FROM sessions WHERE account=?','DELETE FROM credentials WHERE account=?','DELETE FROM invites WHERE created_by=?','DELETE FROM accounts WHERE id=?']);
 for(const item of deleted)assert.deepEqual(item.values,['target']);
 const failure=fixture();failure.setFailure(true);assert.equal((await failure.route.DELETE(request())).status,400);
 assert.equal(failure.committed.length,0);
});
