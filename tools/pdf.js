/* Neo Doors — katalogtıń PDF núsqası (84 bet, hár bet 600×877).
 *
 *   node tools/pdf.js   → neo-doors-katalog.pdf
 *
 * Onlayn katalogtı Chromium'da ashıp, onıń betlerin birme-bir PDF betlerine salıp shıǵadı:
 * tekst vektor (kishireytse de anıq, izlewge boladı), telefon nomeri basılatuǵın silteme,
 * mazmunı hám kórsetkish betlerindegi qatarlar PDF ishindegi betke alıp baradı.
 * Kerek: Node + Playwright (Chromium), internet (Google Fonts).
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'neo-doors-katalog.pdf');

(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const errors = [];
  let building = true; // after the viewer's body is replaced its handlers may fail; that is expected
  p.on('pageerror', e => { if (building) errors.push(e.message); });
  await p.goto('file://' + path.join(ROOT, 'katalog.html'), { waitUntil: 'networkidle' });
  await p.waitForFunction(() => document.querySelectorAll('#book .page').length > 80);
  await p.evaluate(() => document.fonts.ready);

  building = false;
  const n = await p.evaluate(() => {
    const pages = [...document.querySelectorAll('#book .page')]
      .sort((a, c) => a.dataset.p - c.dataset.p)
      .map(el => { const pg = el.querySelector('.pg'); return { p: +el.dataset.p, side: el.classList.contains('l') ? 'l' : 'r', cls: pg.className,
          // the pages show WebP; a PDF keeps a JPG as it is but would store a WebP uncompressed, so print the JPGs
          html: pg.innerHTML.replace(/(img\/doors\/\d+)\.webp/g, '$1.jpg') }; });
    const css = document.createElement('style');
    css.textContent = `
      @page{size:600px 877px;margin:0}
      html,body{all:unset;display:block;margin:0;padding:0;background:#fff}
      .pp{position:relative;width:600px;height:877px;overflow:hidden;break-after:page;page-break-after:always}
      .pp:last-child{break-after:auto;page-break-after:auto}
      .pp .pg::after,.pp .zoom,.pp .vb{display:none!important}
      .pp a[data-go]{color:inherit;text-decoration:none;font:inherit;cursor:pointer}
      .pp .ph{cursor:default}
      .pp .dt{filter:none}  /* a CSS filter would turn each close-up into a big raster image */`;
    document.head.appendChild(css);
    document.body.className = '';
    document.title = 'Neo Doors katalogı'; // the PDF's own title, whatever the page is called
    // keep the page's side (l / r): the layout of a door page depends on it
    document.body.innerHTML = pages.map(x => `<div class="pp page ${x.side}" id="bet-${x.p}"><div class="${x.cls}">${x.html}</div></div>`).join('');
    // contents and index rows → links to the page inside the PDF
    document.querySelectorAll('.pp button[data-go]').forEach(btn => {
      const a = document.createElement('a');
      a.href = '#bet-' + btn.dataset.go;
      a.className = btn.className;
      a.dataset.go = btn.dataset.go;
      a.innerHTML = btn.innerHTML;
      btn.replaceWith(a);
    });
    document.querySelectorAll('img').forEach(i => { i.loading = 'eager'; i.decoding = 'sync'; });
    return pages.length;
  });
  await p.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 60000 });
  await p.evaluate(() => document.fonts.ready);
  await p.emulateMedia({ media: 'print' });
  await p.pdf({ path: OUT, width: '600px', height: '877px', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await b.close();
  if (errors.length) console.log('page errors:', errors);
  console.log(`${path.basename(OUT)}: ${n} bet, ${(fs.statSync(OUT).size / 1048576).toFixed(1)} MB`);
})().catch(e => { console.error(e); process.exit(1); });
