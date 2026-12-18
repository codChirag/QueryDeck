// Isolate each submission from the interface. The parent terminates slow workers.
'use strict';
function normalize(x){
 if(Array.isArray(x))return x.map(normalize);
 if(x && typeof x==='object')return Object.fromEntries(Object.entries(x).sort().map(([k,v])=>[k,normalize(v)]));
 return x;
}
function equal(a,b){return JSON.stringify(normalize(a))===JSON.stringify(normalize(b))}
async function engine(lang){
 const failures=[];
 for(const base of ['https://cdn.jsdelivr.net/npm/','https://unpkg.com/']){
  try{
   const url=base+(lang==='SQL'?'sql.js@1.13.0/dist/':'pyodide@0.27.7/');
   if(lang==='SQL'){
    importScripts(url+'sql-wasm.js');
    return await initSqlJs({locateFile:name=>url+name});
   }
   importScripts(url+'pyodide.js');
   return await loadPyodide({indexURL:url,stdout:()=>{},stderr:()=>{}});
  }catch(e){failures.push(String(e))}
 }
 throw Error('Could not download the '+lang+' engine. Check your connection and try again. You can still view the solution.');
}
function query(db,code){
 const stmt=db.prepare(code);
 try{
  const columns=stmt.getColumnNames(), values=[];
  while(stmt.step()){
   if(values.length>=100)throw Error('Over 100 rows. Check your join or add a LIMIT.');
   values.push(stmt.get())
  }
  return {columns,values};
 }finally{stmt.free()}
}
self.onmessage=async({data:{task,code,sets,schema}})=>{
 try{
  const sql=task.lang==='SQL';
  if(sql&&!/^\s*(select|with)\b/i.test(code))throw Error('Start with SELECT or WITH. Use one read-only query.');
  if(sql&&code.trim().replace(/;$/,'').includes(';'))throw Error('Run a single query.');
  const runtime=await engine(task.lang);
  postMessage({started:true});
  const results=[];
  if(sql){
   for(const set of sets){
    const db=new runtime.Database();
    try{
     db.run(schema+set+' PRAGMA query_only=ON;');
     const want=query(db,task.solution);
     const actual=query(db,code);
     results.push({ok:equal(actual.values,want.values)&&actual.columns.length===want.columns.length,actual,want});
    }finally{db.close()}
   }
  }else{
   runtime.globals.set('_src',code);
   for(const [input,want] of task.tests){
    runtime.globals.set('_in', JSON.stringify(input));
    const output=runtime.runPython('import json\nenv = {}\nexec(_src,env)\njson.dumps(env["solve"](json.loads(_in)),allow_nan=False)');
    if(output.length>16000)throw Error('Output too large for this exercise.');
    const actual=JSON.parse(output);
    results.push({ok:equal(actual,want),actual,want,input});
   }
  }
  postMessage({results});
 }catch(e){postMessage({error:e.message||String(e)})}
};