const SUPABASE_URL="https://oughvnubnadulfpxkkxn.supabase.co";
const SUPABASE_KEY="sb_publishable_5iS7u0vVMbQmJdVMlqiBqw_FhIs13so";
const sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
const safe=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function publicContent(){
 const [{data:services},{data:portfolio},{data:faqs},{data:settings}]=await Promise.all([
 sb.from("services").select("*").eq("is_active",true).order("sort_order"),
 sb.from("portfolio").select("*").eq("is_active",true).order("sort_order"),
 sb.from("faqs").select("*").eq("is_active",true).order("sort_order"),
 sb.from("site_settings").select("*").eq("is_public",true)
 ]);
 const cfg=Object.fromEntries((settings||[]).map(x=>[x.key,x.value]));
 if(services?.length){const host=document.querySelector("#services .cards");if(host)host.innerHTML=services.map((x,i)=>'<article><b>'+String(i+1).padStart(2,"0")+'</b><h3>'+safe(x.name)+'</h3><p>'+safe(x.description)+'</p>'+(x.price!=null?'<strong>'+safe(new Intl.NumberFormat("en-GB",{style:"currency",currency:x.currency||"GBP"}).format(x.price))+'</strong>':'')+'</article>').join("")}
 if(portfolio?.length){const host=document.querySelector("#work .projects");if(host)host.innerHTML=portfolio.map(x=>'<article>'+(x.image_url?'<img src="'+safe(x.image_url)+'" alt="'+safe(x.title)+'" style="width:100%;height:150px;object-fit:cover;border-radius:8px">':'')+'<small>'+safe(x.category)+'</small><h3>'+safe(x.title)+'</h3><p>'+safe(x.description)+'</p>'+(x.project_url?'<a href="'+safe(x.project_url)+'" target="_blank" rel="noopener">View project ↗</a>':'')+'</article>').join("")}
 if(faqs?.length){let host=document.querySelector("#faq-public");if(!host){host=document.createElement("section");host.id="faq-public";host.innerHTML='<p class="eyebrow">QUESTIONS</p><h2>Frequently asked <span>questions.</span></h2><div class="faq-list"></div>';document.querySelector("#contact").before(host)}host.querySelector(".faq-list").innerHTML=faqs.map(x=>'<details><summary>'+safe(x.question)+'</summary><p>'+safe(x.answer)+'</p></details>').join("")}
 const home=cfg.homepage||{};if(home.hero_heading){const h=document.querySelector(".hero h1");if(h)h.textContent=home.hero_heading}if(home.hero_description){const p=document.querySelector(".hero .lead");if(p)p.textContent=home.hero_description}
 const brand=cfg.brand||{};
 if(brand.business_name)document.querySelectorAll(".logo").forEach(x=>{if(x.classList.contains("logo"))x.textContent=brand.business_name+"."});
 if(brand.primary_color)document.documentElement.style.setProperty("--light",brand.primary_color);
 if(brand.accent_color)document.documentElement.style.setProperty("--accent",brand.accent_color);
 if(brand.tagline){const footer=document.querySelector("footer p");if(footer)footer.textContent=brand.tagline}
 if(brand.logo_url){document.querySelectorAll("header .logo,footer .logo").forEach(el=>{el.innerHTML='<img src="'+safe(brand.logo_url)+'" alt="'+safe(brand.business_name||"Sonofthelight")+'" style="max-height:42px;max-width:180px;object-fit:contain">'})}

 const pricing=cfg.pricing||{};
 const priceCards=document.querySelectorAll("#pricing .prices article");
 [pricing.starter,pricing.business,pricing.premium].forEach((v,i)=>{if(v&&priceCards[i]){const strong=priceCards[i].querySelector("strong");if(strong)strong.textContent=v}});
 if(pricing.message){let p=document.querySelector("#pricing .pricing-message");if(!p){p=document.createElement("p");p.className="pricing-message";document.querySelector("#pricing .prices")?.after(p)}if(p)p.textContent=pricing.message}
 const social=cfg.social||{};
 const socialMap={instagram:social.instagram,github:social.github,facebook:social.facebook};
 Object.entries(socialMap).forEach(([name,url])=>{if(!url)return;document.querySelectorAll('a[href*="'+name+'"]').forEach(a=>a.href=url)});
 if(social.whatsapp){document.querySelectorAll('a[href*="wa.me"]').forEach(a=>a.href=social.whatsapp)}
 if(social.email){document.querySelectorAll('a[href^="mailto:"]').forEach(a=>a.href="mailto:"+social.email)}
 const seo=cfg.seo||{};
 if(seo.title){document.title=seo.title;let m=document.querySelector('meta[property="og:title"]');if(!m){m=document.createElement("meta");m.setAttribute("property","og:title");document.head.appendChild(m)}m.content=seo.title}
 if(seo.description){let m=document.querySelector('meta[name="description"]');if(!m){m=document.createElement("meta");m.name="description";document.head.appendChild(m)}m.content=seo.description}
 if(seo.keywords){let m=document.querySelector('meta[name="keywords"]');if(!m){m=document.createElement("meta");m.name="keywords";document.head.appendChild(m)}m.content=seo.keywords}
 if(seo.image){let m=document.querySelector('meta[property="og:image"]');if(!m){m=document.createElement("meta");m.setAttribute("property","og:image");document.head.appendChild(m)}m.content=seo.image}
 const general=cfg.general||{};
 if(general.show_pricing===false){const el=document.querySelector("#pricing");if(el)el.hidden=true}
 if(general.show_portfolio===false){const el=document.querySelector("#work");if(el)el.hidden=true}
 if(general.website_online===false||general.maintenance_mode===true){document.body.innerHTML='<main style="min-height:100vh;display:grid;place-items:center;padding:30px;background:#070b12;color:#fff;text-align:center;font-family:Arial"><div><h1>Sonofthelight is temporarily unavailable</h1><p>Please check back soon.</p></div></main>'}
 const homeButtons=cfg.homepage||{};
 const ctas=document.querySelectorAll(".hero .actions a");
 if(homeButtons.primary_button&&ctas[0])ctas[0].textContent=homeButtons.primary_button+" ↗";
 if(homeButtons.secondary_button&&ctas[1])ctas[1].textContent=homeButtons.secondary_button;
 if(homeButtons.about){const about=document.querySelector("#about .split div:last-child p");if(about)about.textContent=homeButtons.about}

}
document.addEventListener("DOMContentLoaded",()=>{
 publicContent();
 const form=document.querySelector("#form");if(form){form.innerHTML='<input required name="name" placeholder="Your name"><input required type="email" name="email" placeholder="Your email address"><input name="phone" placeholder="Phone / WhatsApp (optional)"><input name="business" placeholder="Business / Brand"><input name="service" placeholder="Service you need (optional)"><textarea required name="message" rows="6" placeholder="Tell me about the project..."></textarea><button class="btn primary">Send Enquiry ↗</button><p id="formStatus" role="status"></p>';form.onsubmit=async e=>{e.preventDefault();const fd=new FormData(form);const payload={name:fd.get("name"),email:fd.get("email"),phone:fd.get("phone")||"",business_name:fd.get("business")||"",service:fd.get("service")||"",message:fd.get("message"),status:"new"};const status=document.querySelector("#formStatus");const btn=form.querySelector("button");btn.disabled=true;status.textContent="Sending…";const {error}=await sb.from("enquiries").insert(payload);btn.disabled=false;if(error){status.textContent="Could not send. Please WhatsApp us instead.";return}form.reset();status.textContent="Thank you! Your enquiry has been received. We'll get back to you soon."}}
 const menu=document.querySelector(".menu");if(menu)menu.onclick=()=>{const n=document.querySelector("nav");n.style.display=n.style.display==="flex"?"none":"flex";n.style.position="absolute";n.style.top="78px";n.style.left="0";n.style.right="0";n.style.padding="24px";n.style.background="#070b12";n.style.flexDirection="column"};
 const aiOpen=document.getElementById("aiOpen"),aiPanel=document.getElementById("aiPanel"),aiClose=document.getElementById("aiClose"),aiForm=document.getElementById("aiForm"),aiInput=document.getElementById("aiInput"),aiMessages=document.getElementById("aiMessages");
 if(aiOpen&&aiPanel&&aiClose&&aiForm){aiOpen.onclick=()=>{aiPanel.classList.add("open");aiInput.focus()};aiClose.onclick=()=>aiPanel.classList.remove("open");function addAI(t,w){const d=document.createElement("div");d.className="ai-bubble "+w;d.textContent=t;aiMessages.appendChild(d);aiMessages.scrollTop=aiMessages.scrollHeight;return d}function freeSonnyReply(message){
 const q=String(message||"").toLowerCase().replace(/[^a-z0-9£+\s]/g," ").replace(/\s+/g," ").trim();
 const prices="Our current guide prices are: Landing Page £150; Portfolio/Personal Website £150; Salon/Barber Website £200; Restaurant & Café Website £250; Event Business Website £250; Website Redesign £250; Business Website £300; Hotel & Guest House Website £350; E-commerce Website £500; Website Maintenance £40/month. Final quotes depend on the project scope.";
 if(/price|pricing|cost|how much|budget|fee|rate/.test(q))return prices+" If you tell me what kind of business you run, I can suggest the most suitable option.";
 if(/service|what do you do|offer|help with|work you/.test(q))return "Sonofthelight provides website design and redesign, landing pages, business and e-commerce websites, plus creative services such as logo design, ebook covers, writing, proofreading, banners, flyers and posters. We can also discuss other project needs.";
 if(/portfolio|previous work|examples|sample|show me.*work/.test(q))return "You can view some Sonofthelight projects here: Show Café — https://show-cafe.vercel.app ; Elite Mobile Barber — https://v0-elite-mobile-barber.vercel.app ; R.M Event Planners — https://rm-event-planners-website--oluwatoyinmojis.replit.app .";
 if(/contact|whatsapp|phone|call|email|reach|message/.test(q))return "You can contact Berachah at Sonofthelight on WhatsApp: +234 903 946 7844, or email rotowaberachah@gmail.com. You can also submit the enquiry form on this website.";
 if(/start|begin|interested|need a website|want a website|build.*website|make.*website/.test(q))return "Great! To get started, tell us your business name, what you offer, the type of website you need, and any preferred colours or examples. You can send those details through the enquiry form or WhatsApp +234 903 946 7844. We can prepare a free website preview before you decide.";
 if(/free preview|preview|demo/.test(q))return "Yes. Sonofthelight can prepare a free website preview so you can see a direction for your business before deciding. Share your business name, services, location and any photos or logo you have.";
 if(/hello|hi|hey|good morning|good afternoon|good evening/.test(q))return "Hello! 👋 I'm Sonny, Sonofthelight's website assistant. I can explain our services, guide prices, previous work and how to request a free website preview. What would you like help with?";
 if(/thank/.test(q))return "You're welcome! If you have a project in mind, tell me a little about it and I'll point you in the right direction.";
 return "Thanks for reaching out! I can help with Sonofthelight's services, website prices, portfolio and free-preview process. For a tailored answer, tell me what your business does and what you'd like to create. You can also WhatsApp Berachah on +234 903 946 7844.";
}
async function getAIReply(message){
 try{
  const r=await fetch("https://oughvnubnadulfpxkkxn.supabase.co/functions/v1/sonny-ai",{method:"POST",headers:{"Content-Type":"application/json","apikey":SUPABASE_KEY},body:JSON.stringify({message})});
  const j=await r.json();
  if(r.ok&&j.reply)return j.reply;
 }catch(e){}
 return freeSonnyReply(message);
}aiForm.onsubmit=async e=>{e.preventDefault();const q=aiInput.value.trim();if(!q)return;addAI(q,"user");aiInput.value="";const a=addAI("Thinking…","bot");a.textContent=await getAIReply(q)}}
});