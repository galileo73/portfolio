import { useEffect, useRef, useState } from "react";
import Container from "./Container";
import { useI18n } from "../../i18n/i18n-context";

export default function Header() {
  const { t, lang, setLang } = useI18n();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuButton=useRef<HTMLButtonElement>(null);
  useEffect(()=>{if(!mobileMenuOpen)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape"){setMobileMenuOpen(false);menuButton.current?.focus();}};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[mobileMenuOpen]);
  const [active,setActive]=useState("home");
  useEffect(()=>{
    const ids=["home","experience","innovation","projects","education","contact"];
    const update=()=>{
      let current="home";
      for(const id of ids){const el=document.getElementById(id);if(el && el.getBoundingClientRect().top<=145)current=id;}
      setActive(current);
    };
    let frame=0;const onScroll=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});};
    window.addEventListener("scroll",onScroll,{passive:true});update();
    return()=>{window.removeEventListener("scroll",onScroll);cancelAnimationFrame(frame);};
  },[]);
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="fixed top-0 left-0 w-full z-50 border-b border-neutral-800/80 bg-black/70 backdrop-blur-xl">
      <Container>
        <div className="h-16 flex items-center justify-between">
          <a
            href="#home" aria-current={active==="home"?"location":undefined}
            className="text-base sm:text-lg font-semibold tracking-tight text-white"
          >
            Gianluigi Rossi
          </a>

          <div className="flex items-center gap-2 sm:gap-4">
            {/* Mobile menu button */}
            <button
              type="button"
              className="lg:hidden p-2 text-neutral-300 hover:text-white transition"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              ref={menuButton}
              aria-controls={mobileMenuOpen?"mobile-navigation":undefined}
              aria-label={lang==="cs"?"Přepnout navigační nabídku":"Toggle navigation menu"}
            >
              {mobileMenuOpen ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>

            {/* Desktop navigation */}
            <nav className="hidden lg:flex items-center gap-5 text-sm text-neutral-300">
              <a href="#experience" aria-current={active==="experience"?"location":undefined} className="hover:text-white transition">
                {t.nav.experience}
              </a>
              <a href="#education" aria-current={active==="education"?"location":undefined} className="hover:text-white transition">
                {t.nav.education}
              </a>
              <a href="#innovation" aria-current={active==="innovation"?"location":undefined} className="hover:text-white transition">{lang === "cs" ? "Projekty" : "Projects"}</a>
              <a href="#projects" aria-current={active==="projects"?"location":undefined} className="hover:text-white transition">
                {t.nav.projects}
              </a>
              <a href="#contact" aria-current={active==="contact"?"location":undefined} className="hover:text-white transition">
                {t.nav.contact}
              </a>
            </nav>

            <div className="flex items-center rounded-xl border border-neutral-800 overflow-hidden text-sm">
              <button
                type="button"
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
                aria-label="EN — Switch language to English"
                className={`px-3 py-1.5 transition ${
                  lang === "en"
                    ? "bg-white text-black"
                    : "bg-transparent text-neutral-300 hover:text-white"
                }`}
              >
                EN
              </button>

              <button
                type="button"
                onClick={() => setLang("cs")}
                aria-pressed={lang === "cs"}
                aria-label="CZ — Přepnout jazyk do češtiny"
                className={`px-3 py-1.5 transition ${
                  lang === "cs"
                    ? "bg-white text-black"
                    : "bg-transparent text-neutral-300 hover:text-white"
                }`}
              >
                CZ
              </button>
            </div>
          </div>
        </div>

        {/* Mobile navigation dropdown */}
        {mobileMenuOpen && (
          <nav id="mobile-navigation" className="lg:hidden py-4 border-t border-neutral-800">
            <div className="flex flex-col gap-4 text-sm text-neutral-300">
              <a
                href="#experience" aria-current={active==="experience"?"location":undefined}
                onClick={closeMobileMenu}
                className="hover:text-white transition py-2"
              >
                {t.nav.experience}
              </a>
              <a
                href="#education" aria-current={active==="education"?"location":undefined}
                onClick={closeMobileMenu}
                className="hover:text-white transition py-2"
              >
                {t.nav.education}
              </a>
              <a href="#innovation" aria-current={active==="innovation"?"location":undefined} onClick={closeMobileMenu} className="hover:text-white transition py-2">{lang === "cs" ? "Projekty" : "Projects"}</a>
              <a
                href="#projects" aria-current={active==="projects"?"location":undefined}
                onClick={closeMobileMenu}
                className="hover:text-white transition py-2"
              >
                {t.nav.projects}
              </a>
              <a
                href="#contact" aria-current={active==="contact"?"location":undefined}
                onClick={closeMobileMenu}
                className="hover:text-white transition py-2"
              >
                {t.nav.contact}
              </a>
            </div>
          </nav>
        )}
      </Container>
    </header>
  );
}
