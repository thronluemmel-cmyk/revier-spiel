#!/usr/bin/env python3
"""One-time upload to the owner's GitHub Actions secrets via authenticated gh.
No secret values are passed as command-line arguments or printed.
Run with the same REVIER_* environment variables used for signing the release.
"""
import base64
import os
from pathlib import Path
import subprocess

repo = 'thronluemmel-cmyk/revier-spiel'
key = Path(os.environ['REVIER_KEYSTORE'])
values = {
    'REVIER_KEYSTORE_BASE64': base64.b64encode(key.read_bytes()).decode(),
    'REVIER_STORE_PASSWORD': os.environ['REVIER_STORE_PASSWORD'],
    'REVIER_KEY_PASSWORD': os.environ['REVIER_KEY_PASSWORD'],
}
subprocess.run(['gh', 'auth', 'status'], check=True)
for name, value in values.items():
    if not value: raise SystemExit(f'Missing {name}')
    subprocess.run(['gh', 'secret', 'set', name, '--repo', repo], input=value.encode(), check=True)
print('Die drei Signier-Secrets wurden eingerichtet. Keine Schlüsseldatei wurde ins Repository geladen.')
