/* RC1.3: shared state module; legacy key and JSON unchanged. */
const LabStateRC1=(()=>{const key='it-infrastructure-lab-v01';let lastError='';return Object.freeze({key,read(storage,fallback){try{return JSON.parse(storage.getItem(key))||fallback()}catch{return fallback()}},write(storage,state){try{storage.setItem(key,JSON.stringify(state));lastError='';return true}catch(e){lastError=String(e.message||e);return false}},error(){return lastError},snapshot(state){return JSON.parse(JSON.stringify(state))}})})();
const LabCoreRC12=Object.freeze({
 inventory(state){return {vms:state.vms.length,tasks:state.tasks.length,registered:state.vms.filter(v=>v.on).length}},
 readDomain(state,key){return state[key]===undefined?null:LabStateRC1.snapshot(state[key])},
 persist(storage,state){if(!LabStateRC1.write(storage,state))throw Error(LabStateRC1.error()||'Storage write failed');return true}
});
