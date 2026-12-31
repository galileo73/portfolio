import Container from "../layout/Container";
import SectionHeader from "../ui/SectionHeader";
import Reveal from "../ui/Reveal";
import { FiChevronDown } from "react-icons/fi";
import { experienceByLang } from "../../data/experience";
import { useI18n } from "../../i18n/i18n-context";

function formatPeriod(start: string, end: string | null, locale: string) {
  const s = new Date(start);
  const e = end ? new Date(end) : null;
  const fmt = (d: Date) =>
    d.toLocaleString(locale, { month: "short", year: "numeric" });
  return `${fmt(s)} — ${e ? fmt(e) : locale==="cs-CZ" ? "Současnost" : "Present"}`;
}

export default function Experience() {
  const { t, lang } = useI18n();
  const list = experienceByLang[lang];
  const locale = lang === "cs" ? "cs-CZ" : "en-US";

  return (
    <section
      id="experience"
      className="py-20 md:py-24 border-t border-neutral-800"
    >
      <Container>
        <Reveal>
          <SectionHeader
            title={t.experience.title}
            subtitle={t.experience.subtitle}
          />
        </Reveal>

        <div className="career-timeline">
          {list.map((x,index) => {
            const period=x.company.startsWith("Exprivia | EUMETSAT")?"2024":formatPeriod(x.start,x.end,locale);
            return <Reveal key={`${x.company}-${x.role}-${x.start}`}>
              <div className="timeline-entry">
                <div className="timeline-date">{period}</div>
                <details open={index===0 ? true : undefined} className="timeline-card">
                  <summary>
                    <div className="timeline-title">
                      <h3>{x.role}</h3>
                      <p>{x.company}</p>
                      <span>{[x.city,x.country].filter(Boolean).join(", ")}</span>
                    </div>
                    <FiChevronDown className="timeline-chevron" aria-hidden="true"/>
                  </summary>
                  <ul className="timeline-highlights">{x.highlights.map((h,i)=><li key={i}>{h}</li>)}</ul>
                </details>
              </div>
            </Reveal>
          })}
        </div>
      </Container>
    </section>
  );
}
