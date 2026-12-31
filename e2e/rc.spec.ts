import {test,expect} from '@playwright/test';

test('offscreen 3D is deferred, then loads on demand',async({page})=>{
  await page.setViewportSize({width:390,height:500});
  const requests:string[]=[];
  page.on('request',r=>requests.push(r.url()));
  await page.goto('/');
  await page.waitForTimeout(1000);
  expect(requests.some(r=>r.includes('/visuals/earth/earth-day-'))).toBe(false);
  await expect(page.locator('.orbital-render canvas')).toHaveCount(0);
  await page.locator('.orbital-viewport').scrollIntoViewIfNeeded();
  await expect(page.locator('.orbital-render[data-ready=true]')).toBeVisible({timeout:20000});
  expect(requests.some(r=>r.includes('/visuals/earth/earth-day-'))).toBe(true);
});

test('keyboard navigation and language choice',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Skip to content'})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
  const menu=page.getByRole('button',{name:'Toggle navigation menu'});
  await menu.click();await expect(menu).toHaveAttribute('aria-expanded','true');
  await page.getByRole('navigation').getByRole('link',{name:'Experience'}).focus();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();await expect(menu).toHaveAttribute('aria-expanded','false');
  await page.getByRole('button',{name:'Přepnout jazyk do češtiny'}).click();
  await expect(page.locator('html')).toHaveAttribute('lang','cs');
  await expect(page.getByRole('button',{name:'Zvuk vypnutý'})).toBeVisible();
  await expect(page.getByText('Ochrana osobních údajů',{exact:true})).toBeVisible();
});

test('no tracking or persistent settings, audio remains opt-in',async({page,context})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const external:string[]=[];const audio:string[]=[];
  page.on('request',r=>{if(!r.url().startsWith('http://localhost:5173/'))external.push(r.url());if(r.url().includes('/audio/'))audio.push(r.url());});
  await page.goto('/');
  await page.getByRole('button',{name:'Přepnout jazyk do češtiny'}).click();
  await page.getByText('Ochrana osobních údajů',{exact:true}).click();
  expect(audio).toEqual([]);
  expect(external).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(()=>[localStorage.length,sessionStorage.length])).toEqual([0,0]);
});

test('privacy notice discloses the confirmed contact retention in both languages',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const notice=page.locator('.privacy-details');
  await notice.locator('summary').click();
  await expect(notice).toContainText('Gianluigi Rossi');
  await expect(notice).toContainText('12 months after the last contact');
  await expect(notice.getByRole('link',{name:'Netlify DPA'})).toHaveAttribute('href','https://www.netlify.com/gdpr-ccpa/');
  await expect(notice.getByRole('link',{name:'Google data transfer frameworks'})).toBeVisible();
  await page.getByRole('button',{name:'Přepnout jazyk do češtiny'}).click();
  await expect(notice).toContainText('12 měsíců od posledního kontaktu');
  await expect(notice.getByRole('link',{name:'Netlify DPA'})).toBeVisible();
});
