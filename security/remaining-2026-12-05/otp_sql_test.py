"""Actual offline SQL, synthetic local socket only; never production env fallback."""
import glob
import os
from pathlib import Path
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = Path(__file__).parent
bins = sorted(glob.glob('/nix/store/*postgresql*/bin/initdb'))
if not bins:
    raise SystemExit('Local PostgreSQL unavailable, no production fallback')
BIN = Path(bins[-1]).parent
with tempfile.TemporaryDirectory(prefix='otp-synthetic-', dir='/tmp') as tmp:
    os.chmod(tmp, 0o777)
    def pg(*args):
        return subprocess.run(['setpriv', '--reuid=1000', '--regid=1000', '--clear-groups', *map(str, args)], check=True, capture_output=True, text=True)
    pg(BIN / 'initdb', '-D', tmp + '/data', '-U', 'postgres')
    pg(BIN / 'pg_ctl', '-D', tmp + '/data', '-o', f'-p 55449 -k {tmp} -c listen_addresses=', '-l', tmp + '/log', 'start')
    def q(sql, allowed=True):
        result = subprocess.run([str(BIN / 'psql'), '-h', tmp, '-p', '55449', '-U', 'postgres', '-d', 'postgres', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-c', sql], capture_output=True, text=True)
        assert (result.returncode == 0) == allowed, result.stderr
        return result.stdout.strip()
    owner = '11111111-1111-4111-8111-111111111111'
    def issue(phone='905320000001'):
        return q(f"SET ROLE service_role; SELECT public.issue_specialist_otp('{phone}','{owner}','123456')")
    def consume(code='123456', phone='905320000001'):
        return q(f"SET ROLE service_role; SELECT public.consume_specialist_otp('{phone}','{code}')")
    try:
        q("""CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
        CREATE TABLE public.specialists(user_id uuid,is_active boolean);
        GRANT SELECT ON public.specialists TO service_role;
        CREATE TABLE public.otp_codes(id uuid DEFAULT gen_random_uuid() PRIMARY KEY,phone text,user_id uuid,code text,
          expires_at timestamptz,created_at timestamptz DEFAULT clock_timestamp(),failed_attempts integer DEFAULT 0,is_used boolean DEFAULT false);
        GRANT ALL ON public.otp_codes TO service_role;""")
        q(f"INSERT INTO public.specialists VALUES('{owner}',true)")
        q((ROOT / 'otp.sql').read_text())
        for role in ['anon', 'authenticated']:
            q(f"SET ROLE {role}; SELECT public.consume_specialist_otp('905320000001','123456')", False)
            q(f"SET ROLE {role}; SELECT public.issue_specialist_otp('905320000001','{owner}','123456')", False)
        assert issue() == 't'
        with ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(lambda _: consume(), range(2)))
        assert results.count(owner) == 1 and results.count('') == 1
        assert consume() == ''
        assert issue('905320000002') == 't'
        with ThreadPoolExecutor(max_workers=2) as pool:
            list(pool.map(lambda _: consume('999999', '905320000002'), range(5)))
        assert q("SELECT failed_attempts FROM public.otp_codes WHERE phone='905320000002'") == '5'
        assert consume('123456', '905320000002') == ''
        with ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(lambda _: issue('905320000003'), range(4)))
        assert results.count('t') == 3 and results.count('f') == 1
        assert q("SELECT count(*) FROM public.otp_codes WHERE phone='905320000003'") == '3'
        assert issue('905320000004') == 't'
        q("UPDATE public.otp_codes SET expires_at=clock_timestamp()-interval '1 second' WHERE phone='905320000004'")
        assert consume('123456', '905320000004') == ''
        assert issue('905320000005') == 't'
        q('UPDATE public.specialists SET is_active=false')
        assert consume('123456', '905320000005') == ''
        assert issue('905320000006') == 'f'
        print('PASS: 4 caller-grant checks; concurrent consume; replay; 5 wrong attempts; concurrent 3/10min issue; expiry; inactive consume/issue (11 groups).')
    finally:
        pg(BIN / 'pg_ctl', '-D', tmp + '/data', 'stop', '-m', 'immediate')