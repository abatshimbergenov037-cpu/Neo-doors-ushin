# FreeLLMAPI — biypul LLM API serveri

[FreeLLMAPI](https://github.com/tashfeenahmed/freellmapi) (MIT litsenziyası) — kóp AI kompaniyalarınıń biypul tariflerin (Google Gemini, Groq, OpenRouter, Cerebras, Mistral hám basqalar) **bir API mánzilge** biriktiretuǵın server. Mánzil OpenAI API'ine uqsas, sonlıqtan OpenAI ushın jazılǵan hár qanday baǵdarlama yamasa kitapxana onı islete aladı. Bir provayderdiń limiti tawsılsa, server sorawdı avtomat túrde basqasına jiberedi.

Bul papka saytqa kirmeydi (`tools/pages.sh` onı neodoors-uz.github.io ǵa jibermeydi). Bul jerde tek ornatıw qollanbası bar; serverdiń ózi bólek isleydi.

Ózbekshe tolıq qollanba: [README.uz.md](https://github.com/tashfeenahmed/freellmapi/blob/main/README.uz.md).

## Qaysı joldı saylaw kerek?

| Jol | Kim ushın | Qayaqtan isleydi |
|-----|-----------|------------------|
| [1. Windows baǵdarlaması](#1-windows-baǵdarlaması) | Windows kompyuter | Tek usı kompyuterden, kompyuter qosıq turǵanda |
| [2. Docker](#2-docker-kompyuter-yamasa-vps) | Linux / macOS / VPS / Windows WSL | Usı mashinadan (VPS bolsa — SSH arqalı) |
| [3. Bult (Railway)](#3-bult-railway) | Internet arqalı hámme jerden kerek bolsa — **dúkannıń AI-konsultantı ushın usı jol kerek** | Hámme jerden, 24/7 |

Eń ańsatı — 1-jol (tek ózińiz ushın). Dúkannıń AI-konsultantı ushın server internetten ashılıwı kerek — 3-jol (yamasa 2-jol: VPS + HTTPS mánzil).

## 1. Windows baǵdarlaması

1. [Microsoft Store](https://apps.microsoft.com/detail/9PBN6G8K2B7F) dan **FreeLLMAPI** baǵdarlamasın ornatıń.
2. Ashıń: saat qasındaǵı belgishe (tray) payda boladı.
3. Belgishe → **Open Dashboard** — basqarıw paneli ashıladı. Parol kerek emes.
4. [Biypul kiltlerdi qosıń](#keyin-biypul-kiltlerdi-qosıw).
5. Ulıwma API kilti: belgishe → **Copy Key**. API mánzili: `http://127.0.0.1:31415/v1`.

Store islemese: [Releases](https://github.com/tashfeenahmed/freellmapi/releases/latest) betinen `FreeLLMAPI-Setup-….exe` faylın júklep alıń (Windows eskertiw beriwi múmkin: «More info» → «Run anyway»).

## 2. Docker (kompyuter yamasa VPS)

Docker ornatılǵan bolıwı kerek. Bir buyrıq hámmesin isleydi: `~/freellmapi` papkasın jasaydı, shifrlaw kiltin (`ENCRYPTION_KEY`) jaratadı hám serverdi iske túsiredi:

```bash
curl -fsSL https://freellmapi.co/install.sh | bash
```

Keyin brauzerde `http://localhost:3001` ashıń. Birinshi kiriwde e-pochta hám parol jazıp akkaunt ashasız (bul akkaunt tek basqarıw paneli ushın).

API mánzili: `http://localhost:3001/v1`.

**VPS (bulttaǵı server) bolsa:** 3001 portın internetke ashpań. Kompyuterińizden SSH tunnel arqalı kiriń, keyin brauzerde `http://localhost:3001` ashıń:

```bash
ssh -L 3001:127.0.0.1:3001 paydalanıwshı@SERVER_IP
```

Qolda ornatıw (skriptsiz):

```bash
git clone https://github.com/tashfeenahmed/freellmapi.git
cd freellmapi
printf "ENCRYPTION_KEY=%s\nPORT=3001\n" "$(openssl rand -hex 32)" > .env
docker compose up -d
```

Paydalı buyrıqlar (`~/freellmapi` papkasında):

```bash
docker compose logs -f freellmapi            # loglar
docker compose pull && docker compose up -d  # jańalaw
docker compose down                          # toqtatıw
```

## 3. Bult (Railway)

Server internette óz mánzili menen isleydi. Railway tólewli bolıwı múmkin (baslanǵısh sınaw krediti bar) — baxasın [railway.com/pricing](https://railway.com/pricing) betinde qarań. Render, Coolify, Dokploy da usınday isleydi.

1. [railway.com](https://railway.com) → **New Project** → **Docker Image** → `ghcr.io/tashfeenahmed/freellmapi:latest`.
2. Serviske **Volume** qosıń, mount path: `/app/server/data`. Bolmasa hár qayta iske túskende kiltler óshedi.
3. **Variables** bóliminde:
   - `ENCRYPTION_KEY` — 64 belgili kilt. Jasaw: `openssl rand -hex 32` yamasa `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Onı bir ret jasań hám saqlap qoyıń: ózgertseńiz, saqlanǵan barlıq kiltler ashılmay qaladı.
   - `PORT` = `3001`
   - `TRUST_PROXY` = `1`
4. **Settings → Networking → Generate Domain** (port `3001`). Mánzil `https://ATÍ.up.railway.app` sıyaqlı boladı.
5. Mánzildi ashıp akkaunt ashıń. Forma **Setup code** sorasa, onı Railway'diń **Deploy Logs** bóliminen tabıń: `First-run setup code: …` qatarı.

API mánzili: `https://ATÍ.up.railway.app/v1`.

Railway menyusınıń atları azmaz basqasha bolıwı múmkin; mazmunı birdey: Docker obrazı, `/app/server/data` ǵa volume, `ENCRYPTION_KEY`, port 3001.

## Keyin: biypul kiltlerdi qosıw

Server ózi juwap bermeydi — oǵan provayderlerdiń biypul kiltleri kerek. Qansha kóp qossańız, sonsha kóp biypul limit boladı. Hár birinde dizimnen ótip, kilt jasań:

| Provayder | Kilt beti |
|-----------|-----------|
| Google AI Studio (Gemini) | https://aistudio.google.com/apikey |
| Groq | https://console.groq.com/keys |
| OpenRouter | https://openrouter.ai/keys |
| Cerebras | https://cloud.cerebras.ai |
| Mistral | https://console.mistral.ai/api-keys/ |
| NVIDIA | https://build.nvidia.com/settings/api-keys |
| Cohere | https://dashboard.cohere.com/api-keys |
| Hugging Face | https://huggingface.co/settings/tokens |

Basqarıw panelinde: **Keys** → provayderdi saylań → kiltti qoyıń → **Test**. Bazı provayderler ayırım ellerde islemewi múmkin — onda basqasın qosıń. Tolıq dizim: [freellmapi.co/models](https://freellmapi.co/models.html).

**Fallback Chain** betinde modellerdiń tártibin ózgertiwge boladı (qaysı birinshi sınalsın).

Ulıwma API kilti (`freellmapi-…`) **Keys** betiniń joqarısında turadı. Baǵdarlamalar tek usı bir kiltti isletedi.

## Tekseriw

```bash
curl http://localhost:3001/v1/chat/completions \
  -H "Authorization: Bearer freellmapi-SIZDIŃ-KILTIŃIZ" \
  -H "Content-Type: application/json" \
  -d '{"model":"auto","messages":[{"role":"user","content":"Salem! Qısqasha juwap ber."}]}'
```

(Windows baǵdarlamasında `localhost:3001` ornına `127.0.0.1:31415`, Railway'de `https://ATÍ.up.railway.app` jazıń.)

- Juwap keldi — hámmesi isleydi.
- `no_providers_configured` — ele birde-bir provayder kilti qosılmaǵan.
- `401` — ulıwma API kilti qáte.

Basqa baǵdarlamalarda: OpenAI sazlawlarında **base URL** = joqarıdaǵı API mánzili, **API key** = `freellmapi-…` kilti, **model** = `auto`.

## Qáwipsizlik

- `ENCRYPTION_KEY`, ulıwma API kilti hám provayder kiltlerin **hesh qashan** gitke, `dukan/config.js` ǵa yamasa saytqa jazbań. Bul repozitoriy hám sayt ashıq: brauzerdegi JavaScript ishindegi kilt hámmege kórinedi hám limitlerińizdi basqalar jumsap qoyadı.
- Dúkannıń AI-konsultantı (`netlify/functions/chat.js`) kiltti Netlify'diń Environment variables bóliminen aladı (`LLM_URL`, `LLM_KEY`), sorawlar sol funkciya arqalı ótedi — tiykarǵı README'degi «AI-konsultant» bólimin qarań.
- FreeLLMAPI bir paydalanıwshı ushın soǵılǵan. Docker'de port tek `127.0.0.1` ge ashıladı — solay qaldırıń.
