import {test,expect} from '@playwright/test';
test('ambient audio advances after opt-in and volume controls work',async({page})=>{
  await page.addInitScript(()=>{
    const original=window.Audio;
    const instances: HTMLAudioElement[]=[];
    Object.defineProperty(window,'__testAudio',{value:instances});
    window.Audio=function(src?:string){const a=new original(src);instances.push(a);return a;} as unknown as typeof Audio;
  });
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const inspect=()=>page.evaluate(()=>{
    const list=(window as unknown as {__testAudio:HTMLAudioElement[]}).__testAudio;
    return list.filter(a=>a.src.includes('orbital-ambient')).map(a=>({time:a.currentTime,paused:a.paused,volume:a.volume,loop:a.loop}));
  });
  expect(await inspect()).toEqual([]);
  await page.getByRole('button',{name:'Sound off'}).click();
  await expect(page.getByRole('button',{name:'Sound on'})).toBeVisible();
  await expect.poll(async()=> (await inspect())[0]?.time ?? 0).toBeGreaterThan(.1);
  expect((await inspect())[0].loop).toBe(true);
  await page.getByRole('slider',{name:'Volume'}).focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  await expect.poll(async()=> (await inspect())[0].volume).toBeCloseTo(.05);
  await page.getByRole('button',{name:'Sound on'}).click();
  expect((await inspect())[0].paused).toBe(true);
});
test('textured scene, orbit controls and toggleable career history',async({page})=>{
  await page.goto('/');
  await expect(page.locator('.orbital-render[data-ready=true]')).toBeVisible();
  const paths=page.getByRole('button',{name:'Toggle orbital paths'});
  await paths.click(); await expect(paths).toHaveAttribute('aria-pressed','false');
  const zoom=page.getByRole('button',{name:'Zoom orbital scene'});
  await zoom.click(); await expect(zoom).toHaveAttribute('aria-pressed','true');
  const second=page.locator('.timeline-card').nth(1);
  await expect(second).not.toHaveAttribute('open','');
  await second.locator('summary').click();await expect(second).toHaveAttribute('open','');
  await expect(second.locator('li').first()).toBeVisible();
});
