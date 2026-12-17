/* Sonofthelight live admin data manager */
(() => {
 const URL="https://oughvnubnadulfpxkkxn.supabase.co";
 const KEY="sb_publishable_5iS7u0vVMbQmJdVMlqiBqw_FhIs13so";
 const db=window.supabase.createClient(URL,KEY);
 const $=(s,r=document)=>r.querySelector(s);
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const money=(v,c="GBP")=>v==null?"Custom":new Intl.NumberFormat("en-GB",{style:"currency",currency:c,maximumFractionDigits:2}).format(v);
 const defs={
 services:{title:"Services",fields:[["name","Service name","text",true],["description","Description","textarea"],["price","Price (number)","number"],["currency","Currency (GBP, NGN, USD)","text"],["category","Category","text"]],cols:["name","description","price","currency","is_active"],defaults:{currency:"GBP",category:"website"}},
 portfolio:{title:"Portfolio",fields:[["title","Project name","text",true],["description","Description","textarea"],["category","Category","text"],["image_url","Image URL","url"],["project_url","Project URL","url"]],cols:["title","category","project_url","is_active"],defaults:{}},
 discounts:{title:"Discounts",fields:[["title","Offer name","text",true],["code","Code","text"],["description","Promotion message","textarea"],["discount_type","Type (percentage/fixed)","text"],["amount","Amount","number"],["starts_at","Start date/time","datetime-local"],["ends_at","End date/time","datetime-local"]],cols:["title","code","discount_type","amount","is_active"],defaults:{discount_type:"percentage"}},
 testimonials:{title:"Testimonials",fields:[["client_name","Client name","text",true],["company","Business","text"],["role","Role","text"],["content","Testimonial","textarea",true],["rating","Rating (1–5)","number"],["avatar_url","Avatar URL","url"]],cols:["client_name","company","content","rating","is_active"],defaults:{}},
 faqs:{title:"FAQs",fields:[["question","Question","text",true],["answer","Answer","textarea",true]],cols:["question","answer","is_active"],defaults:{}}
 };
 const status=(el,msg)=>{if(el)el.textContent=msg};
 async function admin(){const {data:{session}}=await db.auth.getSession(); if(!session)return null;return session}
 async function load(table){
  const host=$("#db-"+table); if(!host)return;
  const {data,error}=await db.from(table).select("*").order("created_at",{ascending:false});
  if(error){status($("#status-"+table),"Error: "+error.message);return}
  const d=defs[table];
  host.innerHTML='<div class="table-wrap"><table><thead><tr>'+d.cols.map(c=>'<th>'+esc(c.replaceAll("_"," "))+'</th>').join("")+'<th>Actions</th></tr></thead><tbody>'+data.map(row=>'<tr>'+d.cols.map(c=>'<td>'+esc(c==="price"?money(row[c],row.currency):row[c]===true?"Active":row[c]===false?"Hidden":row[c])+'</td>').join("")+'<td><button class="secondary" data-edit="'+row.id+'">Edit</button> <button class="danger" data-delete="'+row.id+'">Delete</button></td></tr>').join("")+'</tbody></table></div>';
  host.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>fill(table,data.find(x=>x.id===b.dataset.edit)));
  host.querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this item?"))return;const {error}=await db.from(table).delete().eq("id",b.dataset.delete);if(error)alert(error.message);else load(table)});
  status($("#status-"+table),data.length+" record(s) loaded.");
 }
 function fill(table,row){const form=$("#form-"+table);form.dataset.id=row?.id||"";defs[table].fields.forEach(([k])=>{const el=form.elements[k];if(el)el.value=row?.[k]??defs[table].defaults[k]??""});const b=form.querySelector("button[type=submit]");b.textContent=row?"Update":"Add "+defs[table].title.slice(0,-1)}
 function mount(table){
  const section=$("#"+table);if(!section)return;
  const d=defs[table];section.innerHTML='<div class="panel"><h2>'+d.title+' Manager</h2><p class="panel-description">Changes save directly to your Supabase database.</p><form id="form-'+table+'" class="form-grid">'+d.fields.map(([k,label,type,required])=>'<div class="form-group '+(type==="textarea"?"full":"")+'"><label>'+esc(label)+'</label>'+(type==="textarea"?'<textarea name="'+k+'" '+(required?"required":"")+'></textarea>':'<input name="'+k+'" type="'+type+'" '+(required?"required":"")+(type==="number"?' step="any"':'')+' >')+'</div>').join("")+'<div class="form-group full"><label><input name="is_active" type="checkbox" checked style="width:auto"> Visible on public website</label></div><div class="form-group full actions"><button class="save" type="submit">Add '+d.title.slice(0,-1)+'</button><button class="secondary" type="button" id="cancel-'+table+'">Clear form</button></div></form><p id="status-'+table+'" class="panel-description" aria-live="polite"></p></div><div class="panel"><h2>Saved '+d.title+'</h2><div id="db-'+table+'">Loading…</div></div>';
  const form=$("#form-"+table);form.onsubmit=async e=>{e.preventDefault();const fd=new FormData(form),payload={};d.fields.forEach(([k,,type])=>{let v=fd.get(k);if(type==="number")payload[k]=v===""?null:Number(v);else if(type==="datetime-local")payload[k]=v?new Date(v).toISOString():null;else payload[k]=v||""});payload.is_active=fd.has("is_active");payload.updated_at=new Date().toISOString();const id=form.dataset.id;const req=id?db.from(table).update(payload).eq("id",id):db.from(table).insert(payload);const {error}=await req;if(error){status($("#status-"+table),"Save failed: "+error.message);return}fill(table,null);await load(table);if(window.loadDashboardStats)loadDashboardStats()};
  $("#cancel-"+table).onclick=()=>fill(table,null);load(table);
 }
 const settingDefs={
  brand:{title:"Brand & Logo",fields:[["business_name","Business name","text"],["tagline","Tagline","text"],["logo_url","Logo image URL","url"],["primary_color","Primary colour","text"],["accent_color","Accent colour","text"],["email","Business email","email"],["whatsapp","WhatsApp number","text"]],defaults:{business_name:"Sonofthelight",tagline:"Modern websites that grow your business.",logo_url:"",primary_color:"#2563eb",accent_color:"#38bdf8",email:"rotowaberachah@gmail.com",whatsapp:"+2349039467844"}},
  homepage:{title:"Homepage",fields:[["hero_heading","Hero heading","text"],["hero_description","Hero description","textarea"],["primary_button","Primary button text","text"],["secondary_button","Secondary button text","text"],["about","About section","textarea"]],defaults:{hero_heading:"Your business doesn't sleep. Your website shouldn't either.",hero_description:"Professional websites designed to help your business look credible, attract customers and grow online.",primary_button:"Start Your Project",secondary_button:"View My Work",about:"Sonofthelight creates modern websites for businesses, entrepreneurs and professionals."}},
  pricing:{title:"Pricing",fields:[["starter","Starter package","text"],["business","Business package","text"],["premium","Premium package","text"],["maintenance","Maintenance","text"],["message","Custom pricing message","textarea"]],defaults:{starter:"£150",business:"£300",premium:"£500+",maintenance:"£40/month",message:"Need something different? Tell us what you need and we'll create a custom quote."}},
  social:{title:"Social Links",fields:[["whatsapp","WhatsApp URL","url"],["instagram","Instagram URL","url"],["github","GitHub URL","url"],["facebook","Facebook URL","url"],["reddit","Reddit URL","url"],["tiktok","TikTok URL","url"],["linkedin","LinkedIn URL","url"],["fiverr","Fiverr URL","url"],["email","Business email","email"]],defaults:{whatsapp:"https://wa.me/2349039467844",instagram:"https://www.instagram.com/rotowaberachah",github:"https://github.com/1mojisola",facebook:"",reddit:"",tiktok:"",linkedin:"",fiverr:"",email:"rotowaberachah@gmail.com"}},
  seo:{title:"SEO",fields:[["title","Page title","text"],["description","Meta description","textarea"],["keywords","Keywords","text"],["image","Social sharing image URL","url"]],defaults:{title:"Sonofthelight — Professional Website Design",description:"Professional website design for businesses, entrepreneurs and professionals.",keywords:"website design, web designer, Nigeria, business websites",image:""}},
  general:{title:"General Settings",fields:[["website_online","Website online (true/false)","text"],["show_pricing","Show pricing (true/false)","text"],["show_portfolio","Show portfolio (true/false)","text"],["maintenance_mode","Maintenance mode (true/false)","text"],["template","Website template (modern/minimal/premium)","text"]],defaults:{website_online:"true",show_pricing:"true",show_portfolio:"true",maintenance_mode:"false",template:"modern"}}
 };
 async function loadSettings(){
  const section=$("#settings");if(!section)return;
  const {data,error}=await db.from("site_settings").select("*");
  if(error){section.innerHTML='<div class="panel">Could not load settings: '+esc(error.message)+'</div>';return}
  const saved=Object.fromEntries((data||[]).map(x=>[x.key,x.value||{}]));
  for(const [key,d] of Object.entries(settingDefs)){
   const fields=d.fields.map(([name,label,type])=>{
    const value=saved[key]?.[name]??d.defaults[name]??"";
    return '<div class="form-group '+(type==="textarea"?"full":"")+'"><label>'+esc(label)+'</label>'+(type==="textarea"?'<textarea name="'+name+'">'+esc(value)+'</textarea>':'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'">')+'</div>';
   }).join("");
   const panel='<div class="panel" data-settings="'+key+'"><h2>'+d.title+'</h2><p class="panel-description">These values are saved to your website database.</p><form class="form-grid" data-settings-form="'+key+'">'+fields+'<div class="form-group full actions"><button class="save" type="submit">Save '+d.title+'</button><span class="panel-description" data-save-status aria-live="polite"></span></div></form></div>';
   const target=key==="general"?$("#settings"):$("#"+key);
   if(target)target.innerHTML=panel;
  }
  section.querySelectorAll("[data-settings-form]").forEach(form=>{
   form.onsubmit=async e=>{
    e.preventDefault();const key=form.dataset.settingsForm;const value={};
    new FormData(form).forEach((v,k)=>value[k]=v);
    if(key==="general")for(const k of Object.keys(value))value[k]=String(value[k]).toLowerCase()==="true";
    const statusEl=form.querySelector("[data-save-status]");status(statusEl,"Saving…");
    const {error}=await db.from("site_settings").upsert({key,value,is_public:true,updated_at:new Date().toISOString()},{onConflict:"key"});
    status(statusEl,error?"Save failed: "+error.message:"Saved successfully.");
   };
  });
 }
 async function enquiries(){
  const section=$("#enquiries");if(!section)return;
  section.innerHTML='<div class="panel"><h2>Customer Enquiries</h2><p class="panel-description">New enquiries submitted through the public website.</p><div id="enquiryRows">Loading…</div></div>';
  const {data,error}=await db.from("enquiries").select("*").order("created_at",{ascending:false});
  if(error){$("#enquiryRows").textContent=error.message;return}
  $("#enquiryRows").innerHTML='<div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Business</th><th>Service</th><th>Message</th><th>Status</th><th>Received</th></tr></thead><tbody>'+data.map(x=>'<tr><td>'+esc(x.name)+'</td><td><a href="mailto:'+esc(x.email)+'">'+esc(x.email)+'</a></td><td>'+esc(x.business_name)+'</td><td>'+esc(x.service)+'</td><td>'+esc(x.message)+'</td><td><select data-status="'+x.id+'">'+["new","contacted","in_progress","converted","closed","spam"].map(s=>'<option '+(s===x.status?"selected":"")+'>'+s+'</option>').join("")+'</select></td><td>'+new Date(x.created_at).toLocaleString()+'</td></tr>').join("")+'</tbody></table></div>';
  $("#enquiryRows").querySelectorAll("[data-status]").forEach(el=>el.onchange=async()=>{const {error}=await db.from("enquiries").update({status:el.value,updated_at:new Date().toISOString()}).eq("id",el.dataset.status);if(error)alert(error.message)});
 }
 window.loadDashboardStats=async()=>{const pairs=[["services","statServices"],["portfolio","statPortfolio"],["enquiries","statEnquiries"],["discounts","statDiscounts"]];for(const [t,id] of pairs){const {count,error}=await db.from(t).select("*",{count:"exact",head:true});$("#"+id).textContent=error?"!":count??0}status($("#statsStatus"),"Live database connected.")};
 window.saveMessage=()=>alert("Use the database manager fields to save changes.");
 window.selectTemplate=el=>{document.querySelectorAll(".template").forEach(x=>x.classList.remove("selected"));el.classList.add("selected")};

 function mountDemoBuilder(){
  const section=$("#demos");if(!section)return;
  section.innerHTML='<div class="panel"><h2>Safe Website Demo Generator</h2><p class="panel-description">Create a quick, temporary one-page preview for a prospect. This generator uses a controlled template and does not publish or overwrite your live website.</p><form id="demoBuilder" class="form-grid"><div class="form-group"><label>Business name</label><input name="business" required placeholder="Example: Triplepwise Cakes & Events"></div><div class="form-group"><label>Tagline</label><input name="tagline" placeholder="Beautiful moments, made memorable"></div><div class="form-group full"><label>Short introduction</label><textarea name="intro" placeholder="Tell visitors what this business offers."></textarea></div><div class="form-group full"><label>Services (one per line)</label><textarea name="services" placeholder="Custom cakes&#10;Catering&#10;Event planning"></textarea></div><div class="form-group"><label>WhatsApp number (international format)</label><input name="phone" placeholder="2349039467844"></div><div class="form-group"><label>Button text</label><input name="cta" value="Make an enquiry"></div><div class="form-group full actions"><button class="save" type="submit">Generate Preview</button><button class="secondary" type="button" id="downloadDemo">Download HTML</button></div></form><p id="demoStatus" class="panel-description" aria-live="polite">Enter the prospect details and generate a preview.</p></div><div class="panel"><h2>Live Preview</h2><iframe id="demoFrame" title="Temporary website preview" sandbox="allow-forms" style="width:100%;height:620px;background:#fff;border:1px solid #29415e;border-radius:12px"></iframe></div>';
  const form=$("#demoBuilder"),frame=$("#demoFrame"),statusEl=$("#demoStatus");let generated="";
  const escHtml=v=>String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const build=()=>{const d=new FormData(form),name=escHtml(d.get("business")||"Your Business"),tag=escHtml(d.get("tagline")||"Welcome to our business"),intro=escHtml(d.get("intro")||"Discover our services and get in touch today."),phone=String(d.get("phone")||"").replace(/[^0-9]/g,""),cta=escHtml(d.get("cta")||"Make an enquiry"),services=String(d.get("services")||"").split("\n").map(x=>x.trim()).filter(Boolean).slice(0,12);
   const cards=services.length?services.map(x=>'<article><h3>'+escHtml(x)+'</h3><p>Quality service, thoughtfully delivered.</p></article>').join(""):'<article><h3>Our Services</h3><p>Add the business services to personalise this preview.</p></article>';
   const link=phone?'https://wa.me/'+phone+'?text='+encodeURIComponent("Hello, I would like to make an enquiry about your services."):'#contact';
   return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+name+'</title><style>*{box-sizing:border-box}body{margin:0;font:16px Arial,sans-serif;color:#172033;background:#f7f9fc}header{padding:22px 7%;display:flex;justify-content:space-between;background:#fff;border-bottom:1px solid #e5eaf1}header b{font-size:20px}.hero{padding:85px 8%;background:linear-gradient(130deg,#102747,#2563a5);color:white}.hero h1{font-size:clamp(38px,6vw,64px);max-width:800px;margin:10px 0}.hero p{max-width:650px;line-height:1.7;color:#e0ecfa}.btn{display:inline-block;margin-top:18px;background:#fff;color:#102747;padding:14px 20px;border-radius:7px;text-decoration:none;font-weight:bold}.services{padding:65px 8%}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:15px}.grid article{background:#fff;border:1px solid #e4eaf1;border-radius:10px;padding:22px}footer{padding:35px 8%;background:#101c2e;color:#dce8f6}small{color:#6d7d91}</style></head><body><header><b>'+name+'</b><span>Welcome</span></header><main><section class="hero"><small>WELCOME</small><h1>'+tag+'</h1><p>'+intro+'</p><a class="btn" href="'+link+'">'+cta+'</a></section><section class="services"><h2>What We Offer</h2><div class="grid">'+cards+'</div></section></main><footer><b>'+name+'</b><p>Get in touch to learn more about our services.</p><a class="btn" href="'+link+'">'+cta+'</a></footer></body></html>';
  };
  form.onsubmit=e=>{e.preventDefault();generated=build();frame.srcdoc=generated;status(statusEl,"Preview generated. Review it, then download the HTML to share or deploy separately.");};
  $("#downloadDemo").onclick=()=>{if(!generated){status(statusEl,"Generate the preview first.");return}const blob=new Blob([generated],{type:"text/html"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="sono-demo-preview.html";a.click();URL.revokeObjectURL(url);};
 }
\n document.addEventListener("DOMContentLoaded",async()=>{if(!await admin())return;Object.keys(defs).forEach(mount);loadSettings();enquiries();loadDashboardStats();mountDemoBuilder()});
})();