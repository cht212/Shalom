import {existsSync} from 'node:fs';
import postgres from 'postgres';

if(!process.env.DATABASE_URL&&existsSync('.env.local'))process.loadEnvFile('.env.local');
const connection=process.env.DATABASE_URL;
if(!connection){
 console.log('Falta completar DATABASE_URL en .env.local. No se consultó ninguna base.');
 process.exitCode=1;
}else{
 let sql;
 try{
  sql=postgres(connection,{max:1,prepare:false,connect_timeout:12,ssl:'require'});
  const rows=await sql.begin(async tx=>{
   await tx`SET TRANSACTION READ ONLY`;
   if(process.argv.includes('--databases'))return tx`SELECT datname AS database FROM pg_database WHERE datallowconn AND NOT datistemplate ORDER BY datname`;
   if(process.argv.includes('--schema'))return tx`SELECT table_schema,table_name FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema') ORDER BY table_schema,table_name`;
   return tx`SELECT c.username,a.name,a.role,a.active,(c.hash IS NOT NULL) AS has_password FROM accounts a LEFT JOIN credentials c ON c.account=a.id ORDER BY a.name`;
  });
  console.log(JSON.stringify(process.argv.includes('--databases')?{databases:rows}:process.argv.includes('--schema')?{tables:rows}:{accounts:rows},null,2));
 }catch(error){
  console.error('No se pudo consultar las cuentas. Código:',typeof error.code==='string'?error.code:'CONNECTION_FAILED');
  process.exitCode=1;
 }finally{if(sql)await sql.end({timeout:5})}
}
