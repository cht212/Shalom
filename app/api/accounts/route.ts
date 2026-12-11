import {z} from 'zod';
import {actor,state,db,json,denied,unauth} from '../../../lib/server';
export async function DELETE(request:Request){
 const a=await actor();if(!a)return unauth();if(a.role!=='admin')return denied();
 if(request.headers.get('origin')&&request.headers.get('origin')!==new URL(request.url).origin)return denied();
 try{
  const b=z.object({id:z.string().min(1).max(200),confirmation:z.string().min(1).max(200)}).parse(await request.json());
  if(b.id===a.id)return json({error:'No puedes eliminar tu propia cuenta de administrador.'},400);
  return await db().atomic(async prepare=>{
   // Serialize account removals and recheck the caller to avoid deleting all admins concurrently.
   await prepare('LOCK TABLE accounts IN SHARE ROW EXCLUSIVE MODE').run();
   const caller=await prepare('SELECT role,active FROM accounts WHERE id=?').bind(a.id).first<{role:string;active:number}>();
   if(caller?.role!=='admin'||!caller.active)return denied();
   const target=await prepare('SELECT a.id,a.role,a.email,a.active,c.username FROM accounts a LEFT JOIN credentials c ON c.account=a.id WHERE a.id=?').bind(b.id).first<{id:string;role:string;email:string;active:number;username:string|null}>();
   if(!target)return json({error:'La cuenta ya no existe.'},404);
   if(b.confirmation!==(target.username||target.email))return json({error:'Escribe exactamente el usuario de la cuenta para confirmar.'},400);
   if(target.role==='admin'&&target.active){
    const row=await prepare("SELECT COUNT(*) AS total FROM accounts WHERE role='admin' AND active=1").first<{total:string|number}>();
    if(Number(row?.total||0)<=1)return json({error:'Debe quedar al menos un administrador activo.'},409);
   }
   await prepare('DELETE FROM sessions WHERE account=?').bind(b.id).run();
   await prepare('DELETE FROM credentials WHERE account=?').bind(b.id).run();
   await prepare('DELETE FROM invites WHERE created_by=?').bind(b.id).run();
   await prepare('DELETE FROM accounts WHERE id=?').bind(b.id).run();
   return json({ok:true});
  });
 }catch(error){return json({error:error instanceof z.ZodError?'Selecciona una cuenta y confirma su usuario.':'No se pudo eliminar la cuenta. No se aplicaron cambios.'},400)}
}
const schema=z.object({email:z.string().email().max(200).transform(v=>v.toLowerCase()),name:z.string().trim().min(2).max(120),role:z.enum(['disciple','cell_leader','sector_leader','pastor']),cell:z.string().nullable().default(null),sector:z.string().nullable().default(null),person:z.string().nullable().default(null)});
export async function GET(){const a=await actor();if(!a)return unauth();if(a.role!=='admin')return denied();const rows=await db().prepare('SELECT a.id,a.email,a.name,a.role,a.cell,a.sector,a.person,a.active,c.username FROM accounts a LEFT JOIN credentials c ON c.account=a.id ORDER BY a.name').all();return json({accounts:rows.results})}
export async function POST(request:Request){const a=await actor();if(!a)return unauth();if(a.role!=='admin')return denied();try{
 const b=schema.parse(await request.json());const {data}=await state();
 if(b.email===a.email)return json({error:'La cuenta principal no puede modificarse desde aquí.'},400);
 const person=data.people.find(p=>p.id===b.person);const cell=data.cells.find(c=>c.id===b.cell);
 if(b.role==='disciple'&&(!person||person.cell!==b.cell))return json({error:'Vincula el discípulo a una persona de la célula seleccionada.'},400);
 if(b.role==='cell_leader'&&!cell)return json({error:'Selecciona una célula válida.'},400);
 if(b.role==='sector_leader'&&!data.sectors.some(s=>s.id===b.sector))return json({error:'Selecciona un sector válido.'},400);
 if(b.person&&!person||person&&b.cell&&person.cell!==b.cell)return json({error:'La persona no pertenece a esa célula.'},400);
 const clash=person?await db().prepare('SELECT email FROM accounts WHERE person=? AND email<>?').bind(person.id,b.email).first():null;
 if(clash)return json({error:'Esa persona ya está vinculada a otra cuenta.'},409);
 await db().prepare('INSERT INTO accounts (id,email,name,role,cell,sector,person,active) VALUES (?,?,?,?,?,?,?,1) ON CONFLICT(email) DO UPDATE SET name=excluded.name,role=excluded.role,cell=excluded.cell,sector=excluded.sector,person=excluded.person,active=1').bind(crypto.randomUUID(),b.email,b.name,b.role,b.role==='cell_leader'||b.role==='disciple'?b.cell:person?.cell||null,b.role==='sector_leader'?b.sector:null,b.person).run();
 return json({ok:true,account:(await db().prepare('SELECT id FROM accounts WHERE email=?').bind(b.email).first<{id:string}>())?.id});
 }catch{return json({error:'Revisa el correo y los campos de la cuenta.'},400)}}
export async function PATCH(request:Request){const a=await actor();if(!a)return unauth();if(a.role!=='admin')return denied();try{const b=z.object({id:z.string(),active:z.boolean()}).parse(await request.json());if(b.id===a.id)return json({error:'La cuenta principal no puede desactivarse desde aquí.'},400);const result=await db().prepare('UPDATE accounts SET active=? WHERE id=?').bind(b.active?1:0,b.id).run();if(!result.meta.changes)return json({error:'La cuenta no existe.'},404);return json({ok:true})}catch{return json({error:'No se pudo actualizar la cuenta.'},400)}}
