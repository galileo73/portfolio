import { useI18n } from "./i18n/i18n-context";
import Header from "./components/layout/Header";
import Hero from "./components/sections/Hero";
import Bento from "./components/sections/Bento";
import Experience from "./components/sections/Experience";
import Projects from "./components/sections/Projects";
import Education from "./components/sections/Education";
import Contact from "./components/sections/Contact";
import Innovation from "./components/sections/Innovation";
import Footer from "./components/layout/Footer";

export default function App() {
  const {lang}=useI18n();
  return (
    <div className="min-h-screen w-full text-white">
      <a className="skip-link" href="#main-content">{lang==="cs"?"Přejít na obsah":"Skip to content"}</a>
      <Header />
      {/* header is h-16 => pt-16 keeps alignment tight */}
      <main id="main-content" tabIndex={-1} className="pt-16">
        <Hero />
        <Bento />
        <Experience />
        <Innovation />
        <Projects />
        <Education />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}