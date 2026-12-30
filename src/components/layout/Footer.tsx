import Container from "./Container";
import { useI18n } from "../../i18n/i18n-context";
import { profile } from "../../data/profile";

export default function Footer() {
 const {lang}=useI18n(); const cs=lang==="cs";
 const email=<a href={"mailto:"+profile.contactEmail}>{profile.contactEmail}</a>;
 const authority=<a href="https://uoou.gov.cz/" target="_blank" rel="noopener noreferrer">ÚOOÚ (uoou.gov.cz)</a>;
 const netlify=<a href="https://www.netlify.com/privacy/" target="_blank" rel="noopener noreferrer">Netlify</a>;
 const google=<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google</a>;
 return <footer className="border-t border-neutral-800 py-10" id="privacy">
  <Container>
    <details className="privacy-details">
      <summary>{cs?"Ochrana osobních údajů":"Privacy notice"}</summary>
      {cs?<><p>Správcem tohoto osobního portfolia je Gianluigi Rossi, Praha, Česko. Kontakt: {email}.</p>
      <p><strong>Provoz webu.</strong> Poskytovatel hostingu může zpracovávat IP adresy, údaje o prohlížeči, časy a adresy požadavků pro zajištění dostupnosti, bezpečnosti a řešení technických problémů. Navrhovaným právním základem je oprávněný zájem na bezpečném provozu (čl. 6 odst. 1 písm. f GDPR).</p>
      <p><strong>Kontakt.</strong> Pokud mi zašlete e-mail, zpracovávám kontaktní údaje a obsah zprávy pro odpověď a případnou další spolupráci: na základě oprávněného zájmu nebo jednání o smlouvě na Vaši žádost (čl. 6 odst. 1 písm. f nebo b). Poskytnutí údajů je dobrovolné; bez kontaktních údajů nemusím být schopen odpovědět.</p>
      <p><strong>Cookies a externí služby.</strong> Aplikace nepoužívá analytické ani reklamní cookies, sledovací skripty nebo kontaktní formulář. Nastavení jazyka, zvuku a 3D se neukládají trvale. Zvuk je volitelný. Externí odkazy mají vlastní zásady ochrany osobních údajů. Předpokládanými poskytovateli jsou {netlify} pro hosting a {google} pro e-mail; mohou zpracovávat údaje mimo EHP.</p>
      <p><strong>Uchovávání a předávání.</strong> Technické záznamy mají být uchovávány pouze po dobu nezbytnou pro provoz a bezpečnost. E-maily po dobu vyřízení dotazu a nezbytného navazujícího jednání nebo plnění právních povinností. Konkrétní lhůty, příjemci a záruky mezinárodního předávání musí být potvrzeny před veřejným vydáním.</p>
      <p><strong>Vaše práva.</strong> Můžete požádat o přístup, opravu, výmaz, omezení, přenositelnost (pokud se uplatní) nebo vznést námitku na kontaktním e-mailu. Stížnost lze podat u {authority}. Web neprovádí automatizované rozhodování ani profilování.</p>
      <p>Revize pro předběžnou verzi: 30. 12. 2026. Údaje o skutečném hostingu a zpracování budou ověřeny před zveřejněním.</p></>:<>
      <p>This personal portfolio is operated by Gianluigi Rossi, Prague, Czechia. Contact: {email}.</p>
      <p><strong>Website operation.</strong> The host may process IP addresses, browser information, request times and URLs to provide availability, security and troubleshooting. The proposed legal basis is legitimate interest in secure operation (GDPR Article 6(1)(f)).</p>
      <p><strong>Contact.</strong> If you email me, contact details and message content are used to reply and, where relevant, discuss prospective work, on the basis of legitimate interests or steps requested before a contract (Article 6(1)(f) or (b)). Sharing information is voluntary; without contact details I may not be able to respond.</p>
      <p><strong>Cookies and external services.</strong> This application implements no analytics, advertising cookies, tracking scripts or contact form. Language, audio and 3D settings are not stored persistently. Sound is optional. External links have separate privacy notices. Intended service providers are {netlify} for hosting and {google} for email; they may process data outside the EEA.</p>
      <p><strong>Retention and transfers.</strong> Technical records should be kept only as needed for service and security. Email should be retained for dealing with the enquiry, necessary follow-up or legal obligations. Specific retention periods, recipients and international transfer safeguards must be confirmed before public release.</p>
      <p><strong>Your rights.</strong> You may request access, rectification, erasure, restriction, portability where applicable, or object to processing using the contact email. You may complain to the Czech Data Protection Authority ({authority}). This site does not perform automated decision-making or profiling.</p>
      <p>Release candidate review: 30 December 2026. Actual hosting and processing details remain subject to confirmation before public release.</p></>}
    </details>
    <div className="mt-8 flex flex-wrap justify-between gap-4 text-sm text-neutral-400"><p>© {new Date().getFullYear()} Gianluigi Rossi</p><a href="#home">{cs?"Zpět nahoru":"Back to top"} ↑</a></div>
  </Container>
 </footer>;
}
