import { chromium } from 'playwright';
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('console', msg => {
    if (msg.type() === 'error') console.log('BROWSER_ERROR_LOG:', msg.text());
  });
  page.on('pageerror', error => console.log('REACT_CRASH:', error.stack));

  await page.goto('http://localhost:3001/');
  await page.waitForTimeout(1000);

  // Click on Find Blood
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const findBloodBtn = btns.find(b => b.textContent && b.textContent.includes('Find Blood'));
    if (findBloodBtn) findBloodBtn.click();
  });

  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'find_blood_error.png' });

  // Also dump body text to see what error boundary says
  const bodyText = await page.evaluate(() => document.body.innerText);
  console.log("BODY START\n", bodyText.substring(0, 1000), "\nBODY END");

  await browser.close();
})();
