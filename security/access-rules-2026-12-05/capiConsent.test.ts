import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { hasAdvertisingConsent } from './capiConsent.ts';
const user='00000000-0000-4000-8000-000000000001';
test('receipt RPC true enables advertising only for the requested verified user', async () => {
  assert.equal(await hasAdvertisingConsent({rpc: async (name,args) => {
    assert.equal(name,'has_receipted_advertising_consent'); assert.equal(args.p_user,user);
    return {data:true,error:null};
  }},user),true);
});
test('missing receipt keeps advertising held', async () => {
  assert.equal(await hasAdvertisingConsent({rpc: async()=>({data:false,error:null})},user),false);
});
test('database failure keeps advertising held even when data says true', async () => {
  assert.equal(await hasAdvertisingConsent({rpc: async()=>({data:true,error:{message:'denied'}})},user),false);
});
test('thrown network failure keeps advertising held', async () => {
  assert.equal(await hasAdvertisingConsent({rpc: async()=>{throw new Error('offline');}},user),false);
});
test('invalid account identifier never queries the database', async () => {
  let calls=0;
  assert.equal(await hasAdvertisingConsent({rpc: async()=>{calls++;return {data:true,error:null};}},'not-an-account'),false);
  assert.equal(calls,0);
});