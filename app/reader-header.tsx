'use client';

import {useEffect,useRef} from 'react';
import Link from 'next/link';
import type {Actor} from '../lib/access';
import Brand from './brand';
import ReaderNav from './reader-nav';
import ThemeToggle from './theme-toggle';
import HeaderSearch from './header-search';

type ReaderView='home'|'bible'|'saved'|'devotional'|'profile'|'locations';

export default function ReaderHeader({actor,sessionLoading=false,view,onSearch,onHome,onRead,onSaved,onDevotional}:{actor:Actor|null;sessionLoading?:boolean;view:ReaderView;onSearch?:(query:string)=>void;onHome:()=>void;onRead:()=>void;onSaved:()=>void;onDevotional:()=>void}){
 const header=useRef<HTMLElement>(null);
 useEffect(()=>{const element=header.current;if(!element)return;const measure=()=>document.documentElement.style.setProperty('--app-header-height',Math.ceil(element.getBoundingClientRect().height)+'px');measure();const observer=new ResizeObserver(measure);observer.observe(element);return()=>observer.disconnect()},[]);
 return <header ref={header} data-reader-view={view} className="readerheader compactheader"><Brand/><ReaderNav actor={actor} sessionLoading={sessionLoading} view={view} onHome={onHome} onRead={onRead} onSaved={onSaved} onDevotional={onDevotional}/><div className="reader-header-actions">{onSearch&&<div className="reader-header-search"><HeaderSearch onSearch={onSearch}/></div>}<ThemeToggle variant="inline"/><Link className="web-header-account" href={actor?'/perfil':'/ingresar?return_to=/perfil'}>Mi Shalom</Link></div></header>;
}
