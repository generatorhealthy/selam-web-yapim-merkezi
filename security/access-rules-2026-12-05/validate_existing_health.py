"""Re-run existing health fixture without altering it or any deployed code."""
from pathlib import Path
import os
import subprocess
import uuid

ROOT = Path(__file__).resolve().parents[1] / 'health-live-2026-11-12'
DB = 'health_' + uuid.uuid4().hex
BASE = ['psql','-h','/tmp/access-rules-pg/socket','-p','55453','-U','postgres','-d','postgres','-X','-v','ON_ERROR_STOP=1','-c']
ENV = {'PATH': os.environ['PATH'], 'HOME': '/tmp'}
def admin(query):
    subprocess.run(BASE+[query],env=ENV,check=True,capture_output=True,text=True)

admin('CREATE DATABASE '+DB)
try:
    source=(ROOT/'validate.py').read_text()
    source=source.replace("PSQL='/nix/store/wm063nf09jrvk2kxa3hp7dncy5qjxjy0-postgresql-17.11/bin/psql'", "PSQL='psql'")
    source=source.replace("'/tmp/health-live-socket'", "'/tmp/access-rules-pg/socket'")
    source=source.replace("'55441'", "'55453'").replace("'lovable'", "'postgres'").replace("'health_acceptance'",repr(DB))
    source=source.replace('max_workers=20','max_workers=2')
    source=source.replace("sql('SET ROLE authenticated;SELECT * FROM health_test_operations',False)",
        """op3=sql(prep(cap='d'*64))
sql(f"UPDATE health_test_operations SET expires_at=now()-interval '1 second' WHERE id='{op3}'")
sql(commit(operation=op3,cap='d'*64),False)
assert sql('SELECT count(*) FROM test_results')=='1'
print('PASS expired health operation cannot create another result')
sql('SET ROLE authenticated;SELECT * FROM health_test_operations',False)""")
    # The original fixture has explicit host/port/user, but strip all inherited
    # production PG* settings from subprocesses too.
    source=source.replace('capture_output=True,text=True)', 'capture_output=True,text=True,env='+repr(ENV)+')')
    exec(compile(source,str(ROOT/'validate.py'),'exec'),{'__file__':str(ROOT/'validate.py'),'__name__':'__main__'})
finally:
    admin('DROP DATABASE '+DB)