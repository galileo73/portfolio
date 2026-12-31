import Container from "./Container";
import { useI18n } from "../../i18n/i18n-context";
import { profile } from "../../data/profile";

export default function Footer() {
 const {lang}=useI18n(); const cs=lang==="cs";
 const email=<a href={"mailto:"+profile.contactEmail}>{profile.contactEmail}</a>;
 const authority=<a href="https://uoou.gov.cz/" target="_blank" rel="noopener noreferrer">ÚOOÚ (uoou.gov.cz)</a>;
 const netlify=<a href="https://www.netlify.com/privacy/" target="_blank" rel="noopener noreferrer">Netlify</a>;
 const google=<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google</a>;
 const dpa=<a href="https://www.netlify.com/gdpr-ccpa/" target="_blank" rel="noopener noreferrer">Netlify DPA</a>;
 const transfer=<a href="https://policies.google.com/privacy/frameworks" target="_blank" rel="noopener noreferrer">{cs?"Pravidla Google pro předávání údajů":"Google data transfer frameworks"}</a>;
 const retention=<a href="https://docs.netlify.com/manage/monitoring/observability/overview/" target="_blank" rel="noopener noreferrer">{cs?"pravidla uchovávání technických záznamů":"technical log retention information"}</a>;
 return <footer className="border-t border-neutral-800 py-10" id="privacy">
  <Container>
    <details className="privacy-details">
      <summary>{cs?"Ochrana osobních údajů":"Privacy notice"}</summary>
      {cs?<><p>Správcem tohoto osobního portfolia je Gianluigi Rossi, Praha, Česko. Kontakt: {email}.</p>
      <p><strong>Provoz webu.</strong> Poskytovatel hostingu může zpracovávat IP adresy, údaje o prohlížeči, časy a adresy požadavků pro zajištění dostupnosti, bezpečnosti a řešení technických problémů. Právním základem je oprávněný zájem na bezpečném provozu (čl. 6 odst. 1 písm. f GDPR).</p>
      <p><strong>Kontakt.</strong> Pokud mi zašlete e-mail, zpracovávám kontaktní údaje a obsah zprávy pro odpověď a případnou další spolupráci: na základě oprávněného zájmu nebo jednání o smlouvě na Vaši žádost (čl. 6 odst. 1 písm. f nebo b). Poskytnutí údajů je dobrovolné; bez kontaktních údajů nemusím být schopen odpovědět.</p>
      <p><strong>Cookies a externí služby.</strong> Aplikace nepoužívá analytické ani reklamní cookies, sledovací skripty nebo kontaktní formulář. Nastavení jazyka, zvuku a 3D se neukládají trvale. Zvuk je volitelný. Externí odkazy mají vlastní zásady ochrany osobních údajů. Poskytovateli služeb jsou {netlify} pro hosting a {google} (Gmail) pro e-mail.</p>
      <p><strong>Doba uchovávání.</strong> Technické záznamy jsou uchovávány podle potřeby provozu, zabezpečení a pravidel poskytovatele hostingu; doba dostupnosti záznamů závisí na službě a tarifu (viz {retention}). E-maily týkající se dotazů, které nevedou ke spolupráci, uchovávám nejdéle 12 měsíců od posledního kontaktu, pokud delší uchování nevyžaduje právní povinnost. Údaje související se spoluprací uchovávám po dobu nezbytnou pro plnění smlouvy a právních povinností.</p>
      <p><strong>Předávání údajů.</strong> Poskytovatelé a jejich dílčí dodavatelé mohou zpracovávat údaje mimo EHP. Pro předávání do USA poskytovatelé uvádějí rámec EU–USA pro ochranu osobních údajů (DPF) a tam, kde je to relevantní, standardní smluvní doložky. Informace o zárukách a jejich dostupnosti: {dpa}, {transfer}. Další informace lze vyžádat na kontaktním e-mailu.</p>
      <p><strong>Vaše práva.</strong> Můžete požádat o přístup, opravu, výmaz, omezení, přenositelnost (pokud se uplatní) nebo vznést námitku na kontaktním e-mailu. Máte právo kdykoliv vznést námitku proti zpracování založenému na oprávněném zájmu. Stížnost lze podat u {authority}. Web neprovádí automatizované rozhodování ani profilování.</p>
      <p>Poslední aktualizace: 31. 12. 2026.</p></>:<>
      <p>This personal portfolio is operated by Gianluigi Rossi, Prague, Czechia. Contact: {email}.</p>
      <p><strong>Website operation.</strong> The host may process IP addresses, browser information, request times and URLs to provide availability, security and troubleshooting. The legal basis is legitimate interest in secure operation (GDPR Article 6(1)(f)).</p>
      <p><strong>Contact.</strong> If you email me, contact details and message content are used to reply and, where relevant, discuss prospective work, on the basis of legitimate interests or steps requested before a contract (Article 6(1)(f) or (b)). Sharing information is voluntary; without contact details I may not be able to respond.</p>
      <p><strong>Cookies and external services.</strong> This application implements no analytics, advertising cookies, tracking scripts or contact form. Language, audio and 3D settings are not stored persistently. Sound is optional. External links have separate privacy notices. The service providers are {netlify} for hosting and {google} (Gmail) for email.</p>
      <p><strong>Retention.</strong> Technical records are retained according to operational and security needs and the hosting provider's retention rules; log availability depends on the service and plan (see {retention}). I retain enquiries that do not lead to an engagement for no more than 12 months after the last contact, unless a legal obligation requires longer retention. Records relating to an engagement are kept as necessary to perform the contract and meet legal obligations.</p>
      <p><strong>International transfers.</strong> Providers and their subcontractors may process data outside the EEA. For US transfers, the providers describe the EU–US Data Privacy Framework (DPF) and, where applicable, standard contractual clauses. Details of the safeguards and how to obtain them: {dpa}, {transfer}. Further information can be requested using the contact email.</p>
      <p><strong>Your rights.</strong> You may request access, rectification, erasure, restriction, portability where applicable, or object to processing using the contact email. You have the right to object at any time to processing based on legitimate interests. You may complain to the Czech Data Protection Authority ({authority}). This site does not perform automated decision-making or profiling.</p>
      <p>Last updated: 31 December 2026.</p></>}
    </details>
    <div className="mt-8 flex flex-wrap justify-between gap-4 text-sm text-neutral-400"><p>© {new Date().getFullYear()} Gianluigi Rossi</p><a href="#home">{cs?"Zpět nahoru":"Back to top"} ↑</a></div>
  </Container>
 </footer>;
}
