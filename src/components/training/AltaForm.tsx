import React,{useEffect,useRef,useState} from 'react';
import {altaDates,altaKeys,altaLabels,validateAlta,type AltaSheet} from '../../../shared/altaSheet';
import {workerApi,getWorkerErrorMessage} from '../../services/workerApi';
import type {CandidateRecord} from '../../types';

export function AltaForm({candidate,onClose,onSuccess}:{candidate:CandidateRecord;onClose:()=>void;onSuccess:()=>void}) {
  const [sheet,setSheet]=useState<AltaSheet|null>(null);
  const [error,setError]=useState(''),[busy,setBusy]=useState(false),[retry,setRetry]=useState(0);
  const saving=useRef(false);
  const path='/api/candidates/'+encodeURIComponent(candidate.id)+'/alta';
  useEffect(()=>{
    let active=true;setError('');
    workerApi<AltaSheet>(path).then(data=>{if(active)setSheet(data)}).catch(e=>{if(active)setError(getWorkerErrorMessage(e))});
    return ()=>{active=false};
  },[path,retry]);
  async function submit(event:React.FormEvent){
    event.preventDefault();if(!sheet || saving.current)return;
    const invalid=validateAlta(sheet);if(invalid){setError(invalid);return;}
    saving.current=true;setBusy(true);setError('');
    try{await workerApi(path,{method:'POST',body:JSON.stringify({sheet})});onSuccess();}
    catch(e){setError(getWorkerErrorMessage(e));}
    finally{saving.current=false;setBusy(false);}
  }
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 p-3">
    <form role="dialog" aria-modal="true" aria-label="Ficha de alta" onSubmit={submit} className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-xl bg-white p-5">
      <h2 className="text-lg font-bold">Dar de alta · {candidate.fullName}</h2>
      {sheet?<div className="my-4 grid gap-3 overflow-auto sm:grid-cols-2 lg:grid-cols-3">{altaKeys.map(key=><label key={key} className="text-xs font-semibold">{altaLabels[key]}
        <input className="mt-1 w-full rounded border p-2" required maxLength={350} readOnly={key==='dni' && !!candidate.dni} disabled={busy}
          type={altaDates.includes(key)?'date':key==='email'?'email':key==='salary'||key==='days'?'number':'text'}
          step={key==='salary'?'0.01':undefined} placeholder={key==='account'||key==='cci'?'Número o CREAR':undefined}
          value={sheet[key]} onChange={e=>setSheet({...sheet,[key]:e.target.value})}/></label>)}</div>:!error&&<p>Cargando ficha…</p>}
      {error&&<p role="alert" className="text-red-700">{error}</p>}
      <div className="mt-3 flex justify-end gap-3"><button type="button" disabled={busy} onClick={onClose}>Cancelar</button>
        {!sheet&&error?<button type="button" onClick={()=>setRetry(r=>r+1)}>Reintentar</button>:<button disabled={!sheet||busy} className="rounded bg-[#143c55] px-4 py-2 text-white disabled:opacity-50">{busy?'Enviando…':'Dar de alta y enviar a Gestión de Talento'}</button>}</div>
    </form></div>;
}
