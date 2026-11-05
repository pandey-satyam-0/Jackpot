import puppeteer from 'puppeteer-core';

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' });

  // Clear localStorage and reload for pristine default view
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({ path: 'C:/Users/Desktop/.gemini/antigravity/brain/f6e0d241-e564-4d92-bd66-6f890e4f304a/preview.png' });
  await browser.close();
  console.log('Final pristine screenshot captured!');
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});
