// Run after a production build, with scripts/preview-headers.py running in another shell.
// Optional CHROMIUM_PATH selects a locally installed Chromium; defaults to Playwright.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const origin=process.env.PORTFOLIO_ORIGIN||'http://127.0.0.1:4173';
const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']}:{});
try {
 const context=await browser.newContext({viewport:{width:1440,height:950}});
 const page=await context.newPage();
 const errors=[], external=[], failed=[], audioRequests=[];
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(!r.url().startsWith(origin+'/'))external.push(r.url());if(r.url().includes('/audio/'))audioRequests.push(r.url())});
 page.on('response',r=>{if(r.status()>=400)failed.push(r.url()+': '+r.status())});
 const response=await page.goto(origin+'/');
 assert.equal(response.status(),200);
 const headers=response.headers();
 const html=readFileSync('dist/index.html','utf8');
 const schema=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
 const hash=createHash('sha256').update(schema).digest('base64');
 assert.ok(headers['content-security-policy'].includes("'sha256-"+hash+"'"));
 assert.ok(headers['content-security-policy'].includes("script-src-attr 'none'"));
 assert.ok(headers['content-security-policy'].includes("frame-ancestors 'none'"));
 assert.equal(headers['x-content-type-options'],'nosniff');
 assert.equal(headers['x-frame-options'],'DENY');
 assert.equal(headers['referrer-policy'],'no-referrer');
 const js=html.match(/src="(\/assets\/[^"]+\.js)"/)[1];
 const jsResponse=await context.request.get(origin+js);
 assert.match(jsResponse.headers()['cache-control'],/immutable/);
 await page.locator('.orbital-render[data-ready=true]').waitFor({timeout:20000});
 await page.getByRole('button',{name:'Pause orbital animation'}).click();
 const widths=[];
 for(const width of [320,390,768,1024,1440]){
   await page.setViewportSize({width,height:844});
   for(const lang of ['en','cs']){
      await page.getByRole('button',{name:lang==='en'?'Switch language to English':'Přepnout jazyk do češtiny'}).click();
      const scrollWidth=await page.evaluate(()=>document.documentElement.scrollWidth);assert.equal(scrollWidth,width);
      widths.push({width,lang,scrollWidth});
   }
 }
 await page.getByRole('button',{name:'Switch language to English'}).click();
 await page.getByText('Privacy notice',{exact:true}).click();
 await page.getByText('Website operation.',{exact:true}).waitFor();
 assert.equal(audioRequests.length,0);
 assert.equal((await context.cookies()).length,0);
 assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
 assert.equal((await context.request.get(origin+'/cv-public.pdf')).status(),200);
 const sitemap=await context.request.get(origin+'/sitemap.xml');assert.equal(sitemap.status(),200);
 const robots=await context.request.get(origin+'/robots.txt');assert.equal(robots.status(),200);
 console.log(JSON.stringify({httpStatus:response.status(),cspHash:hash,securityHeaders:'PASS',immutableAssets:'PASS',responsive:widths,externalRequests:external.length,consoleErrors:errors.length,failedResponses:failed.length,cookies:0,localStorage:0,sessionStorage:0,audioRequestsBeforeOptIn:audioRequests.length,cvRobotsSitemap:'PASS',httpsOnlyChecks:'NOT TESTED'},null,2));
}finally{await browser.close();}
