import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {analyticsAction, type AnalyticsPorts} from './analyticsTransport.ts';
const user='00000000-0000-4000-8000-000000000004';
const session='reg_00000000-0000-4000-8000-000000000001';
const token='a'.repeat(64);
test('opening stores only a hash and gives a separate 256-bit capability',async()=>{
  let stored:unknown;
  const ports:AnalyticsPorts={verifyCaller:async()=>null,rpc:async(name,args)=>{
    assert.equal(name,'open_analytics_capability');stored=args.p_hash;return {data:session,error:null};
  }};
  const result=await analyticsAction({action:'open',kind:'registration',initial:{}},null,ports);
  assert.equal(result.status,200);
  assert.match(String(result.body.token),/^[a-f0-9]{64}$/);
  assert.notEqual(result.body.token,stored);
  assert.notEqual(result.body.token,result.body.session);
});
test('completion uses only the server-verified account',async()=>{
  const result=await analyticsAction({action:'complete',session,token},'test-authorization',{
    verifyCaller:async()=>({id:user,emailConfirmed:true}),rpc:async(name,args)=>{
      assert.equal(name,'complete_analytics_registration');assert.equal(args.p_user,user);
      assert.notEqual(args.p_hash,token);return {data:null,error:null};
    },
  });
  assert.equal(result.status,200);
});
test('anonymous completion never reaches privileged RPC',async()=>{
  let calls=0;
  const result=await analyticsAction({action:'complete',session,token},null,{
    verifyCaller:async()=>null,rpc:async()=>{calls++;return {data:null,error:null};},
  });
  assert.equal(result.status,401);assert.equal(calls,0);
});
test('caller-supplied account id is rejected instead of used',async()=>{
  let calls=0;
  const result=await analyticsAction({action:'complete',session,token,user_id:user},null,{
    verifyCaller:async()=>({id:user,emailConfirmed:true}),rpc:async()=>{calls++;return {data:null,error:null};},
  });
  assert.equal(result.status,400);assert.equal(calls,0);
});
test('capability rejection is not reported as a saved update',async()=>{
  const result=await analyticsAction({action:'update',session,token,patch:{current_step:2}},null,{
    verifyCaller:async()=>null,rpc:async()=>({data:null,error:{code:'42501'}}),
  });
  assert.equal(result.status,403);
});