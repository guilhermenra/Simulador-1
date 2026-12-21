/* Adapter to the lab's own live model; diagnostics read simulated state only. */
const esxPreviousRC921=esxCommand64;
esxCommand64=function(q){
 const h=esxHost64,c=cfg03(h),t=q.trim().toLowerCase();
 if(t==='help')return esxPreviousRC921(q)+'\n'+LabPracticeRC921.hostCommands.filter(x=>x!=='esxcli network nic list').join('\n');
 if(!c?.online)return 'Host unavailable in this simulation.';
 const out=LabPracticeRC921.hostCommand(q,{config:c,vms:data.vms.filter(v=>v.host===h),portGroups:data.nets.map(n=>pg03(h,n.name)).filter(Boolean).map(p=>({...p,reason:link03(h,p).reason}))});
 return out===null?esxPreviousRC921(q):out;
};
esxRun64=function(e){
 e.preventDefault();const input=$('esxInput64'),q=input.value.trim();if(!q)return;
 esxLog64=q.toLowerCase()==='clear'?'':(esxLog64+'\n[root@'+esxHost64+':~] '+q+'\n'+esxCommand64(q)).slice(-24000);
 $('esxOut64').textContent=esxLog64;$('esxOut64').scrollTop=$('esxOut64').scrollHeight;input.value='';input.focus();
};
const guestRunPreviousRC921=guestRun74;
guestRun74=function(id){
 const v=data.vms.find(x=>x.id===id),q=$('guestCmd74').value;
 if(v?.installed&&guestReady74(v)&&family90(v.os)==='windows'){
  const g=effectiveNetworkRC9193(v),services=v.os75?.services||{},listeners=[...(v.listeners93||[]),...(services.SSH?[22]:[]),...(services.DNS?[53]:[])];
  const out=LabPracticeRC921.guestCommand(q,{network:g,link:networkState(v).ok,mac:LabDhcpRC9193.macFor(v),dynamic:LabDhcpRC9193.isDhcp(v),listeners,roles:v.os75?.roles,services:v.os75?.services});
  if(out!==null){$('guestOut74').textContent=out;return;}
  if(q.trim().toLowerCase()==='get-help'){guestRunPreviousRC921(id);$('guestOut74').textContent+='\n'+LabPracticeRC921.guestCommands.join('\n');return;}
 }
 return guestRunPreviousRC921(id);
};
const storagePreviousRC921=cli05;
cli05=function(q){
 if(['help','?'].includes(q.trim().toLowerCase()))return storagePreviousRC921(q)+'\n'+LabPracticeRC921.storageCommands.slice(0,2).join(' | ');
 const c=a05(),out=LabPracticeRC921.storageCommand(q,{array:c,online:online05(c),iqn:iqn05});
 return out===null?storagePreviousRC921(q):out;
};
function practiceStartRC921(){
 const questions=LabPracticeRC921.questions;
 form03('Avaliação de conhecimentos · 10 situações',
 '<p>Selecione uma resposta por situação. O feedback aparece somente ao concluir. A avaliação não altera suas VMs, sua configuração ou seu progresso nos laboratórios.</p>'+
 '<div id="practiceStatusRC921" role="status" aria-live="polite"></div><div class="practice-questions">'+questions.map((q,i)=>
 '<fieldset class="practice-question"><legend>'+String(i+1)+'. '+esc(q.area)+'</legend><p>'+esc(q.scenario)+'</p>'+
 q.options.map((opt,j)=>'<label><input type="radio" name="practice-'+esc(q.id)+'" value="'+j+'"> '+esc(opt)+'</label>').join('')+'</fieldset>').join('')+'</div>',
 'practiceGradeRC921()','Concluir avaliação');
}
function practiceGradeRC921(){
 const modal=$('modal'),answers={};
 for(const q of LabPracticeRC921.questions){const input=modal.querySelector('input[name="practice-'+q.id+'"]:checked');if(input)answers[q.id]=Number(input.value);}
 const grade=LabPracticeRC921.grade(answers);
 if(!grade){$('practiceStatusRC921').textContent='Responda todas as situações antes de concluir ('+Object.keys(answers).length+'/10).';return;}
 form03('Resultado da avaliação',
 '<p class="practice-score"><strong>'+grade.score+' de '+grade.total+' respostas corretas · '+Math.round(100*grade.score/grade.total)+'%</strong></p><p>Esta pontuação avalia apenas os conceitos das dez situações; não certifica competência profissional nem fidelidade do produto.</p>'+
 '<div class="practice-questions">'+grade.results.map(r=>{
 const q=LabPracticeRC921.questions.find(x=>x.id===r.id);
 return '<section class="practice-question"><h3>'+esc(q.area)+' · '+(r.correct?'Correta':'Revisar')+'</h3><p>'+esc(q.scenario)+'</p><p><b>Sua resposta:</b> '+esc(q.options[r.answer])+'</p><p><b>Resposta esperada:</b> '+esc(q.options[q.correct])+'</p><p>'+esc(q.why)+'</p></section>';
 }).join('')+'</div>'+btn('Refazer avaliação','practiceStartRC921()'),
 'closeModal()','Fechar');
}
const renderPreviousRC921=render;
render=function(){
 renderPreviousRC921();
 const menu=[...document.querySelectorAll('.lab-menu')].find(x=>x.querySelector('summary')?.textContent==='Learning & help');
 menu?.querySelector('.lab-menu-panel')?.insertAdjacentHTML('beforeend',btn('Avaliação de conhecimentos','practiceStartRC921()'));
 if(!nt05&&mode03!=='host'&&view==='study')document.querySelector('.study-overview .study-actions')?.insertAdjacentHTML('beforeend',btn('Avaliação de conhecimentos','practiceStartRC921()'));
};
render();
