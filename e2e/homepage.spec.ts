import { test, expect } from '@playwright/test';
test('homepage, new projects and navigation', async ({page})=>{
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Engineering');
  await expect(page.getByRole('navigation')).toBeVisible();
  await page.getByRole('navigation').getByRole('link',{name:'Experience'}).click();
  await expect(page).toHaveURL(/#experience/);
  await expect(page.getByRole('heading',{name:'Ground Segment Infrastructure & Operations Expert'})).toBeVisible();
  for(const name of ['ExoSpace','Rewebra AI','GALAXIA','Maleficum']) await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();
});
test('mobile menu and no horizontal overflow', async ({page})=>{
  await page.setViewportSize({width:390,height:844}); await page.goto('/');
  const menu=page.getByRole('button',{name:'Toggle navigation menu'}); await expect(menu).toBeVisible(); await menu.click();
  await expect(page.getByRole('navigation')).toBeVisible(); await page.getByRole('navigation').getByRole('link',{name:'Projects',exact:true}).click();
  await expect(page).toHaveURL(/#innovation/); await expect(menu).toHaveAttribute('aria-expanded','false');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
test('language, privacy and CV', async ({page,request})=>{
  await page.goto('/'); await page.getByRole('button',{name:'Přepnout jazyk do češtiny'}).click();
  await expect(page.locator('html')).toHaveAttribute('lang','cs'); await expect(page.locator('h1')).toContainText('Inženýrství');
  await page.getByRole('button',{name:'Switch language to English'}).click();
  await page.getByText('Privacy notice',{exact:true}).click(); await expect(page.getByText('This personal portfolio is operated',{exact:false})).toBeVisible();
  const cv=await request.get('/cv-public.pdf'); expect(cv.ok()).toBeTruthy(); expect(cv.headers()['content-type']).toContain('pdf');
});
test('no audio by default, control and reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'}); const sounds:string[]=[]; page.on('request',r=>{if(r.url().includes('/audio/'))sounds.push(r.url())});
 await page.goto('/'); await expect(page.getByRole('button',{name:'Sound off'})).toHaveAttribute('aria-pressed','false');
 expect(sounds).toHaveLength(0); await page.locator('.orbital-viewport').scrollIntoViewIfNeeded();
 await expect(page.locator('.orbital-render[data-ready=true] canvas')).toBeVisible();
 await expect(page.getByRole('button',{name:'Play orbital animation'})).toBeVisible();
 await page.getByRole('button',{name:'Sound off'}).click(); await expect(page.getByRole('button',{name:'Sound on'})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Sound on'}).click(); await expect(page.getByRole('button',{name:'Sound off'})).toHaveAttribute('aria-pressed','false');
 await expect(page.getByRole('button',{name:'3D',exact:true})).toHaveAttribute('aria-pressed','true');
});
test('3D renders and user can disable it',async({page})=>{
 await page.goto('/'); await expect(page.locator('.orbital-render canvas')).toBeVisible(); await page.getByRole('button',{name:'Pause orbital animation'}).click();
 await expect(page.getByRole('button',{name:'Play orbital animation'})).toBeVisible();
 await page.getByRole('button',{name:'3D',exact:true}).click(); await expect(page.locator('.orbital-render canvas')).toHaveCount(0);
});
