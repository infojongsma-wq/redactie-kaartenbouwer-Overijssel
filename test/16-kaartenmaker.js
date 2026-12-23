const { chromium } = require('playwright');
const fs = require('fs');
const UIT = (process.env.KB_UIT || '/tmp/kb-testbeelden/')
if (!fs.existsSync(UIT)) fs.mkdirSync(UIT, { recursive: true });
const bestand = __dirname + '/../dist/kaartenmaker-overijssel.html';

/* Wat hier getoetst wordt: de Kaartenmaker start leeg, leest een CSV met
   decimale komma's goed in, plaatst een marker onder de muis, en levert een PNG
   die bij een transparante ondergrond ook echt doorzichtig is. Bij stap 1: de keuze
   voor plaatsnamen, en rivieren en wegen die zonder omgeving binnen het gebied blijven.
   Verwacht: 3 gemeenten, Dalfsen 1,6, een afwijking van 0 px en alfa 0; precies de
   gekozen plaatsen; en zonder omgeving hooguit een paar px buiten het gebied. Verder:
   de vermelding van de kaartdata blijft staan als je alle tekst weghaalt, een klik op
   de uitleg bij Gemeentenamen verandert niets, en Opslaan blijft in een smal venster
   in beeld. */
(async () => {
  const browser = await chromium.launch(process.env.KB_CHROME ? { executablePath: process.env.KB_CHROME } : {});
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })).newPage();
  const fouten = [];
  page.on('console', m => { if (m.type() === 'error') fouten.push('CONSOLE: ' + m.text()); });
  page.on('pageerror', e => fouten.push('PAGEERROR: ' + e.message));
  await page.goto('file://' + bestand); await page.waitForTimeout(1000);
  const kaart = () => page.evaluate(() => JSON.parse(localStorage.getItem('rtvoost-kaart-concept')));

  console.log('start met venster  :', await page.textContent('#dialog h2'));
  await page.click('[data-blank="choro"]'); await page.waitForTimeout(400);
  console.log('titel leeg         :', JSON.stringify((await kaart()).text.title));

  const namen = () => page.evaluate(() => [...document.querySelectorAll('#mapHost svg circle[r="2.8"] + text')].map(t => t.textContent).join(', '));
  for (const v of ['zwolle', 'vier', 'tien']) { await page.selectOption('#f-show-places', v); await page.waitForTimeout(200); console.log(('plaatsen ' + v).padEnd(19) + ':', await namen()); }
  await page.click('.fh:has-text("Deze gaan uit")');
  console.log('klik op uitleg     : gemeentenamen', (await kaart()).show.areaLabels);
  await page.click('[data-step="1"]'); await page.fill('#f-text-credit', ''); await page.waitForTimeout(200);
  console.log('voet zonder tekst  :', await page.evaluate(() => [...document.querySelectorAll('#mapHost svg text')].map(t => t.textContent).filter(t => /Kaartdata/.test(t)).join()));
  await page.fill('#f-text-credit', 'Kaart: RTV Oost'); await page.click('[data-step="0"]');
  await page.setViewportSize({ width: 1040, height: 900 }); await page.waitForTimeout(150);
  console.log('Opslaan op 1040 px :', await page.evaluate(() => document.querySelector('#btnSave').getBoundingClientRect().right <= innerWidth ? 'in beeld' : 'BUITEN BEELD'));
  await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(150);
  await page.selectOption('#f-show-places', 'eigen'); await page.waitForTimeout(200);
  await page.fill('#plQ', 'giethoorn'); await page.click('#plList label'); await page.click('#plChips button'); await page.waitForTimeout(200);
  console.log('zelf gekozen       :', await namen());

  /* hoe ver steekt een rivier of weg buiten het gebied uit, in beeldpunten van de kaart */
  const buiten = () => page.evaluate(() => {
    const svg = document.querySelector('#mapHost svg'), vlak = [...svg.querySelectorAll('path.rk-a')];
    const pt = svg.createSVGPoint(), binnen = (x, y) => { pt.x = x; pt.y = y; return vlak.some(v => v.isPointInFill(pt)); };
    let max = 0;
    svg.querySelectorAll('path[stroke-linejoin="round"][pointer-events="none"][fill="none"]:not(.rk-hl)').forEach(l => {
      for (let i = 0, n = l.getTotalLength(); i < n; i += 4) { const p = l.getPointAtLength(i); let r = 0; while (r < 60 && ![0, 1, 2, 3, 4, 5, 6, 7].some(h => binnen(p.x + r * Math.cos(h * Math.PI / 4), p.y + r * Math.sin(h * Math.PI / 4)))) r += 2; max = Math.max(max, r); }
    });
    return max >= 60 ? 'ver buiten het gebied' : max + ' px buiten het gebied';
  });
  await page.click('label:has(#f-show-rivers)'); await page.click('label:has(#f-show-roads)'); await page.waitForTimeout(200);
  console.log('lijnen met omgeving:', await buiten());
  await page.click('label:has(#f-show-context)'); await page.waitForTimeout(300);
  console.log('zonder omgeving    :', await buiten());
  await page.screenshot({ path: UIT + 'kaartenmaker-zonder-omgeving.png' });
  await page.click('label:has(#f-show-context)'); await page.selectOption('#f-show-places', 'false');

  await page.click('[data-step="2"]');
  await page.setInputFiles('#fileCsv', { name: 'proef.csv', mimeType: 'text/csv', buffer: Buffer.from('Gemeente,Percentage\nDalfsen,"1,6"\nEnschede,"3,9"\nHengelo,"2,1"\n') });
  await page.waitForTimeout(500);
  await page.click('[data-imp="apply"]'); await page.waitForTimeout(300);
  let k = await kaart();
  console.log('ingelezen          :', Object.keys(k.data.rows).length, 'gemeenten, Dalfsen', k.data.rows.GM0148.r, 'met', k.data.dec, 'decimaal');

  await page.click('[data-act="tab"][data-v="locaties"]');
  // de eerste marker maakt ruimte bovenaan de kaart; daarom meten bij de tweede
  for (const p of [[1000, 420], [900, 520]]) {
    await page.click('[data-act="tool"][data-v="marker"]');
    await page.mouse.click(p[0], p[1]); await page.waitForTimeout(300);
  }
  console.log('marker t.o.v. klik :', await page.evaluate(() => {
    const svg = document.querySelector('#mapHost svg'), r = svg.getBoundingClientRect(), f = r.width / svg.viewBox.baseVal.width;
    const t = [...document.querySelectorAll('#mapHost [data-m]')].pop().getAttribute('transform').match(/[\d.]+/g).map(Number);
    return Math.round(Math.hypot(r.left + t[0] * f - 900, r.top + t[1] * f - 520)) + ' px';
  }));

  await page.click('[data-step="3"]');
  await page.click('[data-act="theme"][data-v="transp"]'); await page.waitForTimeout(300);
  await page.screenshot({ path: UIT + 'kaartenmaker-stijl.png' });
  await page.click('[data-step="5"]');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-act="png"][data-v="f169"]')]);
  await dl.saveAs(UIT + 'kaartenmaker-transparant.png');
  const png = 'data:image/png;base64,' + fs.readFileSync(UIT + 'kaartenmaker-transparant.png').toString('base64');
  console.log('PNG                :', await page.evaluate(async src => {
    const i = new Image(); i.src = src; await i.decode();
    const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
    const x = c.getContext('2d'); x.drawImage(i, 0, 0);
    return i.width + 'x' + i.height + ', alfa in de hoek ' + x.getImageData(3, 3, 1, 1).data[3];
  }, png));

  console.log('Roobert ontbreekt  :', await page.evaluate(() => document.querySelector('#fontw').hidden ? 'nee' : 'ja, met waarschuwing'));
  console.log('--- fouten ---'); console.log(fouten.length ? fouten.join('\n') : '(geen)');
  await browser.close();
})();
