'use client';
import {useId,useRef,useState} from 'react';
import {Trash2} from 'lucide-react';
import {useSession} from './use-session';

export default function DeleteAccountButton({account,onDeleted,disabled=false}:{account:{id:string;name:string;username?:string;email:string};onDeleted:()=>Promise<void>;disabled?:boolean}){
 const {actor}=useSession(),dialog=useRef<HTMLDialogElement>(null),title=useId();
 const [confirmation,setConfirmation]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const username=account.username||account.email;
 async function remove(){
  if(busy||confirmation!==username)return;setBusy(true);setError('');
  try{
   const response=await fetch('/api/accounts',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:account.id,confirmation})});
   const result=await response.json() as {error?:string};if(!response.ok)throw Error(result.error||'No se pudo eliminar la cuenta.');
   dialog.current?.close();await onDeleted();
  }catch(error){setError(error instanceof Error?error.message:'No se pudo eliminar la cuenta.')}
  finally{setBusy(false)}
 }
 return <>
  <button className="outline" disabled={disabled||!actor||actor.id===account.id} title={actor?.id===account.id?'No puedes eliminar tu propia cuenta':undefined} onClick={()=>{setConfirmation('');setError('');dialog.current?.showModal()}}><Trash2 size={15}/>Eliminar</button>
  <dialog ref={dialog} className="pwa-dialog" aria-labelledby={title} onCancel={event=>{if(busy)event.preventDefault()}}>
   <div className="pwa-dialog-header"><h2 id={title}>Eliminar cuenta</h2><button className="outline" disabled={busy} onClick={()=>dialog.current?.close()}>Cancelar</button></div>
   <p>Vas a eliminar el acceso de <strong>{account.name}</strong>. Se cerrarán sus sesiones y se anularán sus invitaciones. Esta acción no se puede deshacer.</p>
   <p>Se conservarán sus personas registradas, informes y devocionales.</p>
   {error&&<p className="notice error" role="alert">{error}</p>}
   <form onSubmit={event=>{event.preventDefault();void remove()}}>
    <label>Escribe <strong>{username}</strong> para confirmar<input value={confirmation} onChange={event=>setConfirmation(event.target.value)} required autoComplete="off" disabled={busy}/></label>
    <button type="submit" className="primary" disabled={busy||confirmation!==username}>{busy?'Eliminando…':'Eliminar definitivamente'}</button>
   </form>
  </dialog>
 </>;
}
