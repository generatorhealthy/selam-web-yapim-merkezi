"""Local Unix-socket-only PostgreSQL; no production URLs/env vars, messages or payments."""
import concurrent.futures
import glob
import os
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).parent
bins = sorted(glob.glob('/nix/store/*postgresql*/bin/initdb'))
if not bins:
    raise SystemExit('Local PostgreSQL unavailable; no production fallback')
BIN = pathlib.Path(bins[-1]).parent
UID = '11111111-1111-4111-8111-111111111111'
RID = '33333333-3333-4333-8333-333333333333'
OTHER = '22222222-2222-4222-8222-222222222222'
with tempfile.TemporaryDirectory(prefix='security-claim-') as tmp:
    os.chmod(tmp, 0o777)
    def pg(*args):
        return subprocess.run(['setpriv','--reuid=1000','--regid=1000','--clear-groups',*map(str,args)], check=True, capture_output=True, text=True)
    pg(BIN/'initdb','-D',tmp+'/data','-U','postgres')
    pg(BIN/'pg_ctl','-D',tmp+'/data','-o',f'-p 55449 -k {tmp} -c listen_addresses= -c max_connections=40','-l',tmp+'/log','start')
    command = [str(BIN/'psql'),'-h',tmp,'-p','55449','-U','postgres','-X','-qAt','-v','ON_ERROR_STOP=1']
    def q(sql, success=True):
        r = subprocess.run(command+['-c',sql],capture_output=True,text=True)
        if success:
            assert r.returncode == 0, r.stderr
        else:
            assert r.returncode != 0, 'Expected rejected operation'
        return r.stdout.strip()
    try:
        q((ROOT/'fixture.sql').read_text())
        q((ROOT/'candidates/claims.sql').read_text())
        for role in ['anon','authenticated']:
            q(f"SET ROLE {role}; SELECT public.claim_outbound_action_v1('disclosure','{RID}','{UID}');",False)
            q(f"SET ROLE {role}; SELECT public.prepare_bulk_email_v1('{UID}','[]','test','test');",False)
            q(f"SET ROLE {role}; SELECT public.enqueue_registration_capi_v1('{UID}','{RID}','Lead');",False)
        print('PASS anon/authenticated cannot invoke privileged claim, batch or event functions')
        def claim(_):
            return q(f"SET ROLE service_role; SELECT public.claim_outbound_action_v1('disclosure','{RID}','{UID}');")
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(claim,range(20)))
        assert sum(bool(v) for v in results)==1,results
        assert q('SELECT count(*) FROM public.outbound_action_claims')=='1'
        claim_id = next(v for v in results if v)
        print('PASS 20 concurrent claims: exactly one consumed action')
        assert q(f"SET ROLE service_role; SELECT public.finish_outbound_action_v1('{claim_id}','unknown');")=='t'
        assert q(f"SET ROLE service_role; SELECT public.finish_outbound_action_v1('{claim_id}','sent');")=='f'
        assert claim(0)==''
        print('PASS unknown delivery cannot reset or resend')
        q(f"SET ROLE service_role; SELECT public.enqueue_registration_capi_v1('{OTHER}','{RID}','Lead');",False)
        q(f"SET ROLE service_role; SELECT public.enqueue_registration_capi_v1('{UID}','{RID}','Purchase');",False)
        print('PASS alternative owner and fabricated purchase rejected')
        def enqueue(_):
            return q(f"SET ROLE service_role; SELECT public.enqueue_registration_capi_v1('{UID}','{RID}','Lead');")
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(enqueue,range(20)))
        assert results.count('created')==1 and results.count('duplicate')==19,results
        assert q('SELECT count(*) FROM public.meta_capi_events')=='1'
        assert q("SELECT payload->>'event_time' FROM public.meta_capi_events")=='2026-12-05T11:00:00+00:00'
        print('PASS 20 event requests: one row, time read from server registration')
        before=q('SELECT row_to_json(e)::text FROM public.meta_capi_events e')
        q('UPDATE public.meta_capi_events SET status=\'sent\'')
        sent=q('SELECT row_to_json(e)::text FROM public.meta_capi_events e')
        assert enqueue(0)=='duplicate'
        assert q('SELECT row_to_json(e)::text FROM public.meta_capi_events e')==sent
        q('UPDATE public.synthetic_ad_receipts SET accepted=false')
        assert q(f"SET ROLE service_role; SELECT public.enqueue_registration_capi_v1('{UID}','{RID}','CompleteRegistration');")=='held'
        assert q('SELECT count(*) FROM public.meta_capi_events')=='1'
        print('PASS sent history immutable; revoked receipt cannot enqueue')
        batch=q(f"SET ROLE service_role; SELECT public.prepare_bulk_email_v1('{UID}','[{{\"email\":\"approved@example.invalid\"}}]','Stored subject','Stored body');")
        assert batch and q('SELECT count(*) FROM public.bulk_email_batches')=='1'
        q(f"SET ROLE service_role; SELECT public.prepare_bulk_email_v1('{OTHER}','[{{\"email\":\"approved@example.invalid\"}}]','test','test');",False)
        q(f"SET ROLE service_role; SELECT public.prepare_bulk_email_v1('{UID}','[{{\"email\":\"invalid\"}}]','test','test');",False)
        print('PASS only confirmed approved admin can store valid batch')
        for table in ['outbound_action_claims','bulk_email_batches']:
            q(f'SET ROLE authenticated; SELECT * FROM public.{table}',False)
            policies=q(f"SELECT count(*) FROM pg_policies WHERE tablename='{table}' AND policyname IN ('staff_working_hours_only','panel_gate_required')")
            assert policies=='2'
        print('PASS both new public tables have protected grants, hours and panel policies')
    finally:
        pg(BIN/'pg_ctl','-D',tmp+'/data','stop','-m','immediate')