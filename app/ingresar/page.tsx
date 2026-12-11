'use client';
import {useEffect,useRef,useState,useSyncExternalStore,type FormEvent} from 'react';
import Link from 'next/link';
import AppNavigation from '../app-navigation';
import './sign-in.css';

function subscribeNetwork(callback:()=>void){window.addEventListener('online',callback);window.addEventListener('offline',callback);return()=>{window.removeEventListener('online',callback);window.removeEventListener('offline',callback)}}
export default function SignIn(){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[slow,setSlow]=useState(false);
 const online=useSyncExternalStore(subscribeNetwork,()=>navigator.onLine,()=>true);
 const request=useRef<AbortController|null>(null);
 useEffect(()=>()=>request.current?.abort(),[]);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(request.current||!online)return;
  const form=new FormData(event.currentTarget),controller=new AbortController();request.current=controller;
  setBusy(true);setSlow(false);setError('');
  const slowTimer=setTimeout(()=>setSlow(true),8000),timeout=setTimeout(()=>controller.abort(),30000);
  try{
   const response=await fetch('/api/auth/login',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({username:form.get('username'),password:form.get('password')})});
   const result=await response.json() as {error?:string};
   if(!response.ok)throw Error(result.error||'No se pudo iniciar sesión. Intenta nuevamente.');
   const target=new URLSearchParams(location.search).get('return_to')||'/',destination=new URL(target,location.origin);
   location.assign(destination.origin===location.origin?destination.pathname+destination.search+destination.hash:'/');
  }catch(error){
   setError(controller.signal.aborted?'El servidor tardó demasiado en responder. Puedes volver a intentar.':error instanceof TypeError?'No pudimos conectar con Shalom. Revisa tu conexión e intenta nuevamente.':error instanceof Error?error.message:'No se pudo iniciar sesión. Intenta nuevamente.');
   setBusy(false);setSlow(false);
  }finally{clearTimeout(slowTimer);clearTimeout(timeout);request.current=null}
 }
 return <div className="bibleapp authpage"><AppNavigation/><main className="loginpage"><section className="panel loginform">
  <div className="login-heading"><span className="eyebrow">BIENVENIDO A SHALOM</span><span className={'login-network '+(online?'is-online':'is-offline')} role="status" aria-label={online?'Dispositivo en línea':'Dispositivo sin conexión'}><i aria-hidden="true"/>{online?'En línea':'Sin conexión'}</span></div>
  <h1>Iniciar sesión</h1><p>Usa el usuario y la contraseña que te entregó tu administrador.</p>
  {error&&<div className="notice error" role="alert">{error}</div>}
  <form onSubmit={submit} aria-busy={busy}>
   <label>Usuario<input name="username" required autoComplete="username" autoCapitalize="none" disabled={busy}/></label>
   <label>Contraseña<input type="password" name="password" required autoComplete="current-password" disabled={busy}/></label>
   <button type="submit" className="primary login-submit" disabled={busy||!online}>{busy&&<span className="login-spinner" aria-hidden="true"/>}{busy?'Conectando…':error?'Volver a intentar':'Entrar'}</button>
   <p className="login-progress" role="status" aria-live="polite">{!online?'Necesitas internet para iniciar sesión.':busy?slow?'La conexión está tardando. Seguimos esperando al servidor…':'Validando tu acceso de forma segura…':''}</p>
  </form>
  <Link className="textbtn" href="/">Volver al inicio</Link>
 </section></main></div>;
}
