"""Synthetic PostgreSQL only: Unix socket, no production environment or data."""
import glob,os,pathlib,subprocess,tempfile
ROOT=pathlib.Path(__file__).parent
bins=sorted(glob.glob('/nix/store/*postgresql*/bin/initdb'))
if not bins:raise SystemExit('Local PostgreSQL unavailable; no production fallback')
BIN=pathlib.Path(bins[-1]).parent
with tempfile.TemporaryDirectory(prefix='staff-permissions-') as tmp:
 os.chmod(tmp,0o777)
 def pg(*args):return subprocess.run(['setpriv','--reuid=1000','--regid=1000','--clear-groups',*map(str,args)],check=True,capture_output=True,text=True)
 pg(BIN/'initdb','-D',tmp+'/data','-U','postgres')
 pg(BIN/'pg_ctl','-D',tmp+'/data','-o',f'-p 55448 -k {tmp} -c listen_addresses=','-l',tmp+'/log','start')
 def q(sql,ok=True):
  r=subprocess.run([str(BIN/'psql'),'-h',tmp,'-p','55448','-U','postgres','-X','-qAt','-v','ON_ERROR_STOP=1','-c',sql],capture_output=True,text=True)
  assert (r.returncode==0)==ok,r.stderr
  return r.stdout.strip()
 try:
  q("""CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
  CREATE SCHEMA auth; GRANT USAGE ON SCHEMA auth TO authenticated,service_role;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS 'SELECT nullif(current_setting(''test.uid'',true),'''')::uuid';
  CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql AS 'SELECT current_setting(''role'',true)';
  CREATE FUNCTION public.is_admin_user() RETURNS boolean LANGUAGE sql AS 'SELECT current_setting(''test.actor'',true)=''admin''';
  CREATE TABLE public.partners(id int,user_id uuid,name text); CREATE TABLE public.partner_referrals(id int,partner_id int,commission_amount numeric);
  CREATE TABLE public.automatic_orders(id int,amount numeric,notes text);
  GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated,service_role;
  ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY; ALTER TABLE public.partner_referrals ENABLE ROW LEVEL SECURITY; ALTER TABLE public.automatic_orders ENABLE ROW LEVEL SECURITY;
  CREATE POLICY "Admin manages all partners" ON public.partners FOR ALL TO authenticated USING(true) WITH CHECK(true);
  CREATE POLICY "Admin manages all referrals" ON public.partner_referrals FOR ALL TO authenticated USING(true) WITH CHECK(true);
  CREATE POLICY own_partner ON public.partners FOR SELECT TO authenticated USING(user_id=auth.uid());
  CREATE POLICY own_referral ON public.partner_referrals FOR SELECT TO authenticated USING(partner_id=1 AND current_setting('test.actor',true)='partner');
  CREATE POLICY billing_work ON public.automatic_orders FOR ALL TO authenticated USING(true) WITH CHECK(true);
  INSERT INTO public.partners VALUES(1,'11111111-1111-4111-8111-111111111111','Fixture');
  INSERT INTO public.partner_referrals VALUES(1,1,100);
  INSERT INTO public.automatic_orders VALUES(1,5000,'Fixture');""")
  q((ROOT/'permissions.sql').read_text())
  def actor(role,sql,ok=True):return q("SET ROLE authenticated; SET test.uid='11111111-1111-4111-8111-111111111111'; SET test.actor='"+role+"'; "+sql,ok)
  actor('staff',"INSERT INTO public.partners VALUES(2,null,'forbidden')",False)
  actor('staff',"INSERT INTO public.partner_referrals VALUES(2,1,500)",False)
  actor('staff','UPDATE public.partner_referrals SET commission_amount=999 WHERE id=1')
  assert q('SELECT commission_amount FROM public.partner_referrals WHERE id=1')=='100'
  actor('admin',"UPDATE public.partners SET name='Admin edit' WHERE id=1; UPDATE public.partner_referrals SET commission_amount=150 WHERE id=1")
  assert q('SELECT commission_amount FROM public.partner_referrals WHERE id=1')=='150'
  assert actor('partner','SELECT count(*) FROM public.partners')=='1'
  assert actor('partner','SELECT count(*) FROM public.partner_referrals')=='1'
  actor('staff','UPDATE public.automatic_orders SET amount=1 WHERE id=1',False)
  actor('staff',"UPDATE public.automatic_orders SET notes='Allowed note' WHERE id=1")
  assert q('SELECT amount FROM public.automatic_orders')=='5000'
  assert q('SELECT notes FROM public.automatic_orders')=='Allowed note'
  actor('admin','UPDATE public.automatic_orders SET amount=4000 WHERE id=1')
  assert q('SELECT amount FROM public.automatic_orders')=='4000'
  q('SET ROLE service_role; UPDATE public.automatic_orders SET amount=3600 WHERE id=1')
  assert q('SELECT amount FROM public.automatic_orders')=='3600'
  print('PASS: staff partner creation/referral creation/commission update blocked; admin edits allowed; partner own read preserved; staff amount blocked; staff notes preserved; admin and service billing allowed (10 rules).')
 finally:pg(BIN/'pg_ctl','-D',tmp+'/data','stop','-m','immediate')
