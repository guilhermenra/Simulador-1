const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 const page=await context.newPage();const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400&&r.url().includes('127.0.0.1:8765'))errors.push(r.status()+' '+r.url())});
 await page.goto('http://127.0.0.1:8765/index.html');
 const study=()=>page.locator('body > nav').getByRole('button',{name:'Central de estudos',exact:true}).click();
 assert.equal(await page.evaluate(()=>save()),true,'legacy save wrappers must return the real persistence status');
 await study();
 const shell=page.locator('.study-shell'),detail=page.locator('.study-detail');
 await shell.waitFor();
 assert.equal(await page.locator('.study-lesson').count(),14);
 assert.match(await page.locator('.study-progress').innerText(),/0 de 14/);
 assert.match(await detail.innerText(),/ESXi 7\.0 and later/);
 assert.equal(await page.locator('.study-step-head .study-ok').count(),0);
 // A manual acknowledgment cannot replace actual VM state.
 await detail.getByRole('checkbox').check();
 await detail.getByRole('button',{name:'Verificar e concluir'}).click();
 assert.match(await detail.getByRole('status').innerText(),/requisitos pendentes/);
 assert.equal(await page.evaluate(()=>LabStudyRC920.summary(data).done),0);
 // Confirm the first task opens the real inventory, without making a VM.
 await detail.getByRole('button',{name:'Abrir área'}).first().click();
 assert.equal(await page.evaluate(()=>view),'vms');
 assert.equal(await page.evaluate(()=>data.vms.some(v=>v.name===LabStudyRC920.DC)),false);
 await study();
 // Fixture representing completed wizard state; actual create/install wizards covered in rc9 regression.
 await page.evaluate(()=>{
   data.vms.push({...JSON.parse(JSON.stringify(data.vms[0])),id:92001,name:LabStudyRC920.DC,cpu:2,ram:4,disk:60,net:'LAB-LAN',on:true,installed:true,
      setup90:{partitionGB:60,scheme:'GPT',fs:'NTFS'},guest74:{hostname:'estudo-dc01',ip:'192.0.2.10',prefix:24,gateway:'192.0.2.1',dns:'192.0.2.10'}});
   save();render();
 });
 assert.equal(await page.locator('.study-step-head .study-ok').count(),4);
 await detail.getByRole('button',{name:'Verificar e concluir'}).click();
 assert.match(await detail.getByRole('status').innerText(),/Laboratório concluído/);
 assert.match(await page.locator('.study-progress').innerText(),/1 de 14/);
 // Progress survives browser reload and backup encode/decode.
 await page.reload();await study();
 assert.match(await page.locator('.study-progress').innerText(),/1 de 14/);
 assert.equal(await page.evaluate(()=>JSON.parse(JSON.stringify(data.studyRC920)).vm.manual.explain),true);
 await page.locator('.study-lesson').filter({hasText:'Criar e instalar a primeira VM Windows'}).click();
 assert.match(await detail.innerText(),/Conclusão registrada anteriormente/);
 // Course UI must not overlap or overflow on desktop or mobile.
 for(const width of [1920,1280,768,360]){
   await page.setViewportSize({width,height:900});
   const layout=await shell.evaluate(e=>{const r=e.getBoundingClientRect(),side=e.querySelector('.study-sidebar').getBoundingClientRect(),detail=e.querySelector('.study-detail').getBoundingClientRect();return {r:r.right,side:side.right,detail:detail.right,viewport:innerWidth};});
   assert.ok(layout.r<=layout.viewport+1&&layout.side<=layout.viewport+1&&layout.detail<=layout.viewport+1,JSON.stringify(layout));
 }
 await page.setViewportSize({width:1280,height:900});
 // All courses are selectable and have actionable instructions.
 for(let i=0;i<14;i++){
   await page.locator('.study-lesson').nth(i).click();
   assert.ok(await page.locator('.study-step').count()>=2);
   assert.ok(await detail.getByRole('button',{name:'Abrir área'}).count()>=2);
 }
 // Return to the same learning area from host and NetApp mode.
 await page.locator('.study-lesson').filter({hasText:'ONTAP: SVM, LIF, volume NFS e datastore'}).click();
 await detail.getByRole('button',{name:'Abrir área'}).first().click();
 assert.equal(await page.evaluate(()=>nt05),true);
 await page.locator('header .lab-menu summary').filter({hasText:/^Learning & help$/}).click();
 await page.locator('header').getByRole('button',{name:'Central de estudos',exact:true}).click();
 assert.match(await detail.innerText(),/ONTAP: SVM/);
 await detail.getByRole('button',{name:'Abrir área'}).nth(3).click();
 assert.equal(await page.evaluate(()=>mode03),'host');
 await page.locator('header .lab-menu summary').filter({hasText:/^Learning & help$/}).click();
 await page.locator('header').getByRole('button',{name:'Central de estudos',exact:true}).click();
 assert.match(await detail.innerText(),/ONTAP: SVM/);
 // Independent guide can be opened next to the app without reading/writing its inventory.
 const before=await page.evaluate(()=>localStorage.getItem('it-infrastructure-lab-v01'));
 const guide=await context.newPage();
 guide.on('pageerror',e=>errors.push(e.message));
 await guide.goto('http://127.0.0.1:8765/study-guide.html?lesson=dhcp');
 assert.match(await guide.locator('#guide-detail').innerText(),/DHCP: escopo/);
 assert.equal(await guide.locator('#guide-list button').count(),14);
 assert.equal(await guide.locator('#guide-detail input').count(),0);
 await guide.locator('#guide-list button').filter({hasText:'GPO: OU'}).click();
 assert.match(await guide.locator('#guide-detail').innerText(),/gpupdate \/force/);
 assert.equal(await page.evaluate(()=>localStorage.getItem('it-infrastructure-lab-v01')),before);
 await guide.close();
 assert.deepEqual(errors,[]);
 console.log('PASS RC9.20 study: 14 lessons, no automatic bypass, real inventory navigation, manual and automatic completion, reload persistence, responsive layout, host/NetApp return, read-only companion page, no JS errors');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
