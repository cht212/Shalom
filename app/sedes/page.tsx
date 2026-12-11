import type {Metadata} from 'next';
import Link from 'next/link';
import {ArrowLeft,ArrowUpRight,MapPin} from 'lucide-react';
import AppNavigation from '../app-navigation';
import {churchInfo} from '../../lib/church-info';
import styles from './sedes.module.css';

export const metadata:Metadata={title:'Nuestras sedes | Misión Cristiana Shalom',description:'Encuentra las sedes de Shalom en La Encantada, Sector 2 y Sector 1. Consulta sus ubicaciones en Google Maps.'};

export default function Locations(){
 return <div className="bibleapp"><AppNavigation view="locations"/>
  <main className={styles.page}>
   <header className={styles.hero}>
    <Link className={styles.back} href="/"><ArrowLeft size={15}/>Volver al inicio</Link>
    <span className={styles.kicker}>UNA IGLESIA, UNA FAMILIA</span>
    <h1>Un lugar para encontrarnos.</h1>
    <p>Encuentra tu sede y consulta el mapa para preparar tu visita a Shalom.</p>
    <nav className={styles.shortcuts} aria-label="Elegir sede">{churchInfo.locations.map(location=><a key={location.id} href={'#'+location.id}><MapPin size={15}/>{location.name.replace('Sede ','')}</a>)}</nav>
   </header>
   <div className={styles.locations}>{churchInfo.locations.map((location,index)=>{
    const mapUrl='https://www.google.com/maps?'+new URLSearchParams({q:`${location.latitude},${location.longitude}`,z:'17',hl:'es',output:'embed'});
    return <section key={location.id} id={location.id} className={styles.card} aria-labelledby={location.id+'-title'}>
     <div className={styles.details}><span className={styles.number}>0{index+1}</span><MapPin className={styles.pin} size={24} aria-hidden="true"/><h2 id={location.id+'-title'}>{location.name}</h2>{location.reference&&<p>Referencia: {location.reference}.</p>}<p>Consulta la ubicación en el mapa y abre Google Maps para planificar cómo llegar.</p><a className={styles.open} href={location.url} target="_blank" rel="noopener noreferrer">Abrir en Google Maps<ArrowUpRight size={17}/></a></div>
     <div className={styles.map}><iframe title={'Mapa de '+location.name} src={mapUrl} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/><span>Google Maps · {location.name}</span></div>
    </section>;
   })}</div>
   <p className={styles.note}>Los mapas necesitan conexión a internet. También puedes abrir cada ubicación directamente en Google Maps.</p>
  </main>
 </div>;
}
