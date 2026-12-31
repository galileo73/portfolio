import Container from "../layout/Container";
import { useI18n } from "../../i18n/i18n-context";

const items = [
  { title:"ExoSpace", kind:"exo", status:["Engineering & consulting","Inženýrství a poradenství"], desc:["Engineering leadership and specialist consulting for space and mission-critical programmes.","Inženýrské vedení a odborné poradenství pro kosmické a kritické programy."], tech:"System engineering · Governance · Security" },
  { title:"Rewebra AI", kind:"rewebra", status:["Digital product","Digitální produkt"], desc:["AI-assisted website diagnostics, repair and reengineering, with evidence-based technical analysis.","Diagnostika, opravy a modernizace webových stránek s podporou AI a technickou analýzou."], tech:"AI · Web engineering · Automation" },
  { title:"GALAXIA", kind:"galaxia", status:["In development","Ve vývoji"], desc:["Original space strategy game exploring cooperative progression, research and strategic alliances.","Originální vesmírná strategie zaměřená na spolupráci, výzkum a strategické aliance."], tech:"Godot · Game systems · Simulation" },
  { title:"Maleficum", kind:"maleficium", status:["In development","Ve vývoji"], desc:["Original medieval horror game focused on atmosphere, superstition and environmental storytelling.","Originální středověká hororová hra zaměřená na atmosféru, pověry a příběh prostředí."], tech:"3D environments · Game design" },
];
export default function Innovation(){
 const {lang}=useI18n(); const cs=lang==="cs", i=cs?1:0;
 return <section id="innovation" className="innovation-section"><Container>
   <p className="eyebrow">{cs?"Nezávislé projekty":"Independent projects"}</p>
   <h2 className="editorial-heading">{cs?"Od systémů k novým produktům.":"From systems to new frontiers."}</h2>
   <p className="section-lead">{cs?"Vybrané technologické a kreativní projekty mimo hlavní profesní dráhu.":"Selected engineering, AI and creative ventures alongside my space systems work."}</p>
   <div className="innovation-grid">{items.map(p=><article key={p.title} className="innovation-card">
     <div className={"project-art "+p.kind}><img src={"/visuals/projects/"+p.kind+".webp"} alt="" loading="lazy" decoding="async" width="836" height="470"/><span className="concept-label">{cs?"Koncepční ilustrace":"Concept illustration"}</span></div>
     <div className="project-body"><span className="project-status">{p.status[i]}</span><h3>{p.title}</h3><p>{p.desc[i]}</p><small>{p.tech}</small></div>
   </article>)}</div>
 </Container></section>;
}
