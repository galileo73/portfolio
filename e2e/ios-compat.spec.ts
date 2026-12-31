import {test,expect} from "@playwright/test";

test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});

test("mobile starts in animated 3D without manual activation",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
  const scene=page.locator(".orbital-viewport");
  await scene.scrollIntoViewIfNeeded();
  await expect(scene.getByRole("button",{name:"3D",exact:true})).toHaveAttribute("aria-pressed","true");
  const canvas=scene.locator(".orbital-render[data-ready=true] canvas");
  await expect(canvas).toBeVisible({timeout:20000});
  await expect(scene.getByRole("button",{name:"Pause orbital animation"})).toBeVisible();
  const before=await canvas.screenshot({animations:"disabled"});
  await expect.poll(async()=>!(await canvas.screenshot({animations:"disabled"})).equals(before),{timeout:10000}).toBe(true);
});

test("reduced motion starts in static 3D with an explicit play control",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  expect(await page.evaluate(()=>matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
  const scene=page.locator(".orbital-viewport");
  await scene.scrollIntoViewIfNeeded();
  await expect(scene.getByRole("button",{name:"3D",exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(scene.getByText("Illustrative model · no live telemetry",{exact:true})).toHaveCount(1);
  const canvas=scene.locator(".orbital-render[data-ready=true] canvas");
  await expect(canvas).toBeVisible({timeout:20000});
  const play=scene.getByRole("button",{name:"Play orbital animation"});
  await expect(play).toBeVisible();
  const still=await canvas.screenshot({animations:"disabled"});
  await page.waitForTimeout(500);
  expect((await canvas.screenshot({animations:"disabled"})).equals(still)).toBe(true);
  await play.click();
  await expect(scene.getByRole("button",{name:"Pause orbital animation"})).toBeVisible();
  const before=await canvas.screenshot({animations:"disabled"});
  await expect.poll(async()=>!(await canvas.screenshot({animations:"disabled"})).equals(before),{timeout:10000}).toBe(true);
});

test("WebGL unavailable switches automatically to an animated CPU-rendered globe",async({page})=>{
  await page.addInitScript(()=>{
    const getContext=HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype,"getContext",{configurable:true,value:function(this:HTMLCanvasElement,type:string,...args:unknown[]){
      if(type.startsWith("webgl")||type==="experimental-webgl")return null;
      return Reflect.apply(getContext,this,[type,...args]);
    }});
  });
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
  const scene=page.locator(".orbital-viewport");
  await scene.scrollIntoViewIfNeeded();
  const canvas=scene.locator(".orbital-compatible[data-ready=true] canvas");
  await expect(canvas).toBeVisible({timeout:20000});
  await expect(scene.getByText("Compatible mode · swipe to rotate")).toBeVisible();
  const before=await canvas.screenshot({animations:"disabled"});
  await expect.poll(async()=>!(await canvas.screenshot({animations:"disabled"})).equals(before),{timeout:10000}).toBe(true);
  await scene.getByRole("button",{name:"Pause orbital animation"}).click();
  await expect(scene.getByRole("button",{name:"Play orbital animation"})).toBeVisible();
});
