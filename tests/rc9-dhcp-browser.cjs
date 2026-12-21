const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({headless:true});
try{
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
await page.goto('http://127.0.0.1:8765/index.html');await page.locator('main').waitFor();
console.log('startup',await page.title(),errors);
assert.match(await page.title(),/IT Infrastructure Lab/);
assert.equal(await page.evaluate(()=>typeof LabDhcpRC9193?.leases),'function','DHCP module must be loaded');
assert.deepEqual(errors,[]);
await page.evaluate(()=>{
 const server=data.vms[0];server.guest74={hostname:'dc01',ip:'10.32.44.2',prefix:24,gateway:'10.32.44.1',dns:'10.32.44.2'};
 Object.assign(server.os75=os75(server),{roles:['DHCP','DNS','Active Directory Domain Services'],services:{DNS:true,DHCP:false,SSH:false}});
 Object.assign(domain80(server),{name:'lab.local',records:[{name:'dc01.lab.local',ip:'10.32.44.2'}]});
 const mk=(id,name)=>({...JSON.parse(JSON.stringify(server)),id,name,guest74:{hostname:name,ip:'DHCP',prefix:24},os75:{users:['Administrator'],roles:[],services:{DNS:false,DHCP:false,SSH:false}},snapshots:[],snaps:[]});
 data.vms.push(mk(1002,'client-01'),mk(1003,'client-02'));save();render();server80(server.id);
});
const dlg=page.locator('dialog[open]');
await dlg.getByRole('button',{name:'Open DHCP Manager',exact:true}).click();
await dlg.getByRole('button',{name:'Configure scope',exact:true}).click();
await page.locator('#scopeStart80').fill('10.32.44.100');await page.locator('#scopeEnd80').fill('10.32.44.101');
await page.locator('#scopePrefix9193').fill('24');await page.locator('#scopeGateway9193').fill('10.32.44.1');await page.locator('#scopeDNS9193').fill('10.32.44.2');await page.locator('#scopeHours9193').fill('8');
await dlg.getByRole('button',{name:'Save',exact:true}).click();
await dlg.getByRole('button',{name:'Start DHCP service',exact:true}).click();
await dlg.getByRole('button',{name:'New reservation',exact:true}).click();
const mac=await page.evaluate(()=>LabDhcpRC9193.macFor(data.vms.find(v=>v.id===1002)));
await page.locator('#dhcpMac9193').fill(mac);await page.locator('#dhcpReserved9193').fill('10.32.44.101');
await dlg.getByRole('button',{name:'Save',exact:true}).click();
assert.match(await dlg.innerText(),/10\.32\.44\.101/);
await page.evaluate(()=>consoleVM(1002));
await dlg.getByRole('button',{name:'IPv4 / DHCP client',exact:true}).click();
assert.match(await dlg.innerText(),/IPv4: 10\.32\.44\.101\/24/);
await page.evaluate(()=>guestShell74(1002));
const cmd=async q=>{await page.locator('#guestCmd74').fill(q);await dlg.getByRole('button',{name:'Run',exact:true}).click();return page.locator('#guestOut74').innerText();};
assert.match(await cmd('ipconfig /all'),/DNS: 10\.32\.44\.2/);
assert.match(await cmd('nslookup dc01.lab.local'),/Address: 10\.32\.44\.2/);
assert.match(await cmd('ipconfig /release'),/released/);assert.match(await cmd('ipconfig /all'),/No DHCP lease/);
assert.match(await cmd('ipconfig /renew'),/10\.32\.44\.101/);
await page.evaluate(()=>consoleVM(1003));assert.equal(await page.evaluate(()=>effectiveNetworkRC9193(data.vms.find(v=>v.id===1003)).ip),'10.32.44.100');
await page.evaluate(()=>membership91(1002));await dlg.getByRole('button',{name:'Join domain (simulated)',exact:true}).click();assert.match(await dlg.innerText(),/Controller reachable/);
await page.evaluate(()=>guestShell74(1002));assert.match(await cmd('gpupdate /force'),/updated successfully/);
await page.reload();
assert.equal(await page.evaluate(()=>effectiveNetworkRC9193(data.vms.find(v=>v.id===1002)).ip),'10.32.44.101');
assert.equal(await page.evaluate(()=>effectiveNetworkRC9193(data.vms.find(v=>v.id===1003)).ip),'10.32.44.100');
await page.evaluate(()=>dhcpManagerRC9193(1));assert.match(await dlg.innerText(),/client-01/);assert.match(await dlg.innerText(),/client-02/);
assert.deepEqual(errors,[]);console.log('PASS browser: scope, start service, MAC reservation, auto allocation, ipconfig, DNS, release/renew, domain join/GPO, two unique leases, reload/persistence, no JS errors');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
