"""Encrypted small SQLite snapshots in a private backup directory, never in public assets.
A trusted backup service passes a 32-byte vault key in memory. No key or plaintext on disk.
Not a Cloudflare D1 client. For dedicated SQLite sources and isolated recovery drills.
"""
import sqlite3,os,tempfile,pathlib,stat
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
HEADER=b'NASER-SQLITE-V1\0'
MAX=128*1024*1024
def validate(db):
    db.execute('pragma trusted_schema=off')
    db.execute('pragma query_only=on')
    if db.execute('pragma integrity_check').fetchone()!=('ok',) or db.execute('pragma foreign_key_check').fetchone():
        raise ValueError("Restore verification failed")
def restore_memory(blob,key):
    if len(key)!=32 or not blob.startswith(HEADER) or len(blob)>MAX+100:
        raise ValueError("Invalid backup")
    n=len(HEADER)
    raw=AESGCM(key).decrypt(blob[n:n+12],blob[n+12:],HEADER)
    db=sqlite3.connect(':memory:')
    try:
        db.deserialize(raw)
        validate(db)
        return db
    except Exception:
        db.close()
        raise
def snapshot(src,folder,key):
    if len(key)!=32 or src.in_transaction:raise ValueError("Use a separate committed reader and a 32-byte key")
    dest=pathlib.Path(folder)
    if not dest.is_dir() or dest.is_symlink():raise ValueError("Private backup directory required")
    if os.name=='posix' and (stat.S_IMODE(dest.stat().st_mode)&0o077 or dest.stat().st_uid!=os.getuid()):raise ValueError("Use an owner-only directory")
    if src.execute('pragma page_count').fetchone()[0]*src.execute('pragma page_size').fetchone()[0]>MAX:raise ValueError("Dedicated large backup process required")
    mem=sqlite3.connect(':memory:')
    try:
        src.backup(mem)
        validate(mem)
        raw=mem.serialize()
    finally:mem.close()
    if len(raw)>MAX:raise ValueError("Snapshot exceeds memory policy")
    nonce=os.urandom(12)
    blob=HEADER+nonce+AESGCM(key).encrypt(nonce,raw,HEADER)
    check=restore_memory(blob,key);check.close()
    fd,path=tempfile.mkstemp(dir=dest,suffix='.pending')
    path=pathlib.Path(path)
    try:
        with os.fdopen(fd,'wb') as out:
            out.write(blob);out.flush();os.fsync(out.fileno())
        check=restore_memory(path.read_bytes(),key);check.close()
        done=path.with_suffix('.nasbak')
        if done.exists():raise FileExistsError()
        path.rename(done)
        return done
    except Exception:
        path.unlink(missing_ok=True);raise
