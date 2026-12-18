"""Voice-over with word timings: tts.py script.json voice.mp3 bounds.json
Voice: Microsoft neural kk-KZ (Kazakh); script.json holds each word as [subtitle, how the voice should read it]."""
import asyncio, json, sys
import os, ssl
import edge_tts, edge_tts.communicate as ecom
PROXY = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
CA = os.environ.get('SSL_CERT_FILE')
if PROXY and CA and os.path.exists(CA):  # behind a TLS-inspecting proxy: trust its CA
    ecom.SSL_CTX = ssl.create_default_context(cafile=CA)

async def main(sp, mp3, bj):
    s = json.load(open(sp))
    text = ' '.join(t for c in s['chunks'] for _, t in c['words'])
    com = edge_tts.Communicate(text, s['voice'], rate=s.get('rate', '+0%'), boundary='WordBoundary',
                              proxy=PROXY)
    audio, bounds = bytearray(), []
    async for ch in com.stream():
        if ch['type'] == 'audio':
            audio += ch['data']
        elif ch['type'] == 'WordBoundary':
            bounds.append({'t0': ch['offset'] / 1e7, 't1': (ch['offset'] + ch['duration']) / 1e7, 'text': ch['text']})
    open(mp3, 'wb').write(audio)
    json.dump(bounds, open(bj, 'w'), ensure_ascii=False, indent=0)
    print(len(bounds), 'words,', f"{bounds[-1]['t1']:.2f}s")

asyncio.run(main(*sys.argv[1:4]))
