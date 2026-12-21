const assert=require('node:assert/strict');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({headless:true});try{
 const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/index.html');
 // Isolated installed guest fixture; actual role install, promotion, DNS publishing, join and DHCP through UI.
 await page.evaluate(()=>{let base=data.vms[0];const mk=(id,name,ip)=>({...JSON.parse(JSON.stringify(base)),id,name,net:'LAB-LAN',on:true,installed:true,guest74:{hostname:name.toLowerCase(),ip,prefix:24,gateway:'192.0.2.1',dns:'192.0.2.53'},os75:{users:['Administrator'],roles:[],services:{DNS:false,DHCP:false,SSH:false}}});data.vms.push(mk(92201,'ESTUDO-DC01','192.0.2.10'),mk(92202,'ESTUDO-CLI01','192.0.2.20'));save();render();ddiManagerRC922();});
 const dialog=page.locator('dialog[open]'),button=n=>dialog.getByRole('button',{name:n,exact:true});
 await button('Activate DDI').click();
 await page.evaluate(()=>guestAdmin75(92201));await button('Add server role').click();await page.locator('#role75').selectOption('Active Directory Domain Services');await button('Save').click();await button('AD DS / DNS / DHCP / Shares').click();await button('Promote to domain controller').click();
 assert.equal(await page.locator('#dnsProvider922').inputValue(),'Corporate DDI DNS (external)');await button('Save').click();
 const domain=await page.evaluate(()=>data.vms.find(v=>v.id===92201).os75);
 assert.equal(domain.domain80.name,'estudo.lab');assert.equal(domain.services.DNS,false);assert.deepEqual(domain.roles,['Active Directory Domain Services']);
 await page.evaluate(()=>membership91(92202));assert.match(await dialog.innerText(),/publish current AD A\/SRV/);
 await button('Join domain (simulated)').click();assert.match(await page.locator('#err').innerText(),/publish/);
 await button('Corporate DDI / IPAM').click();await button('Publish AD records').click();await button('Save').click();assert.match(await dialog.innerText(),/_ldap._tcp.dc._msdcs.estudo.lab/);
 await page.evaluate(()=>membership91(92202));assert.match(await dialog.innerText(),/Ready \/ Controller reachable/);await button('Join domain (simulated)').click();assert.match(await dialog.innerText(),/Controller reachable/);
 await page.evaluate(()=>{closeModal();guestShell74(92202);});await page.locator('#guestCmd74').fill('nslookup -type=SRV _ldap._tcp.dc._msdcs.estudo.lab');await button('Run').click();assert.match(await page.locator('#guestOut74').innerText(),/estudo-dc01.estudo.lab/);
 await page.evaluate(()=>ddiManagerRC922());await button('Start DHCP').click();await page.evaluate(()=>guestConfig74(92202));await page.locator('#mode90').selectOption('DHCP');await button('Save').click();
 await button('IPv4 / DHCP client').click();assert.match(await dialog.innerText(),/Corporate DDI \(IPAM\)/);assert.match(await dialog.innerText(),/DNS: 192.0.2.53/);
 await page.reload();assert.equal(await page.evaluate(()=>data.vms.find(v=>v.id===92202).os75.member91),'estudo.lab');assert.equal(await page.evaluate(()=>effectiveNetworkRC9193(data.vms.find(v=>v.id===92202)).dns),'192.0.2.53');assert.deepEqual(errors,[]);
 console.log('PASS RC9.22 corporate DDI: AD-only promotion, DNS records, blocked then successful join, SRV lookup, external DHCP lease and persistence');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
