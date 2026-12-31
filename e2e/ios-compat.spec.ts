import {test,expect} from "@playwright/test";

test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:"reduce"});

test("explicit 3D activation enables motion even when OS requests reduced motion",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  expect(await page.evaluate(()=>matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
  const scene=page.locator(".orbital-viewport");
  await scene.scrollIntoViewIfNeeded();
  await expect(scene.locator("canvas")).toHaveCount(0);
  await expect(scene.getByText("Illustrative model · no live telemetry",{exact:true})).toHaveCount(1);
  await scene.getByRole("button",{name:"2D",exact:true}).click();
  const canvas=scene.locator(".orbital-render[data-ready=true] canvas");
  await expect(canvas).toBeVisible({timeout:20000});
  await expect(scene.getByRole("button",{name:"Pause orbital animation"})).toBeVisible();
  const before=await canvas.screenshot({animations:"disabled"});
  await expect.poll(async()=>!(await canvas.screenshot({animations:"disabled"})).equals(before),{timeout:10000}).toBe(true);
});

test("WebGL unavailable switches to an animated CPU-rendered globe",async({page})=>{
  await page.addInitScript(()=>{
    const getContext=HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype,"getContext",{configurable:true,value:function(this:HTMLCanvasElement,type:string,...args:unknown[]){
      if(type.startsWith("webgl")||type==="experimental-webgl")return null;
      return Reflect.apply(getContext,this,[type,...args]);
    }});
  });
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  expect(await page.evaluate(()=>matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
  const scene=page.locator(".orbital-viewport");
  await scene.scrollIntoViewIfNeeded();
  await scene.getByRole("button",{name:"2D",exact:true}).click();
  const canvas=scene.locator(".orbital-compatible[data-ready=true] canvas");
  await expect(canvas).toBeVisible({timeout:20000});
  await expect(scene.getByText("Compatible mode · swipe to rotate")).toBeVisible();
  const before=await canvas.screenshot({animations:"disabled"});
  await expect.poll(async()=>!(await canvas.screenshot({animations:"disabled"})).equals(before),{timeout:10000}).toBe(true);
  await scene.getByRole("button",{name:"Pause orbital animation"}).click();
  await expect(scene.getByRole("button",{name:"Play orbital animation"})).toBeVisible();
});
