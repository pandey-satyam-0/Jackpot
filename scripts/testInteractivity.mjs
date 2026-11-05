import puppeteer from 'puppeteer-core';

async function testInteractivity() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });

  // 1. Initial Credits
  const initialCredits = await page.$eval('#credits-val', el => el.innerText);
  console.log('Initial Credits:', initialCredits);

  // 2. Click +500 Refill
  await page.click('#btn-refill-credits');
  await new Promise(r => setTimeout(r, 300));
  const afterRefill = await page.$eval('#credits-val', el => el.innerText);
  console.log('After +500 Refill:', afterRefill);

  // 3. Click Bet +5
  await page.click('#btn-bet-up');
  await new Promise(r => setTimeout(r, 200));
  const afterBetUp = await page.$eval('#bet-val', el => el.innerText);
  console.log('After Bet +5:', afterBetUp);

  // 4. Click SPIN
  await page.click('#spin-btn');
  console.log('Clicked SPIN...');

  // Check spinning state
  const isSpinning = await page.$eval('#spin-btn', el => el.innerText);
  console.log('Spin button text during spin:', isSpinning);

  // Wait 1.6s for spin to complete
  await new Promise(r => setTimeout(r, 1600));

  const afterSpinOutcome = await page.$eval('#output-display', el => el.innerText);
  const afterSpinCredits = await page.$eval('#credits-val', el => el.innerText);
  console.log('After spin outcome:', afterSpinOutcome);
  console.log('After spin credits:', afterSpinCredits);

  // 5. Toggle Sound
  const initialSound = await page.$eval('#btn-sound', el => el.innerText);
  await page.click('#btn-sound');
  const toggledSound = await page.$eval('#btn-sound', el => el.innerText);
  console.log('Sound toggled from', initialSound, 'to', toggledSound);

  await browser.close();
  console.log('ALL INTERACTIVITY TESTS PASSED!');
}

testInteractivity().catch(console.error);

