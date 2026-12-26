const {chromium} = require('playwright');
const screenshots = process.argv.includes('--screenshots');
const assert = require('node:assert/strict');
const dir = require('path').resolve('WhoSent');
(async () => {
 const context = await chromium.launchPersistentContext('', {
   channel: process.argv[2] || 'chromium', headless:true,
   ignoreDefaultArgs:['--disable-extensions'],
   args:['--enable-unsafe-extension-debugging']
 });
 try {
  const page = context.pages()[0];
  page.setDefaultTimeout(4000);
  const session = await context.browser().newBrowserCDPSession();
  let id;
  try {
    ({id} = await session.send('Extensions.loadUnpacked',{path:dir}));
  } catch(e) {
    console.log(e.message);
    await page.goto('chrome://extensions');
    id = await page.locator('extensions-item').filter({hasText:'WhoSent'}).first().getAttribute('id');
  }
  console.log('Loaded',id);
  const errors = [];
  page.on('console', msg=>console.log(msg.text()));
  context.on('weberror',e=>errors.push(e.error().message));
  await context.route('https://mail.google.com/**',r=>r.fulfill({contentType:'text/html',body:
   '<table><tr class="zA" onclick="window.opened=true"><td class="yW"><span class="zF" email="a@example.org">Alex</span></td><td><div class="y6">Hello</div></td></tr></table><div email="other@example.org">Body</div>'}));
  await page.goto('https://mail.google.com/mail/u/0/#inbox');
  const label = page.locator('.ws-text').first();
  await page.getByText('@example.org',{exact:true}).waitFor();
  assert.equal(await page.locator('.ws-address').count(),1);
  await context.grantPermissions(['clipboard-read','clipboard-write'],{origin:'https://mail.google.com'});
  await page.locator('.ws-address button').click();
  await page.getByText('✓').waitFor();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'a@example.org');
  assert.ok(!await page.evaluate(()=>window.opened));
  const popup = await context.newPage();
  popup.setDefaultTimeout(4000);
  await popup.goto('chrome-extension://'+id+'/popup.html');
  await popup.locator('[value=full]').check();
  await page.getByText('a@example.org',{exact:true}).waitFor();
  await popup.locator('[value=only]').check();
  await page.locator('.ws-text strong').waitFor();
  await page.getByText('Alex').waitFor();
  assert.equal(await label.textContent(),'a@example.org');
  await popup.getByText('Victor Von Doom').waitFor();
  assert.match(await popup.locator('#address').textContent(),/^victor@example.com/);
  if (screenshots) await popup.locator('body').screenshot({path:'WhoSent-preview.png'});
  await popup.locator('#sent').uncheck();
  await page.evaluate(()=>location.hash='sent');
  await label.waitFor({state:'detached'});
  await page.getByText('Alex').waitFor();
  await popup.locator('#sent').check();
  await label.waitFor();
  await page.evaluate(()=>{
    const row=document.querySelector('tr');
    row.querySelector('[email]').setAttribute('email','b@example.org');
    row.insertAdjacentHTML('afterend','<tr class="zA"><td class="yW"><span email="c@example.org">Chris</span></td></tr>');
  });
  await page.getByText('c@example.org',{exact:true}).waitFor();
  assert.equal(await label.textContent(),'b@example.org');
  await popup.reload();
  await popup.locator('[value=only]:checked').waitFor();
  await popup.locator('#enabled').uncheck();
  await label.waitFor({state:'detached'});
  await page.getByText('Alex').waitFor();
  if (screenshots) {
    await page.setContent(require('node:fs').readFileSync('docs/demo.html','utf8'));
    await page.locator('body').screenshot({path:'docs/before.png'});
    await popup.locator('#enabled').check();
    await page.locator('.ws-text strong').first().waitFor();
    assert.equal(await page.locator('.ws-text').count(),3);
    await page.locator('body').screenshot({path:'docs/after.png'});
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: labels, copy, display modes, Sent, dynamic rows, persistence, disable');
 } finally {await context.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
