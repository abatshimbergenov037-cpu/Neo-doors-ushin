"""Katalogtı Netlify'ge shıǵarıw: sayt faylları (dúkan hám WeChat awdarmashı menen) hám netlify/functions
ishindegi funkciyalar (order — buyırtpa, tarjima — awdarma) Netlify CLI arqalı birge shıǵadı.
Netlify fayllardıń sha1 dizimin salıstıradı, tek ózgergenleri júklenedi. Node.js (npx) kerek.

  python3 tools/deploy.py                      # neodoors-katalog saytın jańalaw
  python3 tools/deploy.py --site ATÍ --create  # bul akkauntta sayt joq bolsa, jańasın ashıw
  python3 tools/deploy.py --fetch-videos       # videolar/ joq bolsa, házirgi saytdan júklep alıw
  python3 tools/deploy.py --dry-run            # hesh nárse jibermey, tek tekseriw
  python3 tools/deploy.py --redirect https://neodoors-uz.github.io/
                                               # saytta tek jańa mánzilge bagdarlaw qaladı (kredit únemlenedi)

Token: NETLIFY_AUTH_TOKEN ortalıq ózgeriwshisi. Claude bulıt sessiyasında token kerek emes:
proxy Netlify connector'ınıń tokenin ózi qosadı.
videolar/ hám neo-doors-katalog.pdf gitte joq: videolardı tools/videos/ skriptleri jasaydı
(yamasa --fetch-videos), PDF'ti `node tools/pdf.js`.
"""
import argparse, hashlib, json, os, re, shutil, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = 'https://api.netlify.com/api/v1'
INCLUDE = ['index.html', 'css', 'js', 'img', 'dukan', 'tarjima', 'videolar', 'neo-doors-katalog.pdf']
CLI = ['npx', '-y', 'netlify-cli@27.31.0']  # bundles the functions (tarjima needs @anthropic-ai/sdk)
LIVE = 'https://neodoors-uz.github.io'
TOKEN = os.environ.get('NETLIFY_AUTH_TOKEN') or 'x'  # 'x': the cloud proxy swaps in the real token


def curl(*args, retry=True):
    cmd = ['curl', '-s', '-S', '-H', f'Authorization: Bearer {TOKEN}', *args]
    if retry:  # never for POST: a retried POST can create a second deploy
        cmd[1:1] = ['--retry', '4']
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr)
    return r.stdout


def api(path, method='GET', body=None):
    args = ['-X', method, f'{API}{path}']
    if body is not None:
        args += ['-H', 'Content-Type: application/json', '--data-binary', json.dumps(body)]
    out = curl(*args, retry=(method == 'GET'))
    try:
        return json.loads(out)
    except ValueError:
        raise SystemExit(f'Netlify API {method} {path}: {out[:300]}')


def find_site(name):
    for page in range(1, 20):
        sites = api(f'/sites?per_page=100&page={page}')
        if not isinstance(sites, list):
            raise SystemExit('Netlify API: ' + json.dumps(sites)[:300])
        for s in sites:
            if s.get('name') == name:
                return s
        if len(sites) < 100:
            return None


def video_links(html):
    """files the videos page links to: neo-doors-NN.mp4, neo-doors-katalog.mp4, p/NN.jpg"""
    return sorted(set(re.findall(r'(?:src|href|poster)="((?:p/)?[\w.-]+\.(?:mp4|jpg))"', html)))


