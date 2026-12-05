"""Partner supplement on local synthetic PostgreSQL, never real account data."""
import glob
import os
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).parent
bins = sorted(glob.glob('/nix/store/*postgresql*/bin/initdb'))
if not bins: raise SystemExit('No local PostgreSQL, no production fallback')
BIN = Path(bins[-1]).parent
with tempfile.TemporaryDirectory(prefix='partner-synthetic-', dir='/tmp') as tmp:
    os.chmod(tmp, 0o777)
    def pg(*args):
        return subprocess.run(['setpriv', '--reuid=1000', '--regid=1000', '--clear-groups', *map(str,args)], check=True, capture_output=True, text=True)
    pg(BIN/'initdb','-D',tmp+'/data','-U','postgres')
    pg(BIN/'pg_ctl','-D',tmp+'/data','-o',f'-p 55450 -k {tmp} -c listen_addresses=','-l',tmp+'/log','start')
    def q(sql, allowed=True):
        r = subprocess.run([str(BIN/'psql'),'-h',tmp,'-p','55450','-U','postgres','-d','postgres','-X','-qAt','-v','ON_ERROR_STOP=1','-c',sql], capture_output=True,text=True)
        assert (r.returncode==0)==allowed,r.stderr
        return r.stdout.strip()
    partner = '11111111-1111-4111-8111-111111111111'
    account = '22222222-2222-4222-8222-222222222222'
    def actor(role, sql, allowed=True, gate='on', approved='yes'):
        return q(f"SET ROLE authenticated; SET test.actor='{role}'; SET test.gate='{gate}'; SET test.approved='{approved}'; "+sql,allowed)
    try:
        q(f"""CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
        CREATE FUNCTION public.is_admin_user() RETURNS boolean LANGUAGE sql AS 'SELECT current_setting(''test.actor'',true)=''admin'' AND current_setting(''test.approved'',true)=''yes''';
        CREATE FUNCTION public.is_admin_or_staff() RETURNS boolean LANGUAGE sql AS 'SELECT current_setting(''test.actor'',true) IN (''admin'',''staff'')';
        CREATE FUNCTION public.panel_gate_ok() RETURNS boolean LANGUAGE sql AS 'SELECT current_setting(''test.gate'',true)=''on''';
        CREATE FUNCTION public.staff_hours_ok() RETURNS boolean LANGUAGE sql AS 'SELECT true';
        CREATE FUNCTION public.current_partner_id() RETURNS uuid LANGUAGE sql AS 'SELECT CASE WHEN current_setting(''test.actor'',true)=''partner'' THEN ''{partner}''::uuid END';
        CREATE TABLE public.user_profiles(user_id uuid,email text,role text);
        GRANT ALL ON public.user_profiles TO service_role;
        CREATE TABLE public.partners(id uuid,user_id uuid,updated_at timestamptz);
        GRANT ALL ON public.partners TO authenticated,service_role;
        ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
        CREATE POLICY admin_work ON public.partners FOR ALL TO authenticated USING(public.is_admin_user()) WITH CHECK(public.is_admin_user());
        CREATE TABLE public.partner_commission_payments(id int,partner_id uuid,amount numeric);
        GRANT ALL ON public.partner_commission_payments TO authenticated,service_role;
        ALTER TABLE public.partner_commission_payments ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "Admin manages all payments" ON public.partner_commission_payments FOR ALL TO authenticated USING(public.is_admin_or_staff()) WITH CHECK(public.is_admin_or_staff());
        CREATE POLICY "Partner sees own payments" ON public.partner_commission_payments FOR SELECT TO authenticated USING(partner_id=public.current_partner_id());
        CREATE POLICY panel_gate_required ON public.partner_commission_payments AS RESTRICTIVE FOR ALL TO authenticated USING(public.panel_gate_ok()) WITH CHECK(public.panel_gate_ok());
        INSERT INTO public.partners VALUES('{partner}',null,now());
        INSERT INTO public.user_profiles VALUES('{account}','partner@example.invalid','partner');
        INSERT INTO public.partner_commission_payments VALUES(1,'{partner}',100),(2,'33333333-3333-4333-8333-333333333333',150);""")
        q((ROOT/'partner-supplement.sql').read_text())
        actor('staff',f"INSERT INTO public.partner_commission_payments VALUES(3,'{partner}',999)",False)
        actor('staff','UPDATE public.partner_commission_payments SET amount=999 WHERE id=1')
        assert q('SELECT amount FROM public.partner_commission_payments WHERE id=1')=='100'
        actor('staff','DELETE FROM public.partner_commission_payments WHERE id=1')
        assert q('SELECT count(*) FROM public.partner_commission_payments')=='2'
        actor('admin','UPDATE public.partner_commission_payments SET amount=200 WHERE id=1')
        assert q('SELECT amount FROM public.partner_commission_payments WHERE id=1')=='200'
        assert actor('partner','SELECT count(*) FROM public.partner_commission_payments')=='1'
        assert actor('partner','SELECT count(*) FROM public.partner_commission_payments',gate='off')=='0'
        link = f"SELECT public.link_partner_user('{partner}','partner@example.invalid')"
        actor('staff',link,False)
        actor('admin',link,False,gate='off')
        actor('admin',link,False,approved='no')
        q('SET ROLE anon; '+link,False)
        assert actor('admin',link)=='t'
        assert q('SELECT user_id FROM public.partners')==account
        print('PASS: staff insert/update/delete denied; admin payment edit; partner own-only read; panel read gate; staff/unapproved/gateless/anon link denied; gated admin link (11 checks).')
    finally:
        pg(BIN/'pg_ctl','-D',tmp+'/data','stop','-m','immediate')