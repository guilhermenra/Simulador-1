/* RC9.18.4: preserve legacy state key; retain last valid state and quarantine corrupt data. */
const LabStateRC1=(()=>{
 const key='it-infrastructure-lab-v01', recoveryKey=key+'.last-good', corruptKey=key+'.corrupt';
 let lastError='', blocked=false;
 const parse=raw=>{const v=JSON.parse(raw);if(!v||typeof v!=='object'||Array.isArray(v)||!Array.isArray(v.vms)||!Array.isArray(v.tasks)||!Array.isArray(v.nets))throw Error('Invalid local state');return v};
 return Object.freeze({key,recoveryKey,corruptKey,
 read(storage,fallback){
  lastError='';blocked=false;
  let raw;
  try{raw=storage.getItem(key)}catch(e){lastError=String(e.message||e);blocked=true;return fallback()}
  if(raw===null)return fallback();
  try{return parse(raw)}catch(e){lastError='Corrupt local state: '+String(e.message||e)}
  try{if(storage.getItem(corruptKey)===null)storage.setItem(corruptKey,raw);else if(storage.getItem(corruptKey)!==raw)throw Error('Existing quarantine retained')}
  catch(e){blocked=true;lastError+='; '+String(e.message||e)}
  try{const previous=storage.getItem(recoveryKey);if(previous!==null)return parse(previous)}catch(e){lastError+='; recovery: '+String(e.message||e)}
  return fallback()
 },
 write(storage,state){
  if(blocked)return false;
  try{
   const next=JSON.stringify(state);parse(next);
   const previous=storage.getItem(key);
   if(previous!==null){
    let valid=false;try{parse(previous);valid=true}catch{}
    if(valid)storage.setItem(recoveryKey,previous);
    else if(storage.getItem(corruptKey)!==previous)throw Error('Corrupt state not quarantined');
   }
   storage.setItem(key,next);lastError='';return true
  }catch(e){lastError=String(e.message||e);return false}
 },
 error(){return lastError},snapshot(state){return JSON.parse(JSON.stringify(state))}
 })
})();
const LabCoreRC12=Object.freeze({
 inventory(state){return {vms:state.vms.length,tasks:state.tasks.length,registered:state.vms.filter(v=>v.on).length}},
 readDomain(state,key){return state[key]===undefined?null:LabStateRC1.snapshot(state[key])},
 persist(storage,state){if(!LabStateRC1.write(storage,state))throw Error(LabStateRC1.error()||'Storage write failed');return true}
});
