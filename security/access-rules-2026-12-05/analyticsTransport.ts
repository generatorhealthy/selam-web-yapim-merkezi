// Pure, injected transport candidate; no deployed handler, network or environment reads.
type Result = { data: unknown; error: unknown };
type Caller = { id: string; emailConfirmed: boolean };
export type AnalyticsPorts = {
  rpc(name: string, args: Record<string, unknown>): Promise<Result>;
  verifyCaller(authorization: string | null): Promise<Caller | null>;
};
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
async function hash(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2,'0')).join('');
}
export async function analyticsAction(raw: unknown, authorization: string | null, ports: AnalyticsPorts) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { status:400, body:{error:'invalid_request'} };
  const input=raw as Record<string,unknown>;
  const allowed=input.action==='open' ? ['action','kind','initial'] : ['action','session','token','patch'];
  if (Object.keys(input).some(key => !allowed.includes(key))) return {status:400,body:{error:'unexpected_field'}};
  try {
    if (input.action==='open') {
      if (!['registration','website'].includes(String(input.kind))) return {status:400,body:{error:'invalid_kind'}};
      const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),byte=>byte.toString(16).padStart(2,'0')).join('');
      const result=await ports.rpc('open_analytics_capability',{p_kind:input.kind,p_hash:await hash(token),p_initial:input.initial});
      if (result.error || typeof result.data!=='string') return {status:400,body:{error:'analytics_open_failed'}};
      return {status:200,body:{session:result.data,token}};
    }
    if (!['update','complete'].includes(String(input.action)) || typeof input.session!=='string'
      || !/^(reg_|session_)[0-9a-f-]{36}$/i.test(input.session) || typeof input.token!=='string' || !/^[a-f0-9]{64}$/.test(input.token)) {
      return {status:400,body:{error:'invalid_request'}};
    }
    const digest=await hash(input.token);
    if (input.action==='complete') {
      const caller=await ports.verifyCaller(authorization);
      if (!caller?.emailConfirmed || !uuidPattern.test(caller.id)) return {status:401,body:{error:'verified_account_required'}};
      const result=await ports.rpc('complete_analytics_registration',{p_session:input.session,p_hash:digest,p_user:caller.id});
      return result.error ? {status:403,body:{error:'analytics_denied'}} : {status:200,body:{ok:true}};
    }
    const result=await ports.rpc('update_analytics_capability',{p_session:input.session,p_hash:digest,p_patch:input.patch});
    return result.error || result.data!==true ? {status:403,body:{error:'analytics_denied'}} : {status:200,body:{ok:true}};
  } catch { return {status:503,body:{error:'analytics_unavailable'}}; }
}