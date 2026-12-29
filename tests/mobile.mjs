import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined });
const server = await preview({ base: '/', preview: { host: '127.0.0.1', port: 0 } });
const url = server.resolvedUrls.local[0];
const errors = [];
try {
  const page = await browser.newPage({ hasTouch: true, isMobile: true });
  page.setDefaultTimeout(3000);
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  const tap = selector => page.locator(selector).tap();
  const box = selector => page.locator(selector).boundingBox();
  const sizes = [[320,568],[390,844],[844,390],[568,320],[667,375],[768,1024],[960,540],[412,412],[480,340],[1024,768]];
  for (const [width,height] of sizes) {
    await page.setViewportSize({width,height});
    await tap('#levelsBtn');
    await tap('#doorGrid button:last-child');
    await page.waitForSelector('#touchControls');
    const board = await box('canvas');
    const buttons = await page.locator('#touchControls button:visible').all();
    assert.equal(buttons.length, 8);
    for (const button of buttons) {
      const { x,y,width:w,height:h } = await button.boundingBox();
      assert.ok(x>=0 && y>=0 && x+w<=width && y+h<=height && w>=44 && h>=44);
      assert.ok(x+w<=board.x || x>=board.x+board.width || y+h<=board.y || y>=board.y+board.height,
        'Controls must not obscure the level');
    }
    const stats = await box('#touchDeaths');
    const jumpButton = await box('[data-key="jump"]');
    assert.ok(stats.y + stats.height <= jumpButton.y);
    assert.match(await page.textContent('#touchLevel'), /10$/);
    await tap('#touchHome');
    console.log('Passed',width,height);
  }

  await page.setViewportSize({width:844,height:390});
  await tap('#playBtn');
  const session = await page.context().newCDPSession(page);
  const touch = (type,...touchPoints) => session.send('Input.dispatchTouchEvent',{type,touchPoints});
  const point = async (key,id) => {
    const {x,y,width,height} = await box('[data-key="'+key+'"]');
    return {id,x:x+width/2,y:y+height/2};
  };
  const right = await point('right',1);
  const jump = await point('jump',2);
  await touch('touchStart',right);
  await touch('touchStart',right,jump);
  assert.equal(await page.locator('.pressed').count(),2);
  await touch('touchMove',await point('left',1),jump);
  await page.waitForSelector('[data-key="left"].pressed');
  await touch('touchCancel');
  assert.equal(await page.locator('.pressed').count(),0);
  await tap('#touchPebble');
  await page.waitForSelector('#touchPebble:disabled');
  await tap('#touchMute');
  assert.equal(await page.textContent('#touchMute'),'Unmute');
  await tap('#touchRetry');
  assert.equal(await page.textContent('#touchDeaths'), 'Deaths 1');
  await tap('#touchLevels');
  await tap('#hubOverlay [data-mode="hard"]');
  await tap('#doorGrid button:first-child');
  assert.equal(await page.isVisible('#touchPebble'),false);
  await page.setViewportSize({width:390,height:844});
  await tap('#touchLevels');
  await tap('#hubOverlay [data-mode="normal"]');
  await tap('#hubCloseBtn');
  assert.equal(await page.isVisible('#touchPebble'),false);
  await tap('#touchHome');
  const desktop = await browser.newPage();
  desktop.on('pageerror', error => errors.push(error.message));
  await desktop.goto(url);
  await desktop.keyboard.press('Enter');
  await desktop.waitForSelector('#titleOverlay:not(.visible)',{state:'attached',timeout:3000});
  assert.equal(await desktop.isVisible('#touchControls'),false);
  await desktop.keyboard.press('Escape');
  await desktop.waitForSelector('#hubOverlay.visible',{timeout:3000});
  assert.deepEqual(errors,[]);
  console.log('Passed multi-touch, action buttons, mode selection and desktop keyboard');
} finally {
  await browser.close();
  server.httpServer.close();
}
