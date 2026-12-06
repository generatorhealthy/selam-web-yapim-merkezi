"""Synthetic PostgreSQL only; no production credentials or SMS transport."""
import glob, os, pathlib, subprocess, tempfile
ROOT = pathlib.Path(__file__).parent
bins = sorted(glob.glob('/nix/store/*postgresql*/bin/initdb'))
assert bins, 'Local PostgreSQL tools missing'
BIN = pathlib.Path(bins[-1]).parent
with tempfile.TemporaryDirectory(prefix='question-notifications-') as tmp:
 os.chmod(tmp, 0o777)
 def pg(*args):
  return subprocess.run(['setpriv','--reuid=1000','--regid=1000','--clear-groups',*[str(a) for a in args]],check=True,capture_output=True,text=True)
 pg(BIN/'initdb','-D',tmp+'/data','-U','postgres')
 pg(BIN/'pg_ctl','-D',tmp+'/data','-o',f'-p 55453 -k {tmp}','-l',tmp+'/log','start')
 def q(sql, good=True):
  r=subprocess.run([str(BIN/'psql'),'-h',tmp,'-p','55453','-U','postgres','-X','-qAt','-v','ON_ERROR_STOP=1','-c',sql],capture_output=True,text=True)
  if good: assert r.returncode==0,r.stderr
  return r.stdout.strip() if good else r.returncode
 owner='11111111-1111-4111-8111-111111111111'
 other='22222222-2222-4222-8222-222222222222'
 admin='33333333-3333-4333-8333-333333333333'
 spec='44444444-4444-4444-8444-444444444444'
 question='55555555-5555-4555-8555-555555555555'
 def session(uid,extra=''): return f"SET ROLE authenticated; SET request.jwt.claim.sub='{uid}'; {extra}"
 try:
  q('''CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
  CREATE SCHEMA auth; GRANT USAGE ON SCHEMA auth TO authenticated;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon,authenticated;
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
  CREATE FUNCTION public.is_admin_or_staff() RETURNS boolean LANGUAGE sql AS $$ SELECT current_setting('request.jwt.claim.sub',true)='33333333-3333-4333-8333-333333333333' $$;
  CREATE FUNCTION public.panel_gate_ok() RETURNS boolean LANGUAGE sql AS $$ SELECT coalesce(current_setting('test.gate',true),'open') <> 'closed' $$;
  CREATE FUNCTION public.staff_hours_ok() RETURNS boolean LANGUAGE sql AS $$ SELECT coalesce(current_setting('test.hours',true),'open') <> 'closed' $$;
  CREATE TABLE public.specialists(id uuid PRIMARY KEY,user_id uuid,phone text,is_active boolean,profile_only boolean DEFAULT false);
  CREATE TABLE public.specialist_questions(id uuid PRIMARY KEY,specialist_id uuid,question text,asker_name text,status text DEFAULT 'pending');
  CREATE TABLE public.scheduled_sms(id uuid PRIMARY KEY,phone text,message text,scheduled_at timestamptz,status text DEFAULT 'pending');
  GRANT SELECT ON specialists,specialist_questions TO authenticated;
  GRANT UPDATE(status) ON specialist_questions TO authenticated;
  ''')
  q(f"INSERT INTO specialists VALUES('{spec}','{owner}','05000000000',true,false); INSERT INTO specialist_questions(id,specialist_id,question,asker_name) VALUES('{question}','{spec}','SECRET_QUESTION_CONTENT','SECRET_PATIENT_NAME');")
  q(ROOT.joinpath('release.sql').read_text())
  assert q('SELECT count(*) FROM scheduled_sms')=='0'
  q(session(admin)+f"UPDATE specialist_questions SET status='rejected' WHERE id='{question}';")
  assert q('SELECT count(*) FROM scheduled_sms')=='0'
  print('PASS pending/rejected questions create no SMS or notice')
  assert q(session(owner)+f"UPDATE specialist_questions SET status='approved' WHERE id='{question}';",False)!=0
  assert q(session(admin,"SET test.gate='closed';")+f"UPDATE specialist_questions SET status='approved' WHERE id='{question}';",False)!=0
  assert q(session(admin,"SET test.hours='closed';")+f"UPDATE specialist_questions SET status='approved' WHERE id='{question}';",False)!=0
  print('PASS unauthorized approval, closed panel gate and staff hours rejected')
  q(session(admin)+f"UPDATE specialist_questions SET status='approved' WHERE id='{question}';")
  assert q('SELECT count(*) FROM scheduled_sms')=='1'
  assert q('SELECT count(*) FROM specialist_question_notifications')=='1'
  assert q("SELECT count(*) FROM scheduled_sms WHERE phone='05000000000' AND status='pending' AND scheduled_at<=now()")=='1'
  assert q("SELECT count(*) FROM scheduled_sms WHERE message LIKE '%SECRET_%'")=='0'
  assert q("SELECT count(*) FROM information_schema.columns WHERE table_name='specialist_question_notifications' AND column_name IN ('question','phone','asker_name','asker_phone')")=='0'
  print('PASS approved question atomically queues correct specialist SMS and metadata-only notice; no patient content')
  q(session(admin)+f"UPDATE specialist_questions SET status='approved' WHERE id='{question}'; UPDATE specialist_questions SET status='rejected' WHERE id='{question}'; UPDATE specialist_questions SET status='approved' WHERE id='{question}';")
  assert q('SELECT count(*) FROM scheduled_sms')=='1'
  print('PASS repeated approval and reject/reapprove do not enqueue a second SMS')
  assert q(session(owner)+'SELECT count(*) FROM specialist_question_notifications')=='1'
  assert q(session(other)+'SELECT count(*) FROM specialist_question_notifications')=='0'
  assert q('SET ROLE anon; SELECT count(*) FROM specialist_question_notifications',False)!=0
  assert q(session(other)+f"UPDATE specialist_question_notifications SET read_at=now() WHERE id='{question}'; SELECT count(*) FROM specialist_question_notifications WHERE read_at IS NOT NULL")=='0'
  q(session(owner)+f"UPDATE specialist_question_notifications SET read_at=now() WHERE id='{question}';")
  assert q('SELECT count(*) FROM specialist_question_notifications WHERE read_at IS NOT NULL')=='1'
  assert q(session(owner)+f"UPDATE specialist_question_notifications SET specialist_id='{other}' WHERE id='{question}';",False)!=0
  assert q(session(owner)+f"INSERT INTO specialist_question_notifications(id,specialist_id,sms_id) VALUES(gen_random_uuid(),'{spec}',gen_random_uuid());",False)!=0
  print('PASS owner-only read/mark-read; anonymous, other specialist, forged notices and ownership edits denied')
  q(f"UPDATE specialists SET is_active=false WHERE id='{spec}';")
  assert q(session(owner)+'SELECT count(*) FROM specialist_question_notifications')=='0'
  q(session(admin)+f"UPDATE specialist_questions SET status='rejected' WHERE id='{question}';")
  assert q(session(admin)+f"UPDATE specialist_questions SET status='approved' WHERE id='{question}';",False)!=0
  print('PASS inactive specialists cannot read notices or receive new question approvals')
 finally:
  pg(BIN/'pg_ctl','-D',tmp+'/data','stop','-m','immediate')