def fetch_videos():
    out = os.path.join(ROOT, 'videolar')
    os.makedirs(os.path.join(out, 'p'), exist_ok=True)
    html = curl('-f', f'{LIVE}/videolar/')
    names = video_links(html)
    if not names:
        raise SystemExit('videolar betinde video tabılmadı')
    with open(os.path.join(out, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(html)
    todo = [n for n in names if not os.path.exists(os.path.join(out, n))]
    print('videolar:', len(names), 'fayl,', len(todo), 'júklenedi', flush=True)

    def get(n):
        tmp = os.path.join(out, n + '.part')
        curl('-f', '-o', tmp, f'{LIVE}/videolar/{n}')
        os.replace(tmp, os.path.join(out, n))
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(get, todo))


def collect():
    files = {}
    for top in INCLUDE:
        p = os.path.join(ROOT, top)
        if not os.path.exists(p):
            continue
        walk = [(os.path.dirname(p), [], [top])] if os.path.isfile(p) else os.walk(p)
        for d, dirs, names in walk:
            dirs[:] = [x for x in dirs if not x.startswith('.')]
            for n in names:
                if n.startswith('.') or n.endswith('.part'):
                    continue
                full = os.path.join(d, n)
                with open(full, 'rb') as f:
                    files['/' + os.path.relpath(full, ROOT).replace(os.sep, '/')] = (full, hashlib.sha1(f.read()).hexdigest())
    return files


def prepare(a):
    """the catalog's own files, fetching the videos first when asked"""
    if a.fetch_videos and not os.path.exists(os.path.join(ROOT, 'videolar', 'index.html')):
        fetch_videos()
    missing = [x for x in ('videolar', 'neo-doors-katalog.pdf') if not os.path.exists(os.path.join(ROOT, x))]
    if missing:
        print('ESKERTIW: joq:', ', '.join(missing), '— olar saytta bolmaydı (videolar: --fetch-videos, PDF: node tools/pdf.js)')
    files = collect()
    print('fayllar:', len(files), '·', round(sum(os.path.getsize(v[0]) for v in files.values()) / 1048576, 1), 'MB')
    return files


def redirect_files(url, d):
    """a site that only forwards every address to url (path and #bet-N kept)"""
    url = url.rstrip('/') + '/'
    body = {
        '_redirects': f'/*  {url}:splat  301!\n',
        'index.html': ('<!DOCTYPE html><html lang="kaa"><meta charset="utf-8"><title>Neo Doors katalogı</title>'
                       f'<meta http-equiv="refresh" content="0; url={url}"><link rel="canonical" href="{url}">'
                       f'<p>Katalog jańa mánzilde: <a href="{url}">{url}</a></p></html>\n'),
    }
    files = {}
    for name, text in body.items():
        path = os.path.join(d, name)
        with open(path, 'w', encoding='utf-8') as f:
            f.write(text)
        files['/' + name] = (path, hashlib.sha1(text.encode('utf-8')).hexdigest())
    return files


def deploy_cli(site, files):
    """the files and the functions together: a deploy without functions would switch them off"""
    if not os.path.isdir(os.path.join(ROOT, 'node_modules', '@anthropic-ai')):
        subprocess.run(['npm', 'ci', '--no-audit', '--no-fund'], cwd=ROOT, check=True)
    with tempfile.TemporaryDirectory() as stage:
        for k, (full, _) in files.items():
            dst = os.path.join(stage, k.lstrip('/'))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            try:
                os.link(full, dst)
            except OSError:
                shutil.copy2(full, dst)
        r = subprocess.run(CLI + ['deploy', '--prod', '--no-build', '--dir', stage, '--functions', 'netlify/functions',
                                  '--site', site['name'], '--message', 'tools/deploy.py'],
                           cwd=ROOT, env={**os.environ, 'NETLIFY_AUTH_TOKEN': TOKEN})
    if r.returncode:
        sys.exit(r.returncode)


def main():
    ap = argparse.ArgumentParser(description='Katalogtı Netlify\'ge shıǵarıw')
    ap.add_argument('--site', default='neodoors-katalog', help='Netlify saytınıń atı (default: neodoors-katalog)')
    ap.add_argument('--create', action='store_true', help='sayt bul akkauntta joq bolsa, usı at penen jańasın ashıw')
    ap.add_argument('--fetch-videos', action='store_true', help=f'videolar/ joq bolsa, {LIVE} saytınan júklep alıw')
    ap.add_argument('--dry-run', action='store_true', help='hesh nárse jibermey, tek tekseriw')
    ap.add_argument('--redirect', metavar='URL', help='saytta tek usı mánzilge baǵdarlaw qaldırıw (barlıq betler 301 penen; funkciyalar óshedi)')
    a = ap.parse_args()

    tmp = None
    if a.redirect:
        if not a.redirect.startswith('https://'):
            raise SystemExit('--redirect https:// penen baslanıwı kerek')
        tmp = tempfile.TemporaryDirectory()
        files = redirect_files(a.redirect, tmp.name)
        print('baǵdarlaw:', a.redirect, '·', ', '.join(files))
    else:
        files = prepare(a)

    site = find_site(a.site)
    if not site:
        if not a.create:
            raise SystemExit(f'"{a.site}" saytı bul akkauntta joq. Jańasın ashıw ushın: --create')
        if a.dry_run:
            print('dry-run: sayt ashılar edi:', a.site)
            return
        site = api('/sites', 'POST', {'name': a.site})
        if 'id' not in site:
            raise SystemExit('sayt ashılmadı (at bánt bolıwı múmkin): ' + json.dumps(site)[:300])
        print('jańa sayt:', site['name'], site.get('ssl_url') or site.get('url'))
    print('sayt:', site['name'], site['id'])
    if a.dry_run:
        return
    if not a.redirect:
        return deploy_cli(site, files)

    d = api(f'/sites/{site["id"]}/deploys', 'POST', {'files': {k: v[1] for k, v in files.items()}})
    if 'id' not in d:
        raise SystemExit('deploy ashılmadı: ' + json.dumps(d)[:500])
    did, req = d['id'], set(d.get('required') or [])
    todo = [(k, v[0]) for k, v in files.items() if v[1] in req]
    print('deploy', did, '· júklenedi', len(todo), flush=True)

    def up(item):
        k, full = item
        out = ''
        for attempt in range(4):
            out = curl('-o', '/dev/null', '-w', '%{http_code}', '-X', 'PUT', f'{API}/deploys/{did}/files{k}',
                       '-H', 'Content-Type: application/octet-stream', '--data-binary', '@' + full)
            if out.strip() == '200':
                return k
            time.sleep(2 * (attempt + 1))
        raise RuntimeError(f'júklenbedi {k}: {out}')

    with ThreadPoolExecutor(6) as ex:
        for n, _ in enumerate(ex.map(up, todo), 1):
            if n % 20 == 0 or n == len(todo):
                print('júklendi', n, '/', len(todo), flush=True)

    st = {}
    for _ in range(60):
        st = api(f'/deploys/{did}')
        if st.get('state') in ('ready', 'error'):
            break
        time.sleep(3)
    print('state', st.get('state'), st.get('error_message') or '', st.get('ssl_url'))
    if st.get('state') != 'ready':
        sys.exit(1)


if __name__ == '__main__':
    main()
