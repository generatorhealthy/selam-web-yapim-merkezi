"""Synthetic PostgreSQL acceptance. Fixed Unix socket, no production credentials."""
from pathlib import Path
import os
import subprocess
import uuid

ROOT = Path(__file__).parent
DB = 'access_' + uuid.uuid4().hex
ENV = {'PATH': os.environ['PATH'], 'HOME': '/tmp'}
BASE = ['psql', '-h', '/tmp/access-rules-pg/socket', '-p', '55453', '-U', 'postgres', '-X', '-v', 'ON_ERROR_STOP=1', '-At']
passes = 0

def sql(query, ok=True, database=None):
    result = subprocess.run(BASE + ['-d', database or DB, '-c', query], env=ENV, text=True, capture_output=True)
    if ok and result.returncode:
        raise AssertionError(result.stderr)
    if not ok and not result.returncode:
        raise AssertionError('Unexpected success: ' + query)
    return result.stdout.strip().splitlines()[-1] if result.stdout.strip() else ''

def passed(name):
    global passes
    passes += 1
    print('PASS', name)

def role(name, query, user=None):
    return "SET ROLE " + name + ";" + ("SET request.jwt.claim.sub='" + user + "';" if user else '') + query

U = '00000000-0000-4000-8000-000000000004'
OTHER = '00000000-0000-4000-8000-000000000005'
ADMIN = '00000000-0000-4000-8000-000000000001'
SPECIALIST = '00000000-0000-4000-8000-000000000002'
HASH = 'a' * 64

