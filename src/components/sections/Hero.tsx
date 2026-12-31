import { lazy, Suspense, useState, useRef, useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import Container from "../layout/Container";
import profileImg from "../../assets/profile.webp";
import { useI18n } from "../../i18n/i18n-context";
import { profile } from "../../data/profile";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { FiArrowUpRight, FiDownload, FiPause, FiPlay, FiVolume2, FiVolumeX, FiEye, FiMaximize2 } from "react-icons/fi";
import type { SceneStatus } from "../experience/OrbitalScene";
const OrbitalScene = lazy(() => import("../experience/OrbitalScene"));
const CompatibleOrbitalScene = lazy(() => import("../experience/CompatibleOrbitalScene"));

export default function Hero() {
  const { t, lang } = useI18n();
  const cs = lang === "cs";
  const reduced = useReducedMotion() ?? window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [paused, setPaused] = useState(false);
  const [motionOverride,setMotionOverride] = useState(false);
  const [sound, setSound] = useState(false);
  const [audioPending,setAudioPending] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [volume,setVolume] = useState(0.65);
  const [audioError,setAudioError] = useState(false);
  const [paths,setPaths] = useState(true);
  const [zoom,setZoom] = useState(false);
  useEffect(() => () => { audio.current?.pause(); }, []);
  const toggleSound = async () => {
    if (sound) { audio.current?.pause(); setSound(false); return; }
    if(audioPending)return;
    setAudioPending(true);
    setAudioError(false);
    if(!audio.current) {
      audio.current = new Audio("/audio/orbital-ambient-v2.mp3");
      audio.current.loop = true;
      audio.current.addEventListener("error",()=>{setSound(false);setAudioError(true);});
    }
    audio.current.volume = volume;
    try { await audio.current.play(); setSound(true); }
    catch { setSound(false); setAudioError(true); }
    finally { setAudioPending(false); }
  };
  const changeVolume = (v:number) => {
    setVolume(v);
    if(audio.current)audio.current.volume=v;
  };

  const [immersive, setImmersive] = useState(true);
  const sceneRef=useRef<HTMLDivElement>(null);
  const [sceneVisible,setSceneVisible]=useState(false);
  const [requested,setRequested]=useState(false);
  const [sceneStatus,setSceneStatus]=useState<SceneStatus>("loading");
  const [sceneKey,setSceneKey]=useState(0);
  useEffect(()=>{
    const el=sceneRef.current;
    if(!el)return;
    let timer:number|undefined;
    const threshold=.20;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting||entry.intersectionRatio<threshold){window.clearTimeout(timer);return;}
      // Paint the static poster first; never load the heavy scene offscreen.
      window.clearTimeout(timer);
      timer=window.setTimeout(()=>{setSceneVisible(true);observer.disconnect();},250);
    },{threshold});
    observer.observe(el);
    return()=>{observer.disconnect();window.clearTimeout(timer);};
  },[]);
  const mountScene=immersive&&(sceneVisible||requested);
  const unavailable=immersive&&sceneStatus==="unavailable";
  const ready=immersive&&(sceneStatus==="ready"||unavailable);
  // Always prefer an interactive 3D scene; only automatic motion respects the OS setting.
  const animated=!paused&&(!reduced||motionOverride);
  const toggleAnimation=()=>{
    if(animated){setPaused(true);return;}
    setMotionOverride(true);
    setPaused(false);
  };
  const toggleScene=()=>{
    setRequested(true);
    if(unavailable){setSceneStatus("loading");setSceneKey(v=>v+1);return;}
    if(!immersive)setSceneStatus("loading");
    setImmersive(v=>!v);
  };
  return (
    <section id="home" className="hero-shell">
      <Container className="hero-layout">
        <div className="hero-copy">
          <div className="identity"><img src={profileImg} alt={profile.name} width="76" height="76" decoding="async"/><div><strong>{profile.name}</strong><span>Prague · Europe</span></div></div>
          <p className="eyebrow">{cs ? "Architekt kosmických systémů" : "Space systems architect & technical consultant"}</p>
          <h1>{cs ? <>Inženýrství pro<br/><em>nové horizonty.</em></> : <>Engineering<br/>beyond <em>orbit.</em></>}</h1>
          <p className="hero-description">{cs ? "Více než dvě desetiletí zkušeností s GNSS, kritickými systémy a bezpečnou digitální architekturou. Od kosmických programů k vlastním technologickým projektům." : "Two decades of mission-critical engineering. From GNSS and secure ground systems to independent digital products and new frontiers."}</p>
          <div className="hero-actions">
            <a className="action-primary" href="#experience">{t.hero.cta1}<FiArrowUpRight aria-hidden="true"/></a>
            <a className="action-outline" href="#projects">{t.hero.cta2}</a>
            <a className="action-outline" href="/cv-public.pdf" download><FiDownload aria-hidden="true"/>{t.hero.cv}</a>
          </div>
          <div className="hero-links">
            <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FaLinkedin aria-hidden="true"/></a>
            <a href={profile.links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><FaGithub aria-hidden="true"/></a>
            <a href="#contact">{t.hero.cta3} <FiArrowUpRight aria-hidden="true"/></a>
            <button type="button" className="sound-toggle" aria-pressed={sound} disabled={audioPending} aria-label={cs?(sound?"Zvuk zapnutý":"Zvuk vypnutý"):undefined} onClick={()=>void toggleSound()}>{sound?<FiVolume2 aria-hidden="true"/>:<FiVolumeX aria-hidden="true"/>} {cs?(sound?"Zvuk zapnutý":"Zvuk vypnutý"):(sound?"Sound on":"Sound off")}</button>
            {sound && <label className="volume-control"><span>{cs?"Hlasitost":"Volume"}</span><input aria-label={cs?"Hlasitost":"Volume"} type="range" min="0" max="1" step=".05" value={volume} onChange={e=>changeVolume(Number(e.target.value))}/></label>}
          </div>
          {audioError && <p className="audio-error" role="status">{cs?"Zvuk nelze přehrát. Zkuste to znovu.":"Audio could not start. Tap Sound to retry."}</p>}
        </div>
        <div className="hero-visual">
          <div className="orbital-viewport" ref={sceneRef}>
            <div className="orbital-fallback" aria-hidden="true"><img src="/visuals/earth/orbital-poster.webp" alt="" width="573" height="579"/></div>
            {mountScene && <Suspense fallback={null}>{unavailable?<CompatibleOrbitalScene animated={animated} paths={paths} zoom={zoom}/>:<OrbitalScene key={sceneKey} animated={animated} paths={paths} zoom={zoom} onStatus={setSceneStatus}/>}</Suspense>}
            <div className="orbital-top"><span className="live-dot"/>{cs ? "Orbitální vizualizace" : "Orbital visualization"}</div>
            {mountScene && <div className="scene-hint" role="status">{unavailable?(cs?"Kompatibilní režim · tažením otáčíte":"Compatible mode · swipe to rotate"):ready?(cs?"Tažením otáčíte":"Swipe / drag to rotate"):(cs?"Načítání 3D…":"Loading 3D…")}</div>}
            <div className="orbital-bottom">
              <span>{cs ? "Ilustrační model · bez telemetrie" : "Illustrative model · no live telemetry"}</span>
              <div className="scene-controls">
                {ready && <button type="button" className="mini-control" aria-label={cs?(animated?"Pozastavit orbitální animaci":"Spustit orbitální animaci"):(animated?"Pause orbital animation":"Play orbital animation")} onClick={toggleAnimation}>{animated?<FiPause aria-hidden="true"/>:<FiPlay aria-hidden="true"/>}</button>}
                {ready && <><button type="button" className="mini-control" aria-label={cs?"Zobrazit nebo skrýt oběžné dráhy":"Toggle orbital paths"} aria-pressed={paths} onClick={()=>setPaths(v=>!v)}><FiEye aria-hidden="true"/></button><button type="button" className="mini-control" aria-label={cs?"Přiblížit orbitální scénu":"Zoom orbital scene"} aria-pressed={zoom} onClick={()=>setZoom(v=>!v)}><FiMaximize2 aria-hidden="true"/></button></>}
                <button type="button" className="mini-control" title={unavailable?(cs?"Znovu načíst 3D":"Retry 3D"):(cs?"Přepnout 2D/3D":"Toggle 2D/3D")} aria-pressed={immersive&&!unavailable} onClick={toggleScene}>{immersive&&!unavailable?"3D":"2D"}</button>
              </div>
            </div>
          </div>
        </div>
        <div className="hero-metrics">
          <div><strong>20+</strong><span>{cs?"let inženýrství":"years in engineering"}</span></div>
          <div><strong>GNSS</strong><span>{cs?"Galileo a pozemní segment":"Galileo & ground segment"}</span></div>
          <div><strong>{cs?"Bezpečnost":"Assurance"}</strong><span>{cs?"Architektura · rizika":"Architecture · risk · validation"}</span></div>
        </div>
      </Container>
    </section>
  );
}
