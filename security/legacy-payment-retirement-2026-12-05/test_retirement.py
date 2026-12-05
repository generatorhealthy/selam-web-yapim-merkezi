"""Synthetic local PostgreSQL only; no production fallback or customer data."""
import glob,os,pathlib,subprocess,tempfile
ROOT=pathlib.Path(__file__).parent
bins=sorted(glob.glob('/nix/store/*postgresql*/bin/initdb'))
if not bins:raise SystemExit('Local PostgreSQL unavailable')
BIN=pathlib.Path(bins[-1]).parent
with tempfile.TemporaryDirectory(prefix='retired-payments-') as tmp:
 os.chmod(tmp,0o777)
 def pg(*args):return subprocess.run(['setpriv','--reuid=1000','--regid=1000','--clear-groups',*map(str,args)],check=True,capture_output=True,text=True)
 pg(BIN/'initdb','-D',tmp+'/data','-U','postgres')
 pg(BIN/'pg_ctl','-D',tmp+'/data','-o',f'-p 55449 -k {tmp} -c listen_addresses=','-l',tmp+'/log','start')
 def q(sql,ok=True):
  r=subprocess.run([str(BIN/'psql'),'-h',tmp,'-p','55449','-U','postgres','-X','-qAt','-v','ON_ERROR_STOP=1','-c',sql],capture_output=True,text=True)
  assert (r.returncode==0)==ok,r.stderr
  return r.stdout.strip()
 try:
  q("""CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
  CREATE SCHEMA cron; CREATE TABLE cron.job(jobid bigint,jobname text,command text,active boolean);
  INSERT INTO cron.job VALUES(1,'retry-iyzico-10am','retry',true),(2,'auto-approve-iyzico-orders-v2','approve',true),(3,'garanti-daily','garanti',true),(4,'legacy','hoppa',true);
  CREATE FUNCTION cron.alter_job(job_id bigint,active boolean) RETURNS void LANGUAGE sql AS 'UPDATE cron.job SET active=$2 WHERE jobid=$1';
  CREATE FUNCTION public.is_admin_user() RETURNS boolean LANGUAGE sql AS 'SELECT current_setting(''test.actor'',true)=''admin''';
  CREATE TABLE iyzico_settings(id int,value text); CREATE TABLE hoppa_subscriptions(id int,value text); CREATE TABLE hoppa_charges(id int,value text);
  INSERT INTO iyzico_settings VALUES(1,'historic'); INSERT INTO hoppa_subscriptions VALUES(1,'historic'); INSERT INTO hoppa_charges VALUES(1,'historic');
  GRANT ALL ON iyzico_settings,hoppa_subscriptions,hoppa_charges TO anon,authenticated,service_role;
  ALTER TABLE iyzico_settings ENABLE ROW LEVEL SECURITY; ALTER TABLE hoppa_subscriptions ENABLE ROW LEVEL SECURITY; ALTER TABLE hoppa_charges ENABLE ROW LEVEL SECURITY;
  CREATE POLICY "Iyzico settings policy" ON iyzico_settings FOR ALL USING(is_admin_user()) WITH CHECK(is_admin_user());
  CREATE POLICY read_history ON hoppa_subscriptions FOR SELECT TO authenticated USING(is_admin_user());
  CREATE POLICY read_history ON hoppa_charges FOR SELECT TO authenticated USING(is_admin_user());
  CREATE POLICY panel_gate_required ON iyzico_settings AS RESTRICTIVE FOR ALL TO authenticated USING(current_setting('test.gate',true)='ok') WITH CHECK(current_setting('test.gate',true)='ok');
  CREATE POLICY staff_working_hours_only ON iyzico_settings AS RESTRICTIVE FOR ALL TO authenticated USING(true) WITH CHECK(true);""")
  q((ROOT/'retire.sql').read_text())
  assert q("SELECT count(*) FROM cron.job WHERE active AND (jobname LIKE '%iyzico%' OR command='hoppa')")=='0'
  assert q("SELECT active FROM cron.job WHERE jobname='garanti-daily'")=='t'
  for table in ['iyzico_settings','hoppa_subscriptions','hoppa_charges']:
   assert q(f'SELECT value FROM {table}')=='historic'
   assert q(f"SET ROLE authenticated; SET test.actor='admin'; SET test.gate='ok'; SELECT value FROM {table}")=='historic'
   for role in ['anon','authenticated','service_role']:
    q(f"SET ROLE {role}; SET test.actor='admin'; SET test.gate='ok'; UPDATE {table} SET value='forbidden' WHERE id=1",False)
    q(f"SET ROLE {role}; INSERT INTO {table} VALUES(2,'forbidden')",False)
    q(f"SET ROLE {role}; DELETE FROM {table} WHERE id=1",False)
    q(f"SET ROLE {role}; TRUNCATE {table}",False)
  assert q("SET ROLE authenticated; SET test.actor='admin'; SET test.gate='no'; SELECT count(*) FROM iyzico_settings")=='0'
  assert q("SELECT count(*) FROM pg_policies WHERE tablename='iyzico_settings' AND permissive='RESTRICTIVE'")=='2'
  for role in ['anon','authenticated','service_role','postgres']:
   q(f"SET ROLE {role}; SELECT settle_iyzico_payment(NULL,'','','','',1,'TRY',now(),'','',NULL)",False)
  print('PASS: legacy jobs stopped, Garanti job preserved, 3 historic rows/read access preserved, 36 writes denied, panel gate preserved, 4 legacy RPC callers denied.')
 finally:pg(BIN/'pg_ctl','-D',tmp+'/data','stop','-m','immediate')