def run():
    sql("DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='anon') THEN CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS; END IF; END $$;", database='postgres')
    sql('CREATE DATABASE ' + DB, database='postgres')
    assert sql('SELECT inet_server_addr() IS NULL') == 't'
    sql('''
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
CREATE FUNCTION auth.role() RETURNS text LANGUAGE sql AS $$SELECT current_setting('role',true)$$;
CREATE TABLE auth.users(id uuid PRIMARY KEY,email text,email_confirmed_at timestamptz);
CREATE FUNCTION public.is_admin_user() RETURNS boolean LANGUAGE sql AS $$SELECT coalesce(auth.uid()='00000000-0000-4000-8000-000000000001'::uuid,false)$$;
CREATE FUNCTION public.is_admin_or_staff_user() RETURNS boolean LANGUAGE sql AS $$SELECT public.is_admin_user()$$;
CREATE FUNCTION public.staff_hours_ok() RETURNS boolean LANGUAGE sql AS $$SELECT coalesce(nullif(current_setting('fixture.hours',true),'')::boolean,true)$$;
CREATE FUNCTION public.panel_gate_ok() RETURNS boolean LANGUAGE sql AS $$SELECT coalesce(nullif(current_setting('fixture.gate',true),'')::boolean,true)$$;
GRANT USAGE ON SCHEMA public,auth TO anon,authenticated,service_role;
CREATE TABLE public.user_consent_logs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid,email text,consent_type text NOT NULL,consent_version text DEFAULT 'test-v1',accepted boolean NOT NULL,ip_address text,user_agent text,document_hash text,source text,metadata jsonb DEFAULT '{}',accepted_at timestamptz DEFAULT now());
GRANT ALL ON public.user_consent_logs TO anon,authenticated,service_role;
ALTER TABLE public.user_consent_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can insert consent logs" ON public.user_consent_logs FOR INSERT TO anon,authenticated WITH CHECK(true);
CREATE TABLE public.specialist_applications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),name text,email text,status text DEFAULT 'yeni',notes text,handled_by text,handled_by_user_id uuid,created_at timestamptz DEFAULT now(),updated_at timestamptz DEFAULT now());
GRANT ALL ON public.specialist_applications TO anon,authenticated,service_role;
ALTER TABLE public.specialist_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit applications" ON public.specialist_applications FOR INSERT TO anon,authenticated WITH CHECK(true);
CREATE TABLE public.career_applications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),full_name text,email text,status text DEFAULT 'new',admin_notes text,created_at timestamptz DEFAULT now(),updated_at timestamptz DEFAULT now());
GRANT ALL ON public.career_applications TO anon,authenticated,service_role;
ALTER TABLE public.career_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit career applications" ON public.career_applications FOR INSERT TO anon,authenticated WITH CHECK(true);
CREATE TABLE public.registration_analytics(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),session_id text,visitor_id text,referrer text,utm_source text,utm_medium text,utm_campaign text,utm_content text,utm_term text,landing_url text,user_agent text,device_type text,current_step int DEFAULT 1,max_step_reached int DEFAULT 1,completed boolean DEFAULT false,step_timestamps jsonb,click_events jsonb,time_on_page int,last_activity_at timestamptz,left_at timestamptz,specialist_user_id uuid,specialist_email text);
GRANT ALL ON public.registration_analytics TO anon,authenticated,service_role;
ALTER TABLE public.registration_analytics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can insert registration analytics" ON public.registration_analytics FOR INSERT WITH CHECK(true);
CREATE POLICY "Update recent session analytics" ON public.registration_analytics FOR UPDATE USING(true) WITH CHECK(true);
CREATE TABLE public.website_analytics(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),session_id text,page_url text,referrer text,user_agent text,last_active timestamptz DEFAULT now());
GRANT ALL ON public.website_analytics TO anon,authenticated,service_role;
ALTER TABLE public.website_analytics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow analytics tracking inserts" ON public.website_analytics FOR INSERT WITH CHECK(true);
CREATE POLICY "Session analytics update" ON public.website_analytics FOR UPDATE USING(true) WITH CHECK(true);
CREATE FUNCTION public.update_registration_analytics(text,integer,jsonb,jsonb,integer,boolean,boolean) RETURNS void LANGUAGE sql AS $$SELECT$$;
CREATE FUNCTION public.attach_signup_identity_to_analytics(text,uuid,text,text) RETURNS void LANGUAGE sql AS $$SELECT$$;
CREATE TABLE public.specialists(id uuid PRIMARY KEY,user_id uuid,email text);
GRANT SELECT ON public.specialists TO anon,authenticated,service_role;
CREATE TABLE public.orders(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),customer_email text,package_type text DEFAULT 'kayit-linki',package_name text DEFAULT 'synthetic',amount numeric DEFAULT 5000,payment_method text DEFAULT 'bank_transfer',status text DEFAULT 'pending',approved_at timestamptz,approved_by uuid,payment_transaction_id text,subscription_reference_code text,iyzico_customer_reference_code text,payment_status text,invoice_sent boolean DEFAULT false,invoice_number text,invoice_date timestamptz,deleted_at timestamptz,is_first_order boolean DEFAULT true,subscription_month int DEFAULT 1,parent_order_id uuid);
GRANT ALL ON public.orders TO anon,authenticated,service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can create orders" ON public.orders FOR INSERT TO anon,authenticated WITH CHECK(true);
CREATE TABLE public.appointments(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),specialist_id uuid,patient_user_id uuid,status text DEFAULT 'pending',created_by_specialist boolean DEFAULT false,admin_review_required boolean DEFAULT false,admin_released_at timestamptz,admin_released_by uuid);
GRANT ALL ON public.appointments TO anon,authenticated,service_role;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can create appointments" ON public.appointments FOR INSERT TO anon,authenticated WITH CHECK(true);
''')
    sql(f"INSERT INTO auth.users VALUES('{U}','synthetic@example.invalid',now()),('{OTHER}','other@example.invalid',now()); INSERT INTO specialists VALUES('{SPECIALIST}','{SPECIALIST}','specialist@example.invalid');")
    sql((ROOT / 'existing-guards.sql').read_text())
    sql('''CREATE TRIGGER a00 BEFORE INSERT ON appointments FOR EACH ROW EXECUTE FUNCTION guard_appointment_insert_decision();
CREATE TRIGGER a01 BEFORE INSERT ON appointments FOR EACH ROW EXECUTE FUNCTION guard_appointment_admin_review();
CREATE TRIGGER guard_confirmed_offer_price BEFORE INSERT ON orders FOR EACH ROW EXECUTE FUNCTION guard_confirmed_offer_price();
CREATE TRIGGER payment_guard BEFORE INSERT ON orders FOR EACH ROW EXECUTE FUNCTION guard_payment_client_writes();''')
    for name in ['01-consent.sql','02-applications.sql','03-analytics.sql','04-order-appointment-policies.sql']:
        sql((ROOT / name).read_text())

    # Consent: preserve unverified legacy rows, never trust their source/identity.
    sql(role('anon', f"INSERT INTO user_consent_logs(user_id,email,consent_type,accepted,source,document_hash,metadata) VALUES('{U}','fake@example.invalid','marketing_etk',true,'record_consent','{HASH}','{{\"verification_method\":\"server_getUser\"}}');"))
    assert sql("SELECT user_id IS NULL AND source='legacy_unverified' AND document_hash IS NULL FROM user_consent_logs LIMIT 1") == 't'
    passed('anonymous forged identity/source is downgraded without losing legacy declaration')
    assert sql(role('service_role',f"SELECT has_receipted_advertising_consent('{U}')")) == 'f'
    passed('forged source label cannot enable advertising')
    sql(role('anon',f"INSERT INTO user_consent_logs(user_id,consent_type,accepted,source) VALUES('{U}','advertising',true,'record_consent')"),False)
    passed('public advertising consent insertion is rejected')
    sql(role('authenticated',f"INSERT INTO user_consent_logs(user_id,consent_type,accepted) VALUES('{OTHER}','advertising',true)",U),False)
    passed('authenticated declaration cannot name another account')
    sql(role('authenticated',"INSERT INTO user_consent_logs(email,consent_type,accepted) VALUES('fake@example.invalid','disclosure',true)",U))
    assert sql(f"SELECT email='synthetic@example.invalid' FROM user_consent_logs WHERE user_id='{U}'")=='t'
    passed('authenticated legacy declaration uses server account email')
    def receipt(accepted):
        sql(role('service_role',f"INSERT INTO user_consent_logs(user_id,email,consent_type,accepted,source,document_hash,metadata) VALUES('{U}','synthetic@example.invalid','advertising',{accepted},'record_consent','{HASH}','{{\"verification_method\":\"server_getUser\"}}')"))
    receipt('true')
    assert sql(role('service_role',f"SELECT has_receipted_advertising_consent('{U}')"))=='t'
    passed('confirmed server event creates atomic receipt and enables advertising')
    receipt('false')
    assert sql(role('service_role',f"SELECT has_receipted_advertising_consent('{U}')"))=='f'
    passed('verified withdrawal overrides verified grant')
    sql(role('service_role',"UPDATE user_consent_logs SET accepted=true WHERE id IN(SELECT log_id FROM consent_write_receipts)"),False)
    passed('verified consent evidence cannot be rewritten')
    sql(role('anon',"SELECT * FROM consent_write_receipts"),False)
    sql(role('authenticated',f"SELECT has_receipted_advertising_consent('{U}')",U),False)
    passed('clients cannot read receipts or execute privileged consent RPC')

    sql(role('anon',"INSERT INTO specialist_applications(name,email) VALUES('synthetic','synthetic@example.invalid')"))
    passed('ordinary public specialist application is preserved')
    sql(role('anon',"INSERT INTO specialist_applications(name,status) VALUES('synthetic','approved')"),False)
    passed('specialist application cannot start approved')
    sql(role('anon',"INSERT INTO specialist_applications(name,notes) VALUES('synthetic','fake admin note')"),False)
    passed('specialist applicant cannot set management note')
    sql(role('anon',"INSERT INTO career_applications(full_name,email) VALUES('synthetic','synthetic@example.invalid')"))
    passed('ordinary public career application is preserved')
    sql(role('anon',"INSERT INTO career_applications(full_name,status) VALUES('synthetic','approved')"),False)
    passed('career application cannot start approved')
    sql(role('anon',"INSERT INTO career_applications(full_name,admin_notes) VALUES('synthetic','fake note')"),False)
    passed('career applicant cannot set management note')
    sql(role('authenticated',"INSERT INTO specialist_applications(name,status,notes) VALUES('synthetic','approved','authorized note')",ADMIN))
    passed('authorized panel application creation is preserved')

    def open_session(kind,hash_value=HASH):
        initial='{}' if kind=='registration' else '{"page_url":"/synthetic"}'
        return sql(role('service_role',f"SELECT open_analytics_capability('{kind}','{hash_value}','{initial}')"))
    reg=open_session('registration'); other=open_session('registration','b'*64); web=open_session('website')
    sql(role('anon',f"SELECT open_analytics_capability('registration','{HASH}','{{}}')"),False)
    passed('analytics opening is service-only')
    sql(role('anon',"INSERT INTO registration_analytics(session_id) VALUES('fake')"),False)
    sql(role('authenticated',"UPDATE website_analytics SET page_url='/fake'",U),False)
    passed('legacy direct analytics write paths are closed at coordinated cutover')
    sql(role('service_role',f"SELECT update_analytics_capability('{other}','{HASH}','{{\"current_step\":2}}')"),False)
    passed('one session capability cannot update another session')
    assert sql(role('service_role',f"SELECT update_analytics_capability('{reg}','{HASH}','{{\"current_step\":3,\"time_on_page\":20}}')"))=='t'
    assert sql(f"SELECT current_step=3 AND time_on_page=20 AND NOT completed FROM registration_analytics WHERE session_id='{reg}'")=='t'
    passed('valid registration heartbeat updates only its own row')
    sql(role('service_role',f"SELECT update_analytics_capability('{reg}','{HASH}','{{\"completed\":true}}')"),False)
    passed('caller cannot report server-verified completion')
    sql(role('service_role',f"SELECT update_analytics_capability('{reg}','{HASH}','{{\"specialist_user_id\":\"{OTHER}\"}}')"),False)
    passed('caller cannot attach an arbitrary account')
    sql(role('service_role',f"SELECT complete_analytics_registration('{reg}','{HASH}','{U}')"))
    assert sql(f"SELECT completed AND specialist_user_id='{U}' FROM registration_analytics WHERE session_id='{reg}'")=='t'
    passed('server completion binds verified account')
    sql(role('service_role',f"SELECT complete_analytics_registration('{reg}','{HASH}','{OTHER}')"),False)
    passed('completed registration cannot be rebound to another account')
    assert sql(role('service_role',f"SELECT update_analytics_capability('{web}','{HASH}','{{\"page_url\":\"/synthetic-next\"}}')"))=='t'
    assert sql(f"SELECT page_url='/synthetic-next' FROM website_analytics WHERE session_id='{web}'")=='t'
    passed('valid website capability preserves page visits')
    sql(f"UPDATE analytics_write_capabilities SET expires_at=now()-interval '1 second' WHERE session_id='{web}'")
    sql(role('service_role',f"SELECT update_analytics_capability('{web}','{HASH}','{{}}')"),False)
    passed('expired analytics capability is refused')

    sql(role('anon',"INSERT INTO orders(customer_email) VALUES('synthetic@example.invalid')"))
    passed('public pending order at existing 5000 TL price still works')
    sql(role('anon',"INSERT INTO orders(customer_email,status) VALUES('synthetic@example.invalid','approved')"),False)
    passed('visitor cannot create approved order')
    sql(role('anon',"INSERT INTO orders(customer_email,invoice_date) VALUES('synthetic@example.invalid',now())"),False)
    passed('visitor cannot fake invoice evidence')
    sql(role('anon',"INSERT INTO orders(customer_email,amount) VALUES('synthetic@example.invalid',1)"),False)
    passed('existing server package price check remains enforced')
    sql(role('anon',f"INSERT INTO appointments(specialist_id) VALUES('{SPECIALIST}')"))
    assert sql('SELECT admin_review_required AND status=\'pending\' FROM appointments LIMIT 1')=='t'
    passed('public pending appointment retains server admin-review stamp')
    sql(role('anon',f"INSERT INTO appointments(specialist_id,status) VALUES('{SPECIALIST}','confirmed')"),False)
    passed('visitor cannot create confirmed appointment')
    sql(role('anon',f"INSERT INTO appointments(specialist_id,patient_user_id) VALUES('{SPECIALIST}','{OTHER}')"),False)
    passed('visitor cannot bind appointment to another patient account')
    sql(role('authenticated',f"INSERT INTO appointments(specialist_id,created_by_specialist,status) VALUES('{SPECIALIST}',true,'confirmed')",SPECIALIST))
    passed('owning specialist panel booking remains supported')
    sql('''CREATE POLICY staff_working_hours_only ON specialist_applications AS RESTRICTIVE FOR ALL TO authenticated USING(staff_hours_ok()) WITH CHECK(staff_hours_ok());
CREATE POLICY panel_gate_required ON specialist_applications AS RESTRICTIVE FOR ALL TO authenticated USING(panel_gate_ok()) WITH CHECK(panel_gate_ok());''')
    sql(role('authenticated',"SET fixture.hours='false'; INSERT INTO specialist_applications(name) VALUES('synthetic')",ADMIN),False)
    passed('existing restrictive hours policy still overrides permissive INSERT')
    sql(role('authenticated',"SET fixture.gate='false'; INSERT INTO specialist_applications(name) VALUES('synthetic')",ADMIN),False)
    passed('existing restrictive panel policy still overrides permissive INSERT')
    print(f'{passes} synthetic PostgreSQL checks passed; no production requests made.')

try:
    run()
finally:
    sql('DROP DATABASE IF EXISTS ' + DB, database='postgres')