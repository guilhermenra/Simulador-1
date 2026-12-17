// RC9: exercise Ubuntu unit lifecycle and diagnostic consistency in isolation.
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const ctx = vm.createContext({});
for (const name of ['family90','extraUnitsRC85','ubuntuUnitChecksRC86']) {
  const start = html.indexOf('function '+name+'(');
  assert.ok(start >= 0, name);
  const end = name === 'family90' ? html.indexOf('\n',start) : html.indexOf('\n}',start)+2;
  assert.ok(end > start, name);
  vm.runInContext(html.slice(start,end),ctx,{filename:name});
}
const guest = () => ({services:{SSH:true},fsRC6:{sessionRC61:'root'}});
const cmd = (g,q) => ctx.extraUnitsRC85(g,q);
for (const unit of ['cron','rsyslog','systemd-timesyncd']) {
  test(unit+' lifecycle and boot policy are independent',()=>{
    const g=guest();
    assert.equal(cmd(g,'systemctl is-active '+unit),'active');
    assert.equal(cmd(g,'systemctl stop '+unit+'.service'),'');
    assert.equal(cmd(g,'systemctl is-active '+unit),'inactive');
    assert.equal(cmd(g,'systemctl is-enabled '+unit),'enabled');
    assert.equal(cmd(g,'systemctl disable '+unit),'');
    assert.equal(cmd(g,'systemctl restart '+unit),'');
    assert.equal(cmd(g,'systemctl is-active '+unit),'active');
    assert.equal(cmd(g,'systemctl is-enabled '+unit),'disabled');
    assert.equal(cmd(g,'systemctl enable '+unit),'');
    assert.equal(cmd(g,'systemctl is-enabled '+unit),'enabled');
  });
}
test('unprivileged user cannot mutate unit state',()=>{
  const g=guest(); g.fsRC6.sessionRC61='student';
  assert.equal(cmd(g,'systemctl stop cron'),'Permission denied');
  assert.equal(cmd(g,'systemctl is-active cron'),'active');
  assert.equal(g.unitsRC85,undefined);
});
test('guest state is isolated',()=>{
  const a=guest(), b=guest();
  cmd(a,'systemctl stop cron');
  assert.equal(cmd(b,'systemctl is-active cron'),'active');
  assert.equal(cmd(a,'systemctl is-active rsyslog'),'active');
});
test('diagnostics reflect stopped unit and unavailable VM',()=>{
  const g=guest(), v={installed:true,os:'Ubuntu 24.04',os75:g};
  cmd(g,'systemctl stop cron');
  const checks=ctx.ubuntuUnitChecksRC86(v,true);
  assert.equal(checks.length,3);
  assert.equal(checks.find(u=>u.name==='cron').ok,false);
  assert.equal(checks.find(u=>u.name==='rsyslog').ok,true);
  assert.ok(ctx.ubuntuUnitChecksRC86(v,false).every(u=>!u.ok));
  assert.equal(ctx.ubuntuUnitChecksRC86({...v,installed:false},true).length,0);
  assert.equal(ctx.ubuntuUnitChecksRC86({...v,os:'Windows Server 2022'},true).length,0);
});
test('unknown commands fall through without mutation',()=>{
  const g=guest();
  assert.equal(cmd(g,'systemctl status ssh'),null);
  assert.equal(cmd(g,'ls'),null);
  assert.equal(g.unitsRC85,undefined);
});
