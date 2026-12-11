// Creates a NEW administrator only in an existing Shalom database. Never resets accounts.
import {existsSync} from 'node:fs';
import {randomBytes,randomUUID,pbkdf2Sync} from 'node:crypto';
import postgres from 'postgres';
if(!process.env.DATABASE_URL&&existsSync('.env.local'))process.loadEnvFile('.env.local');
if(!process.env.DATABASE_URL){console.error('Falta DATABASE_URL de la base Shalom. No se creó ninguna cuenta.');process.exitCode=1;}
else{
 let sql;
 try{
  if(!new URL(process.env.DATABASE_URL).hostname.endsWith('.neon.tech'))throw Error('Se requiere la conexión Neon de Shalom.');
  sql=postgres(process.env.DATABASE_URL,{max:1,prepare:false,connect_timeout:12,ssl:'require'});
  const username='admin.nuevo',id=randomUUID(),password=randomBytes(24).toString('base64url'),salt=randomBytes(32).toString('hex');
  const hash=pbkdf2Sync(password,salt,100000,32,'sha256').toString('hex');
  await sql.begin(async tx=>{
   const tables=await tx`SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name IN ('church','accounts','credentials','sessions','invites','devotions','study')`;
   if(tables.length!==7)throw Error('Esta conexión no tiene las tablas de Shalom. No se creó ninguna cuenta.');
   const church=await tx`SELECT id FROM church WHERE id='shalom'`;
   if(!church.length)throw Error('No se encontró la comunidad Shalom. No se creó ninguna cuenta.');
   const existing=await tx`SELECT account FROM credentials WHERE username=${username}`;
   if(existing.length)throw Error('admin.nuevo ya existe. No se modificó su clave ni se creó otra cuenta.');
   await tx`INSERT INTO accounts (id,email,user_id,name,role,active) VALUES (${id},${username+'@shalom.local'},${id},'Administrador nuevo','admin',1)`;
   await tx`INSERT INTO credentials (account,username,salt,hash,must_change) VALUES (${id},${username},${salt},${hash},1)`;
  });
  console.log(JSON.stringify({username,password,role:'admin',message:'Cuenta creada. Guarda la clave: no se almacenó en archivos. Las otras cuentas se conservaron.'},null,2));
 }catch(error){
  console.error(error instanceof Error&&!('code'in error)?error.message:'No se pudo crear la cuenta en Shalom. No se aplicaron cambios.');process.exitCode=1;
 }finally{if(sql)await sql.end({timeout:5})}
}
