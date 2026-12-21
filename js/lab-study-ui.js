/* RC9.20: UI adapter uses the real simulated inventory; no actions solve lessons. */
let studySelectedRC920=null, studyMessageRC920='';
function studyContextRC920(){
 const facts=v=>{const g=effectiveNetworkRC9193(v),s=v.os75?.services||{};
  return {ready:!!(v.installed&&guestReady74(v)),link:networkState(v).ok,vlan:pg03(v.host,v.net)?.vlan,ip:g.ip,
   fw:v.firewall93||{enabled:true,rules:[]},listeners:[...(v.listeners93||[]),...(s.SSH?[22]:[]),...(s.DNS?[53]:[])]};};
 return {state:data,network:v=>effectiveNetworkRC9193(v),storage:(h,n)=>access05(h,n).ok,
  tcp:(a,b,p)=>tcp93(facts(a),facts(b),p),
  allowed:(u,a,v)=>!!data.rbac94&&allowed94(data.rbac94,u,a,v)};
}
function studyOpenRC920(id){
 if(id&&LabStudyRC920.byId(id))studySelectedRC920=id;
 if(nt05)leave05();else if(mode03==='host')changeMode03('vcenter');
 if($('modal').open)closeModal();
 go('study');window.scrollTo(0,0);
}
function studySelectRC920(id){if(!LabStudyRC920.byId(id))return;studySelectedRC920=id;studyMessageRC920='';render();document.querySelector('.study-detail h2')?.focus();}
function studyPersistRC920(id,value){
 const previous=data.studyRC920;
 data.studyRC920={...(previous&&typeof previous==='object'&&!Array.isArray(previous)?previous:{}),[id]:value};
 if(!save()){if(previous===undefined)delete data.studyRC920;else data.studyRC920=previous;studyMessageRC920='error:Não foi possível salvar o progresso local. Verifique o estado do armazenamento do navegador.';return false;}
 return true;
}
function studyManualRC920(id,step,input){
 const value=input.checked,next=LabStudyRC920.change(data,id,step,value);
 if(!next)return;
 studyMessageRC920='';
 if(!studyPersistRC920(id,next)){studyRenderRC920();return;}
 // Keep the actual checkbox mounted, so keyboard focus and the checked state remain stable.
 const status=input.closest('.study-step')?.querySelector('.study-step-head span');
 if(status){status.textContent=value?'✓ Confirmado':'Pendente · manual';status.classList.toggle('study-ok',value);}
 const lesson=LabStudyRC920.byId(id),results=LabStudyRC920.evaluate(lesson,studyContextRC920());
 const meta=document.querySelector('.study-detail .study-meta');
 if(meta)meta.textContent=lesson.area+' · '+lesson.level+' · '+results.filter(x=>x.ok).length+'/'+results.length+' passos';
 document.querySelector('.study-detail .study-status')?.remove();
}
function studyVerifyRC920(id){
 const result=LabStudyRC920.complete(studyContextRC920(),id);
 if(!result){studyMessageRC920='error:Há requisitos pendentes. Confira os resultados abaixo e execute os passos faltantes.';render();return;}
 if(studyPersistRC920(id,result))studyMessageRC920='ok:Laboratório concluído. Seu progresso foi registrado neste navegador.';
 render();
}
function studyRefreshRC920(){studyMessageRC920='';render();}
function studyLaunchRC920(route){
 const vmNames={dc:LabStudyRC920.DC,client:LabStudyRC920.CLIENT,linux:LabStudyRC920.LINUX};
 if(Object.hasOwn(vmNames,route)){
  const v=data.vms.find(x=>x.name===vmNames[route]);if(v)go('vm',v.id);else go('vms');return;
 }
 if(route==='netapp'){open05();go61('Dashboard');return;}
 if(route==='hostnet'||route==='hoststorage'){changeMode03('host',0);nav03(route==='hostnet'?'Networking':'Storage');return;}
 if(route==='admin'){admin94();return;}
 if(route==='rules'){policies92();return;}
 if(route==='troubleshoot'){incidentRC8();return;}
 if(['inventory','vms','network'].includes(route))go(route);
}
function studyRenderRC920(){
 const api=LabStudyRC920,ctx=studyContextRC920(),lessons=api.lessons,summary=api.summary(data);
 const current=api.byId(studySelectedRC920)||lessons.find(l=>!api.record(data,l.id).completedAt)||lessons[0];
 studySelectedRC920=current.id;
 const checks=api.evaluate(current,ctx),record=api.record(data,current.id),passed=checks.filter(x=>x.ok).length;
 const areas=[...new Set(lessons.map(l=>l.area))];
 const sidebar=areas.map(a=>'<h2>'+esc(a)+'</h2>'+lessons.filter(l=>l.area===a).map(l=>{
  const done=api.record(data,l.id).completedAt,active=l.id===current.id;
  return '<button class="study-lesson" aria-current="'+(active?'true':'false')+'" onclick="studySelectRC920(\''+l.id+'\')"><span>'+String(lessons.indexOf(l)+1).padStart(2,'0')+'</span><span>'+esc(l.title)+'</span><span aria-label="'+(done?'Concluído':'Pendente')+'">'+(done?'✓':'○')+'</span></button>';
 }).join('')).join('');
 const steps=current.steps.map((s,i)=>{
  const c=checks[i],label=c.ok?(c.kind==='auto'?'✓ Verificado':'✓ Confirmado'):(c.kind==='auto'?'Pendente · automático':'Pendente · manual');
  return '<section class="study-step"><div class="study-step-head"><h3>'+(i+1)+'. '+esc(s.title)+'</h3><span class="'+(c.ok?'study-ok':'')+'">'+label+'</span></div><p>'+esc(s.how)+'</p><p class="study-expect"><b>Resultado esperado:</b> '+esc(s.expect)+'</p><div class="study-actions">'+
  (s.route?btn('Abrir área','studyLaunchRC920(\''+s.route+'\')'):'')+
  (!s.check?'<label class="study-check"><input type="checkbox" '+(c.ok?'checked':'')+' onchange="studyManualRC920(\''+current.id+'\',\''+s.id+'\',this)"> Confirmo que executei e verifiquei este passo</label>':'')+'</div></section>';
 }).join('');
 const prereq=current.needs.length?'<div class="study-prereq"><b>Pré-requisitos recomendados:</b> '+current.needs.map(id=>{const l=api.byId(id);return esc(l.title)+(api.record(data,id).completedAt?' ✓':'');}).join(' · ')+'</div>':'';
 const next=lessons[lessons.indexOf(current)+1];
 $('content').innerHTML='<div class="study-shell"><div class="study-overview"><div><h1>Central de estudos</h1><p>Aprenda a administrar servidores, virtualização e storage usando o seu laboratório. Os menus permanecem em inglês; os procedimentos são em português.</p><p class="study-help">Use somente dados fictícios. Os botões abrem as áreas existentes, não configuram os recursos por você. Volte à central para conferir os resultados.</p><div class="study-actions"><a class="study-guide-link" href="study-guide.html?lesson='+esc(current.id)+'" target="_blank" rel="noopener">Abrir guia de consulta em outra aba ↗</a></div></div><div class="study-progress"><strong>'+summary.done+' de '+summary.total+' laboratórios</strong><progress max="'+summary.total+'" value="'+summary.done+'"></progress><small>'+summary.automatic+' verificações automáticas · '+summary.manual+' confirmações manuais</small></div></div><div class="study-columns"><div class="study-sidebar" aria-label="Trilha de laboratórios">'+sidebar+'</div><div class="study-detail"><div class="study-meta">'+esc(current.area)+' · '+esc(current.level)+' · '+passed+'/'+checks.length+' passos</div><h2 tabindex="-1">'+esc(current.title)+'</h2><p class="study-goal">'+esc(current.goal)+'</p>'+prereq+
 (record.completedAt?'<p class="study-historical">Conclusão registrada anteriormente. O estado atual é reavaliado abaixo e pode mudar após outros laboratórios.</p>':'')+
 (studyMessageRC920?'<p role="status" class="study-status '+(studyMessageRC920.startsWith('error:')?'error':'')+'">'+esc(studyMessageRC920.slice(studyMessageRC920.indexOf(':')+1))+'</p>':'')+
 steps+'<div class="study-footer">'+btn('Atualizar verificações','studyRefreshRC920()')+btn('Verificar e concluir','studyVerifyRC920(\''+current.id+'\')',true)+(next?btn('Próximo laboratório','studySelectRC920(\''+next.id+'\')'):'')+'<p>Validação automática = estado do simulador; confirmação manual = observação do aluno.</p></div></div></div></div>';
}
const studyRenderBaseRC920=render;
render=function(){
 studyRenderBaseRC920();
 const active=!nt05&&mode03!=='host'&&view==='study';
 document.body.classList.toggle('study-mode',active);
 const h=document.querySelector('body > header .lab-tools'),menus=h?.querySelectorAll('.lab-menu');
 if(menus){const learning=[...menus].find(m=>m.querySelector('summary')?.textContent==='Learning & help');
  if(learning)learning.querySelector('.lab-menu-panel').insertAdjacentHTML('afterbegin',btn('Central de estudos','studyOpenRC920()'));
 }
 if(!nt05&&mode03!=='host'){
  $('nav').insertAdjacentHTML('beforeend',btn('Central de estudos','studyOpenRC920()',active));
  if(active)studyRenderRC920();
  else if(view==='guide'||view==='exercise')$('content').insertAdjacentHTML('afterbegin','<div class="panel"><h2>Trilha completa de treinamento</h2><p>Procedimentos guiados e progresso com verificação do inventário.</p>'+btn('Abrir central de estudos','studyOpenRC920()',true)+'</div>');
 }
};
render();
