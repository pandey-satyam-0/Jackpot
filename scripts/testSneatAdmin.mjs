import puppeteer from 'puppeteer-core';

async function testSneat() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

  // 1. Capture Sneat Login
  await page.goto('http://localhost:5173/admin', { waitUntil: 'networkidle0' });
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'sneat_login_final.png' });
  console.log('1. Captured sneat_login_final.png');

  // 2. Actually Type Passcode and Submit
  await page.type('input[type="password"]', 'admin777');
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: 'sneat_dashboard_overview.png' });
  console.log('2. Captured sneat_dashboard_overview.png');

  // 3. Switch to 4-Digit Play Codes section via menu click
  const codesLink = await page.$('a[href="#section-codes"]');
  if (codesLink) await codesLink.click();
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'sneat_section_codes.png' });
  console.log('3. Captured sneat_section_codes.png');

  // 4. Switch to Players section via menu click
  const playersLink = await page.$('a[href="#section-players"]');
  if (playersLink) await playersLink.click();
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'sneat_section_players.png' });
  console.log('4. Captured sneat_section_players.png');

  // 5. Switch to Live Spins section via menu click
  const spinsLink = await page.$('a[href="#section-spins"]');
  if (spinsLink) await spinsLink.click();
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'sneat_section_spins.png' });
  console.log('5. Captured sneat_section_spins.png');

  // 6. Verify Slot Game on /
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'slot_game_verify.png' });
  console.log('6. Verified Slot Game on /');

  await browser.close();
  console.log('All Sneat screenshots captured successfully!');
}

testSneat().catch(err => {
  console.error(err);
  process.exit(1);
});
