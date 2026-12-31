"""Synthetic drill only. Does not open any production connection."""
from backup import *
from cryptography.exceptions import InvalidTag
root=pathlib.Path(__file__).resolve().parent.parent
src=sqlite3.connect(':memory:')
src.executescript((root/'schema.sql').read_text())
user='private-fixture-account'
src.execute("INSERT INTO mk_users VALUES(?, 'test-only', 'v1', 1, 0)",(user,))
src.execute("INSERT INTO mk_items VALUES('item',?, 'Chair','Test fixture',1000,'sale',30,'Furniture','Used','Hampton, VA',0,'pending',1,NULL,NULL,'test')",(user,))
src.commit()
with tempfile.TemporaryDirectory() as tmp:
    key=AESGCM.generate_key(bit_length=256)
    p=snapshot(src,tmp,key)
    blob=p.read_bytes()
    assert user.encode() not in blob
    src.close()
    restored=restore_memory(blob,key)
    assert restored.execute("SELECT owner,cents FROM mk_items").fetchall()==[(user,1000)]
    restored.close()
    for encrypted,k in [(blob[:-1]+bytes([blob[-1]^1]),key),(blob,os.urandom(32))]:
        try:restore_memory(encrypted,k)
        except InvalidTag:continue
        raise AssertionError('Unreadable backup accepted')
print('PASS encrypted SQLite snapshot, isolated restore, relationships, wrong key and damaged backup rejection (fixtures only)')
