// Run after a production build, with scripts/preview-headers.py running in another shell.
// Optional CHROMIUM_PATH selects a locally installed Chromium; defaults to Playwright.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const origin=process.env.PORTFOLIO_ORIGIN||'http://127.0.0.1:4173';
const hosted=origin.startsWith('https://');
const html=readFileSync('dist/index.html','utf8');
const js=html.match(/src="(\/assets\/[^"]+\.js)"/)[1];
const expectedCss=html.match(/href="(\/assets\/[^"]+\.css)"/)[1];
if(hosted){
 let matched=false;
 for(let attempt=0;attempt<24;attempt++){
   try{
     const r=await fetch(origin+'/',{cache:'no-store',signal:AbortSignal.timeout(6000)});
     const h=await r.text();
     if(r.ok&&h.includes(js)&&h.includes(expectedCss)){matched=true;break;}
   }catch{/* preview may still be deploying */}
   await new Promise(resolve=>setTimeout(resolve,3000));
 }
 assert.ok(matched,'Hosted preview assets do not match the locally built release');
}
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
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
 assert.ok(headers['permissions-policy'].includes('geolocation=()'));
 assert.equal(headers['cross-origin-opener-policy'],'same-origin');
 assert.equal(headers['set-cookie'],undefined);
 if(hosted){
   assert.match(headers['strict-transport-security'],/max-age=31536000/);
   assert.match(headers['content-security-policy'],/upgrade-insecure-requests/);
   assert.match(headers['x-robots-tag'],/noindex/i);
   const insecure=await context.request.get(origin.replace('https:','http:')+'/',{maxRedirects:0});
   assert.ok([301,302,307,308].includes(insecure.status()),'Expected HTTPS redirect');
   assert.match(insecure.headers().location,/^https:\/\//);
 }
 const schema=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
 const hash=createHash('sha256').update(schema).digest('base64');
 assert.ok(headers['content-security-policy'].includes("'sha256-"+hash+"'"));
 assert.ok(headers['content-security-policy'].includes("script-src-attr 'none'"));
 assert.ok(headers['content-security-policy'].includes("frame-ancestors 'none'"));
 assert.equal(headers['x-content-type-options'],'nosniff');
 assert.equal(headers['x-frame-options'],'DENY');
 assert.equal(headers['referrer-policy'],'no-referrer');
 const jsResponse=await context.request.get(origin+js);
 assert.match(jsResponse.headers()['cache-control'],/immutable/);
 await page.locator('.orbital-render[data-ready=true]').waitFor({timeout:20000});
 await page.getByRole('button',{name:'Pause orbital animation'}).click();
 const widths=[];
 for(const width of [320,390,768,1024,1440]){
   await page.setViewportSize({width,height:844});
   for(const lang of ['en','cs']){
      await page.getByRole('button',{name:lang==='en'?'Switch language to English':'Přepnout jazyk do češtiny'}).click();
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const layout=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('body *')].filter(el=>{const box=el.getBoundingClientRect();return box.right>innerWidth+1&&box.width>0}).slice(0,8).map(el=>el.tagName+'.'+String(el.className).slice(0,100))}));
      const scrollWidth=layout.scrollWidth;assert.equal(scrollWidth,width,`Overflow at ${width}px / ${lang}: ${layout.overflow.join(', ')}`);
      widths.push({width,lang,scrollWidth});
   }
 }
 await page.getByRole('button',{name:'Switch language to English'}).click();
 await page.getByText('Privacy notice',{exact:true}).click();
 await page.getByText('Website operation.',{exact:true}).waitFor();
 assert.equal(audioRequests.length,0);
 assert.equal((await context.cookies()).length,0);
 assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
 // Netlify injects its review iframe only on deploy-preview aliases. CSP must block it;
 // no external requests are permitted. Report the exact expected platform message separately.
 const previewDrawerBlock=m=>hosted&&new URL(origin).hostname.startsWith('deploy-preview-')&&m.startsWith("Framing 'https://app.netlify.com/' violates the following Content Security Policy directive:")&&m.includes('The request has been blocked.');
 const blockedPreviewDrawerMessages=errors.filter(previewDrawerBlock);
 assert.deepEqual(external,[]);assert.deepEqual(errors.filter(m=>!previewDrawerBlock(m)),[]);assert.deepEqual(failed,[]);
 assert.equal((await context.request.get(origin+'/cv-public.pdf')).status(),200);
 const canonical='https://gianluigi-rossi-portfolio.netlify.app/';
 const sitemap=await context.request.get(origin+'/sitemap.xml');assert.equal(sitemap.status(),200);assert.ok((await sitemap.text()).includes('<loc>'+canonical+'</loc>'));
 const robots=await context.request.get(origin+'/robots.txt');assert.equal(robots.status(),200);assert.ok((await robots.text()).includes('Sitemap: '+canonical+'sitemap.xml'));
 assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),canonical);
 assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'),canonical);
 assert.match(await page.title(),/Gianluigi Rossi/);
 assert.ok((await page.locator('meta[name=description]').getAttribute('content')).length>50);
 const person=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
 assert.equal(person['@type'],'Person');assert.equal(person.url,canonical);
 assert.equal(await page.locator('h1').count(),1);
 const og=await context.request.get(origin+'/og-image.jpg');assert.equal(og.status(),200);assert.match(og.headers()['content-type'],/image\/jpeg/);
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const metricsPage=await mobile.newPage();
 await metricsPage.addInitScript(()=>{
   window.__portfolioMetrics={lcp:0,cls:0};
   new PerformanceObserver(list=>{for(const entry of list.getEntries())window.__portfolioMetrics.lcp=entry.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
   new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)window.__portfolioMetrics.cls+=entry.value;}).observe({type:'layout-shift',buffered:true});
 });
 await metricsPage.goto(origin+'/',{waitUntil:'load'});
 await metricsPage.waitForTimeout(1500);
 const performance=await metricsPage.evaluate(()=>{
   const n=window.performance.getEntriesByType('navigation')[0];
   const resources=window.performance.getEntriesByType('resource');
   return {dclMs:Math.round(n.domContentLoadedEventEnd),loadMs:Math.round(n.loadEventEnd),lcpMs:Math.round(window.__portfolioMetrics.lcp),cls:Number(window.__portfolioMetrics.cls.toFixed(3)),transferBytes:resources.reduce((sum,r)=>sum+r.transferSize,n.transferSize),resourceCount:resources.length};
 });
 await mobile.close();
 console.log(JSON.stringify({httpStatus:response.status(),cspHash:hash,securityHeaders:'PASS',immutableAssets:'PASS',responsive:widths,externalRequests:external.length,consoleErrors:errors.filter(m=>!previewDrawerBlock(m)).length,blockedPreviewDrawerCspMessages:blockedPreviewDrawerMessages.length,failedResponses:failed.length,cookies:0,localStorage:0,sessionStorage:0,audioRequestsBeforeOptIn:audioRequests.length,cvRobotsSitemap:'PASS',seoMetadata:'PASS',httpsOnlyChecks:hosted?'PASS':'NOT APPLICABLE (loopback)',performanceLabUnthrottledMobile:performance},null,2));
}finally{await browser.close();}
