'use client';
import {useEffect,useState} from 'react';

export default function LaunchScreen(){
 const [ready,setReady]=useState(false);
 useEffect(()=>{
  const finish=()=>setReady(true);
  if(document.readyState==='complete')finish();
  else window.addEventListener('load',finish,{once:true});
  const safety=setTimeout(finish,4000);
  return()=>{window.removeEventListener('load',finish);clearTimeout(safety)};
 },[]);
 if(ready)return null;
 return <div className="app-launch-screen" role="status" aria-label="Cargando Shalom">
  <div className="app-launch-content">
   {/* SVG preserves the official emblem at every pixel density. */}
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src="/branding/shalom-symbol-white.svg" width="84" height="84" alt=""/>
   <span className="app-launch-bar" aria-hidden="true"><span/></span>
  </div>
 </div>;
}
