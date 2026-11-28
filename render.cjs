const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
 for(const type of process.argv.slice(2)) {
 const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:2,timezoneId:'America/New_York'});
 await page.route('https://api.weather.gov/**',async route=>{try{const r=await route.fetch({headers:{...route.request().headers(),'User-Agent':'DMV First Warn automated weather graphics'},timeout:25000});await route.fulfill({response:r});}catch(e){await route.abort();}});
 await page.goto('file://'+path.resolve('source',type+'.html'));
 if(type==='current') {
 await page.waitForFunction(()=>!busy && updated && places.filter(p=>Number.isFinite(p.temp)).length>=12 && [bg,logo,map].every(i=>i.naturalWidth),null,{timeout:90000});
 await page.evaluate(async()=>{await document.fonts.load('900 34px Inter');await document.fonts.ready;draw();});
 } else {
 await page.waitForFunction(()=>document.querySelectorAll('.temp-text').length===8 && [...document.querySelectorAll('.temp-text')].every(e=>/^-?\d+°$/.test(e.textContent)),null,{timeout:90000});
 await page.evaluate(async()=>{await document.fonts.ready;await document.querySelector('.logo').decode();});
 }
 await page.addStyleTag({content:'#save,#savePNG,#refresh:not(img){visibility:hidden!important}'});
 const name=type==='current'?'current-temperatures':'hourly';
 await page.locator('.frame').screenshot({path:`public/${name}.png`,timeout:30000});
 await page.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
