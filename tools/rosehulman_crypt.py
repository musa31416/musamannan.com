#!/usr/bin/env python3
"""Encrypt (or decrypt) the Rose-Hulman interview talks at /rosehulman with their own password.

The unencrypted page lives OUTSIDE this public repo (for example in your DATA folder). Only the encrypted
copy is committed. Same scheme as tools/leemlab_crypt.py: AES-256-GCM with a key derived from the password
(PBKDF2-SHA256, 600,000 rounds), decrypted in the browser by rosehulman/_gate/gate.js.

  python tools/rosehulman_crypt.py encrypt <folder that holds index.html>
  python tools/rosehulman_crypt.py decrypt <output folder>
  python tools/rosehulman_crypt.py encrypt <folder> --new-password     (first time, or to change it)

The password is typed at a hidden prompt (or set ROSEHULMAN_PASSWORD). Requires: pip install cryptography
"""
import base64, getpass, json, os, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(REPO, "rosehulman")
CFG = os.path.join(SITE, "_gate", "config.json")
LAB_CFG = os.path.join(REPO, "leemlab", "_gate", "config.json")
ITER = 600_000
CHECK = b"rosehulman-ok"
b64 = lambda b: base64.b64encode(b).decode()

SHELL = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Rose-Hulman talks | Locked</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/rosehulman/_gate/gate.css">
</head>
<body>
<main class="gate" id="gate" hidden>
  <img src="/img/avatar.jpg" alt="" width="56" height="56">
  <h1>Rose-Hulman talks</h1>
  <form id="gate-form" autocomplete="on">
    <input type="text" name="username" value="rosehulman" autocomplete="username" hidden>
    <input id="gate-pw" type="password" name="password" autocomplete="current-password" placeholder="Password" required autofocus>
    <label class="rem"><input id="gate-rem" type="checkbox"> Remember this device</label>
    <button type="submit">Unlock</button>
    <p class="err" id="gate-err" role="alert"></p>
  </form>
  <a class="home" href="/">&larr; musamannan.com</a>
</main>
<p class="gate-wait" id="gate-wait">Opening&hellip;</p>
<noscript><p class="gate-wait">This page needs JavaScript.</p></noscript>
<script src="/rosehulman/_gate/gate.js" data-payload="index.html.enc"></script>
</body>
</html>
"""


def derive(pw, salt):
    return PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITER).derive(pw.encode())


def enc(key, data):
    iv = os.urandom(12)
    return iv + AESGCM(key).encrypt(iv, data, None)


def dec(key, blob):
    return AESGCM(key).decrypt(blob[:12], blob[12:], None)


def password(confirm):
    pw = os.environ.get("ROSEHULMAN_PASSWORD")
    if pw: return pw
    pw = getpass.getpass("Rose-Hulman password: ")
    if confirm and getpass.getpass("Type it again: ") != pw: sys.exit("The two entries differ.")
    return pw


def opens_lab(pw):
    if not os.path.exists(LAB_CFG): return False
    c = json.load(open(LAB_CFG))
    try:
        dec(PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=base64.b64decode(c["salt"]), iterations=c["iter"]).derive(pw.encode()),
            base64.b64decode(c["check"]))
        return True
    except Exception:
        return False


def load_key(new):
    if os.path.exists(CFG) and not new:
        pw = password(False); c = json.load(open(CFG)); key = derive(pw, base64.b64decode(c["salt"]))
        try: dec(key, base64.b64decode(c["check"]))
        except Exception: sys.exit("Password does not match the published Rose-Hulman one (use --new-password to change it).")
        return key, c
    pw = password(True)
    salt = os.urandom(16); key = derive(pw, salt)
    return key, {"v": 1, "kdf": "PBKDF2-SHA256", "iter": ITER, "salt": b64(salt), "check": b64(enc(key, CHECK))}


def encrypt(src):
    key, cfg = load_key("--new-password" in sys.argv)
    page = open(os.path.join(src, "index.html"), "rb").read()
    out = os.path.join(SITE, "index.html.enc")
    try:
        same = os.path.exists(out) and dec(key, open(out, "rb").read()) == page
    except Exception:
        same = False
    if same:
        print("page unchanged, kept the existing encrypted copy (no new version in git)")
    else:
        open(out, "wb").write(enc(key, page))
    open(os.path.join(SITE, "index.html"), "w", encoding="utf-8").write(SHELL)
    json.dump(cfg, open(CFG, "w"), indent=1)
    print(f"encrypted index.html ({len(page) // 1024} kB) into {SITE}")


def decrypt(out):
    key, _ = load_key(False)
    os.makedirs(out, exist_ok=True)
    open(os.path.join(out, "index.html"), "wb").write(dec(key, open(os.path.join(SITE, "index.html.enc"), "rb").read()))
    print("decrypted to", out)


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("encrypt", "decrypt"): sys.exit(__doc__)
    encrypt(sys.argv[2]) if sys.argv[1] == "encrypt" else decrypt(sys.argv[2])
