#!/usr/bin/env python3
"""Dependency-free Android SDK build, using the same sources as Android Studio.

Usage: python3 scripts/build-android.py [debug|release]
Needs JDK 17+ and Android SDK platform/build-tools 35. Signing secrets are env vars.
"""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[1]
MODE = sys.argv[1] if len(sys.argv) > 1 else 'debug'
if MODE not in ('debug', 'release'):
    raise SystemExit('Choose debug or release')
SDK = Path(os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT') or '')
TOOLS = SDK / 'build-tools' / '35.0.0'
PLATFORM = SDK / 'platforms' / 'android-35' / 'android.jar'
JAVA = Path(os.environ['JAVA_HOME']) / 'bin' if os.environ.get('JAVA_HOME') else None
def jtool(name): return str(JAVA / name) if JAVA else name
def run(*args, **kwargs): subprocess.run([str(x) for x in args], check=True, **kwargs)
if not PLATFORM.is_file() or not (TOOLS / 'aapt2').is_file():
    raise SystemExit('Install Android SDK platforms;android-35 and build-tools;35.0.0')
config = json.loads((ROOT / 'android/version.json').read_text())
app_id = config['applicationId'] + ('.debug' if MODE == 'debug' else '')
version = config['versionName'] + ('-debug' if MODE == 'debug' else '')
if MODE == 'release' and not all(os.environ.get(k) for k in ('REVIER_KEYSTORE', 'REVIER_STORE_PASSWORD', 'REVIER_KEY_PASSWORD')):
    raise SystemExit('Release signing requires REVIER_KEYSTORE, REVIER_STORE_PASSWORD and REVIER_KEY_PASSWORD')
OUT = ROOT / 'android/app/build/sdk' / MODE
if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir(parents=True)
RES = OUT / 'res'
shutil.copytree(ROOT / 'android/app/src/main/res', RES)
(RES / 'drawable-nodpi').mkdir()
shutil.copyfile(ROOT / 'assets/icons/revier-icon-192.png', RES / 'drawable-nodpi/ic_launcher.png')
NS = 'http://schemas.android.com/apk/res/android'
ET.register_namespace('android', NS)
manifest = ET.parse(ROOT / 'android/app/src/main/AndroidManifest.xml')
manifest.getroot().set('package', app_id)
# The component class/namespace stays fixed for both build types.
manifest.find('application/activity').set('{'+NS+'}name', 'de.christech.revier.MainActivity')
if MODE == 'debug': manifest.find('application').set('{'+NS+'}debuggable', 'true')
manifest.write(OUT / 'AndroidManifest.xml', encoding='utf-8', xml_declaration=True)
run(TOOLS / 'aapt2', 'compile', '--dir', RES, '-o', OUT / 'resources.zip')
generated = OUT / 'generated'; generated.mkdir()
run(TOOLS / 'aapt2', 'link', '-I', PLATFORM, '--manifest', OUT / 'AndroidManifest.xml',
    '--min-sdk-version', '28', '--target-sdk-version', '35', '--version-code', config['versionCode'],
    '--version-name', version, '--custom-package', 'de.christech.revier', '--java', generated,
    '-o', OUT / 'resources.apk', OUT / 'resources.zip')
java_dir = generated / 'de/christech/revier'; java_dir.mkdir(parents=True, exist_ok=True)
(java_dir / 'BuildConfig.java').write_text('package de.christech.revier; public final class BuildConfig {'
    f'public static final boolean DEBUG = {str(MODE == "debug").lower()};'
    f'public static final String VERSION_NAME = {json.dumps(version)};'
    f'public static final String GAME_URL = {json.dumps(config["gameUrl"])};' + '}')
classes = OUT / 'classes'; classes.mkdir()
sources = list((ROOT / 'android/app/src/main/java').rglob('*.java')) + list(generated.rglob('*.java'))
run(jtool('javac'), '--release', '11', '-classpath', PLATFORM, '-d', classes, *sources)
jar = OUT / 'classes.jar'
run(jtool('jar'), 'cf', jar, '-C', classes, '.')
dex = OUT / 'dex'; dex.mkdir()
run(TOOLS / 'd8', '--release', '--min-api', '28', '--lib', PLATFORM, '--output', dex, jar)
unsigned = OUT / 'unsigned.apk'; shutil.copyfile(OUT / 'resources.apk', unsigned)
with zipfile.ZipFile(unsigned, 'a', zipfile.ZIP_DEFLATED) as archive:
    for path in dex.glob('*.dex'): archive.write(path, path.name)
aligned = OUT / 'aligned.apk'
run(TOOLS / 'zipalign', '-f', '-p', '4', unsigned, aligned)
signenv = os.environ.copy()
if MODE == 'debug':
    key = ROOT / 'android/.gradle/revier-debug.jks'; key.parent.mkdir(parents=True, exist_ok=True)
    signenv.update(REVIER_STORE_PASSWORD='android', REVIER_KEY_PASSWORD='android')
    alias = 'androiddebugkey'
    if not key.exists():
        run(jtool('keytool'), '-genkeypair', '-keystore', key, '-storepass', 'android', '-keypass', 'android',
            '-alias', alias, '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000', '-dname', 'CN=Android Debug')
else:
    key = Path(signenv['REVIER_KEYSTORE']); alias = signenv.get('REVIER_KEY_ALIAS', 'revier')
apk = OUT / f'REVIER-{version}.apk'
run(TOOLS / 'apksigner', 'sign', '--ks', key, '--ks-key-alias', alias,
    '--ks-pass', 'env:REVIER_STORE_PASSWORD', '--key-pass', 'env:REVIER_KEY_PASSWORD',
    '--v1-signing-enabled', 'true', '--v2-signing-enabled', 'true', '--v3-signing-enabled', 'true',
    '--out', apk, aligned, env=signenv)
run(TOOLS / 'apksigner', 'verify', '--verbose', '--print-certs', apk)
digest = hashlib.sha256(apk.read_bytes()).hexdigest()
apk.with_suffix('.apk.sha256').write_text(f'{digest}  {apk.name}\n')
print(f'APK: {apk}\nSHA-256: {digest}')
