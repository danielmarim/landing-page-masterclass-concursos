// F e os links dos grupos são preenchidos por worker/build.py
const F=__FILES__;
const R={"/":"/index.html","/marca":"/marca.html"};
function b64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
const ZAP="https://chat.whatsapp.com/Ld7agXvJtOS52yinT9no6d";
const ZAP_M=__ZAP_M__;
const ZAP_A=__ZAP_A__;
const ZAP_E=__ZAP_E__;
const CONTATO="contato@masterclassconcursos.com.br";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const J=(o,st)=>new Response(JSON.stringify(o),{status:st||200,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
async function mail(env,to,subject,html,text,replyTo){const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{authorization:"Bearer "+env.RESEND_API_KEY,"content-type":"application/json"},body:JSON.stringify({from:"MasterClass Concursos <no-reply@dynoapp.com.br>",to:[to],subject:subject,html:html,text:text,reply_to:replyTo})});return r.ok}
function leadHtml(first,plano,ZAP){return "<div style=\"background:#eef1fd;padding:24px 12px;font-family:Roboto,Arial,sans-serif\"><div style=\"max-width:560px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden\"><div style=\"background:#1f3ee0;color:#fff;padding:22px 28px;font-size:22px;font-weight:800\">Master<span style=\"color:#ffd60a\">Class</span> <span style=\"font-weight:500;font-size:15px\">Concursos</span></div><div style=\"padding:28px;color:#0d1440;font-size:16px;line-height:1.55\"><p style=\"font-size:20px;font-weight:700;margin:0 0 12px\">Olá, "+first+"!</p><p style=\"margin:0 0 12px\">Recebemos seu pré-cadastro para a turma do concurso <b>Seduc-SP (Professor PEFM)</b> da MasterClass Concursos.</p>"+(plano?"<p style=\"margin:0 0 12px\">Plano de interesse: <b>"+plano+"</b></p>":"")+"<p style=\"margin:0 0 20px\">Entre agora no grupo de WhatsApp da turma. Lá você recebe as informações sobre planos, matrícula e início das aulas.</p><p style=\"text-align:center;margin:0 0 24px\"><a href=\""+ZAP+"\" style=\"display:inline-block;background:#1fa855;color:#fff;text-decoration:none;font-weight:700;padding:14px 26px;border-radius:12px\">Entrar no grupo do WhatsApp</a></p><p style=\"font-size:14px;color:#4a5280;margin:0\">Se o botão não abrir, copie este link: "+ZAP+"</p></div><div style=\"padding:16px 28px;background:#0d1440;color:#aab3e6;font-size:13px\">Este é um e-mail automático. Dúvidas: "+CONTATO+" · masterclassconcursos.com.br</div></div></div>"}
async function lead(req,env){
 if(!/^application\/json/.test(req.headers.get("content-type")||""))return J({ok:false,error:"tipo"},415);
 const origin=req.headers.get("origin")||"";if(origin&&!/^https:\/\/(www\.)?masterclassconcursos\.com\.br$/.test(origin))return J({ok:false,error:"origem"},403);
 let d;try{d=await req.json()}catch(e){return J({ok:false,error:"json"},400)}
 if(!d||typeof d!=="object")return J({ok:false,error:"json"},400);
 if(d.site)return J({ok:true,whatsapp:ZAP});
 const cut=(v,n)=>String(v==null?"":v).replace(/[\u0000-\u001f\u007f]+/g," ").trim().slice(0,n);
 const nome=cut(d.nome,120),email=cut(d.email,160).toLowerCase(),zap=cut(d.zap,40),area=cut(d.area,80),plano=cut(d.plano,40);
 if(!nome||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return J({ok:false,error:"dados"},400);
 const ip=req.headers.get("cf-connecting-ip")||"x",rk="rl:"+ip,n=parseInt(await env.LEADS.get(rk)||"0",10);
 if(n>=5)return J({ok:false,error:"limite"},429);
 await env.LEADS.put(rk,String(n+1),{expirationTtl:600});
 const ts=new Date().toISOString();
 await env.LEADS.put("lead:"+ts+":"+crypto.randomUUID(),JSON.stringify({ts:ts,nome:nome,email:email,zap:zap,area:area,plano:plano}));
 const link=plano==="Mentoria"?ZAP_M:plano==="Aprovação"?ZAP_A:plano==="Essencial"?ZAP_E:ZAP;
 const first=esc(nome.split(/\s+/)[0]),pl=plano&&plano!=="Ainda não sei"?esc(plano):"";
 const text="Olá, "+nome.split(/\s+/)[0]+"!\n\nRecebemos seu pré-cadastro para a turma do concurso Seduc-SP (Professor PEFM) da MasterClass Concursos.\n"+(pl?"Plano de interesse: "+plano+"\n":"")+"\nEntre no grupo de WhatsApp da turma para receber as informações sobre planos, matrícula e início das aulas:\n"+link+"\n\nDúvidas: "+CONTATO;
 const admText="Novo pré-cadastro no site\n\nNome: "+nome+"\nE-mail: "+email+"\nWhatsApp: "+(zap||"-")+"\nÁrea: "+(area||"-")+"\nPlano: "+(plano||"-")+"\nData: "+ts;
 const admHtml="<pre style=\"font:15px/1.6 Arial,sans-serif;white-space:pre-wrap\">"+esc(admText)+"</pre>";
 const res=await Promise.allSettled([mail(env,email,"Seu pré-cadastro na MasterClass Concursos",leadHtml(first,pl,link),text,CONTATO),mail(env,CONTATO,"Novo pré-cadastro: "+nome.slice(0,60),admHtml,admText,email)]);
 return J({ok:true,whatsapp:link,emailSent:res[0].status==="fulfilled"&&res[0].value===true});
}
export default{async fetch(req,env){const url=new URL(req.url);
if(url.hostname==="www.masterclassconcursos.com.br")return Response.redirect("https://masterclassconcursos.com.br"+url.pathname+url.search,301);
if(url.pathname==="/api/lead"){if(req.method!=="POST")return J({ok:false},405);try{return await lead(req,env)}catch(e){return J({ok:false,error:"interno"},500)}}
let p=R[url.pathname]||url.pathname;let f=F[p];let st=200;if(!f){f=F["/index.html"];st=404}
const body=b64(f[1]);const gz=(req.headers.get("accept-encoding")||"").includes("gzip");
const h={"content-type":f[0],"cache-control":"public, max-age=60","x-content-type-options":"nosniff"};
if(gz){h["content-encoding"]="gzip";return new Response(body,{status:st,headers:h,encodeBody:"manual"})}
const ds=new Response(body).body.pipeThrough(new DecompressionStream("gzip"));return new Response(ds,{status:st,headers:h})}}
