const h=require("./netlify/functions/plan").handler;const a=require("assert");
(async()=>{
 process.env.GEMINI_API_KEY="x";
 global.fetch=async()=>({ok:true,json:async()=>({candidates:[{content:{parts:[{text:JSON.stringify([{job:"Geyser service",why:"Cold months ahead.",skip_if:"Serviced last year.",trigger:"season"},{job:"Spa day",why:"x",skip_if:"y"}])}]}}]})});
 let r=JSON.parse((await h({httpMethod:"POST",body:JSON.stringify({city:"Delhi NCR",done:[]})})).body);
 a.strictEqual(r.source,"ai");a.strictEqual(r.items.length,1);a.strictEqual(r.rejected.length,1);
 global.fetch=async()=>({ok:false,status:429});
 r=JSON.parse((await h({httpMethod:"POST",body:"{}"})).body);a.strictEqual(r.source,"fallback");a.strictEqual(r.note,"ai_http_429");
 global.fetch=async()=>({ok:true,json:async()=>({candidates:[{content:{parts:[{text:"not json"}]}}]})});
 r=JSON.parse((await h({httpMethod:"POST",body:"{}"})).body);a.strictEqual(r.note,"ai_error");
 delete process.env.GEMINI_API_KEY;r=JSON.parse((await h({httpMethod:"POST",body:"{}"})).body);a.strictEqual(r.note,"no_key");
 a.strictEqual((await h({httpMethod:"GET"})).statusCode,405);
 console.log("handler ok");})();
