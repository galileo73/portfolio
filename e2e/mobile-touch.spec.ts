import { test, expect } from '@playwright/test';

test.use({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true, deviceScaleFactor:2 });

test('touch drag rotates a paused globe on a mobile viewport', async ({page})=>{
  await page.goto('/');
  const scene=page.locator('.orbital-viewport');
  await scene.scrollIntoViewIfNeeded();
  const canvas=page.locator('.orbital-render[data-ready=true] canvas');
  await expect(canvas).toBeVisible({timeout:20000});
  await page.getByRole('button',{name:'Pause orbital animation'}).click();
  await expect(page.getByRole('button',{name:'Play orbital animation'})).toBeVisible();
  const before=await canvas.screenshot({animations:'disabled'});
  const rect=await canvas.boundingBox();
  if(!rect)throw new Error('Missing canvas geometry');
  const x=rect.x+rect.width*.30,y=rect.y+rect.height*.50;
  const session=await page.context().newCDPSession(page);
  try{
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    for(let i=1;i<=5;i++)await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+i*18,y}]});
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await expect.poll(async()=> !(await canvas.screenshot({animations:'disabled'})).equals(before)).toBe(true);
  }finally{await session.detach();}
});
