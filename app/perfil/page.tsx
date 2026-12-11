import Link from 'next/link';
import {ArrowRight,BookOpen,Bookmark,LayoutDashboard,LibraryBig,LogOut,PenLine,ShieldCheck,UserRound} from 'lucide-react';
import ProfileNavigation from '../profile-navigation';
import ProfileWorkspace from '../profile-workspace';
import ProfileQrGenerator from '../profile-qr-generator';
import BiblePreferences from '../bible-preferences';
import {UpdateShalom} from '../pwa-install';
import {requireShalomUser} from '../auth';
import {actor,state} from '../../lib/server';
import {canAccessPanel,roleNames,visibleCells} from '../../lib/access';

export const dynamic='force-dynamic';

export default async function Profile(){
 await requireShalomUser('/perfil');
 const a=await actor();
 if(!a)return null;

 const {data}=await state();
 const person=data.people.find(p=>p.id===a.person);
 const cell=data.cells.find(c=>c.id===(a.cell||person?.cell));
 const sector=data.sectors.find(s=>s.id===(a.sector||cell?.sector));
 const canGenerateRegistration=['admin','pastor','sector_leader','cell_leader'].includes(a.role);
 const allowedCells=visibleCells(a,data);
 const registrationCells=data.cells.filter(item=>allowedCells.has(item.id)).map(item=>({id:item.id,name:item.name}));

 return <div className="bibleapp profilepage">
  <ProfileNavigation actor={a}/>
  <main className="profilemain">
   <span className="eyebrow">MI ESPACIO EN SHALOM</span>
   <h1>Mi perfil</h1>
   <section className="panel profileidentity">
    <span className="avatar"><UserRound size={30}/></span>
    <h2>{a.name}</h2>
    {!a.email.endsWith('@shalom.local')&&<p>{a.email}</p>}
    <span className="pill"><ShieldCheck size={13}/>{roleNames[a.role]}</span>
    {cell&&<p><b>Célula:</b> {cell.name}</p>}
    {sector&&<p><b>Sector:</b> {sector.name}</p>}
    {a.role==='pending'&&<div className="notice neutral">El administrador debe asignarte un rol y una célula para activar las opciones de tu cuenta.</div>}
   </section>
   <ProfileWorkspace/>
   {a.role==='admin'&&<section className="panel admin-books-placeholder" aria-labelledby="admin-books-title"><LibraryBig size={22}/><div><h2 id="admin-books-title">Libros de discipulado</h2><p>Pendiente del material de estudio.</p></div><span>Próximamente</span></section>}
   <BiblePreferences/>
   <UpdateShalom/>
   {canGenerateRegistration&&<ProfileQrGenerator cells={registrationCells}/>}
   <div className="profilelinks">
    <Link className="panel" href="/?view=saved"><Bookmark size={23}/><span><b>Mis guardados</b><small>Vuelve a tus pasajes y marcadores.</small></span><ArrowRight size={19}/></Link>
    {canAccessPanel(a.role)&&<Link className="panel" href="/panel">
     <LayoutDashboard size={23}/><span><b>Mi panel</b><small>Accede a las opciones de tu rol.</small></span><ArrowRight size={19}/>
    </Link>}
    {a.role!=='pending'&&<Link className="panel" href="/?view=devocional">
     <PenLine size={23}/><span><b>Mi devocional</b><small>Escribe tu reflexión y consulta las que enviaste.</small></span><ArrowRight size={19}/>
    </Link>}
    <Link className="panel" href="/">
     <BookOpen size={23}/><span><b>Volver al inicio</b><small>El versículo de hoy y tu Biblia.</small></span><ArrowRight size={19}/>
    </Link>
   </div>
   <a className="outline" href="/api/auth/logout"><LogOut size={17}/>Cerrar sesión</a>
  </main>
 </div>;
}
