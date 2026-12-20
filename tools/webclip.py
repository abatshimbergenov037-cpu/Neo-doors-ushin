"""iPhone ushın ornatıw faylları (Web Clip profili, .mobileconfig) — sklad/iphone/ papkasına.

Fayl Safari-de ashılsa, iPhone «Профиль загружен» deydi; «Настройки»da «Установить» basılsa,
ekranda programmanıń belgisi payda boladı hám ol tolıq ekranda (qosımsha sıyaqlı) ashıladı.
Ishinde tek sayt siltemesi, atı hám belgisi bar — hesh qanday ruxsat, parol yamasa sazlaw joq.
Profil qoltańbasız (Apple sertifikatı joq) — iPhone «Не подписан» dep kórsetedi.

  python3 tools/webclip.py            # hámme betler ushın fayllardı qayta jasaw
"""
import os, plistlib, uuid

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/sklad/'
NS = uuid.UUID('6f1c1d2e-5a4b-4c3d-9e8f-7a6b5c4d3e2f')  # ózgermeydi: qayta ornatılsa eskisiniń ornına túsedi

# fayl atı (app.js-tegi PAGE), bet, iPhone ekranındaǵı atı
PAGES = [
    ('barliq', 'barliq.html', 'Барлық товарлар'),
    ('sklad', '', 'Склад'),
    ('satiw', 'satiw.html', 'Баҳалар'),
    ('esik', 'esik.html', 'Есиклер'),
    ('laminat', 'laminat.html', 'Ламинат'),
    ('basqa', 'basqa.html', 'Басқа товарлар'),
    ('dekor', 'dekor.html', 'Декор, А-Базар'),
]


def profile(key, path, label, icon):
    ident = 'neodoors.sklad.' + key
    clip = {
        'PayloadType': 'com.apple.webClip.managed',
        'PayloadVersion': 1,
        'PayloadIdentifier': ident + '.webclip',
        'PayloadUUID': str(uuid.uuid5(NS, ident + '.webclip')).upper(),
        'PayloadDisplayName': label,
        'Label': label,
        'URL': BASE + path,
        'Icon': icon,
        'IsRemovable': True,
        'FullScreen': True,
        'Precomposed': True,
    }
    return {
        'PayloadType': 'Configuration',
        'PayloadVersion': 1,
        'PayloadIdentifier': ident,
        'PayloadUUID': str(uuid.uuid5(NS, ident)).upper(),
        'PayloadDisplayName': f'Neo Doors — {label}',
        'PayloadDescription': f'iPhone ekranına «{label}» programmasınıń belgisin qosadı. '
                              'Ishinde tek sayt siltemesi bar, telefonnıń sazlawların ózgertpeydi.',
        'PayloadOrganization': 'Neo Doors',
        'PayloadRemovalDisallowed': False,
        'PayloadContent': [clip],
    }


def main():
    with open(os.path.join(ROOT, 'sklad', 'icons', 'apple-touch-icon.png'), 'rb') as f:
        icon = f.read()
    out = os.path.join(ROOT, 'sklad', 'iphone')
    os.makedirs(out, exist_ok=True)
    for key, path, label in PAGES:
        p = os.path.join(out, key + '.mobileconfig')
        with open(p, 'wb') as f:
            plistlib.dump(profile(key, path, label, icon), f, fmt=plistlib.FMT_XML, sort_keys=True)
        print(p)


if __name__ == '__main__':
    main()
