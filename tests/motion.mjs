import { chromium, expect } from "@playwright/test";
const browser=await chromium.launch({channel:'chrome'});
try{
 for (const width of [1366,390,320]){
 const reduce=width===320;
 const p=await browser.newPage({viewport:{width,height:width===320?610:820},reducedMotion:reduce?'reduce':'no-preference'});
 p.setDefaultTimeout(11000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:4746/');
 await expect(p.locator('.departure')).toBeHidden({timeout:4000});
 const active=p.locator('.scene.current');
 const rig=p.locator('.lorry');
 const running=()=>rig.evaluate(el=>el.getAnimations().some(a=>a.playState==='running'));
 if (!reduce) {
   await expect.poll(running).toBe(true);
   await p.locator('.hero input:visible').first().focus();
   await expect(p.locator('.playback')).toHaveAttribute('aria-label','Play story');
   await expect.poll(running).toBe(false);
   await p.locator('.playback').click();
   await expect.poll(running).toBe(true);
 } else expect(await running()).toBe(false);
 if(!reduce)await expect(active).toHaveAttribute('data-index','1',{timeout:9100});
 else await expect(p.locator('.playback')).toHaveAttribute('aria-label','Play story');
 await p.locator('[data-slide="3"]').click();
 await expect(active).toHaveAttribute('data-index','3');
 await p.keyboard.press('ArrowRight');
 await expect(active).toHaveAttribute('data-index','0');
 await p.getByRole('button',{name:'Previous service',exact:true}).click();
 await expect(active).toHaveAttribute('data-index','3');
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
 expect(overflow).toBe(false);
 await p.locator('[data-shift="1"]').click();
 await expect(p.locator('.method-photo img.visible')).toHaveAttribute('data-media','cargo');
 await expect(p.locator('.method[open] summary')).toContainText('Customer returns');
 await p.locator('[data-shift="-1"]').click();
 await expect(p.locator('.service-label strong')).toHaveText('Shop dispatch');
 await p.locator('.method').last().locator('summary').click();
 await expect(p.locator('.service-label strong')).toHaveText('Document pouch');
 await expect(p.locator('.shutters')).toHaveCount(0);
 expect(errors).toEqual([]);
 console.log("Hero reel, chapter jumps and delivery gallery OK",width)
 await p.close();
 }
}finally{await browser.close()}
