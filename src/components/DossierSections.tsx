import { useState } from "react";
import { Check, Copy, Mail, Phone } from "lucide-react";
import {
  EDUCATION_ITEMS,
  EXPERIENCE_ITEMS,
  NOTABLE_EVENTS,
  VOLUNTEERING_ITEMS,
  ZARA_PROFILE,
  type ExperienceCategory,
} from "../data/zaraData";

interface DossierSectionsProps {
  onAskZari: (prompt: string) => void;
}

const EXPERIENCE_FILTERS: { id: ExperienceCategory; label: string }[] = [
  { id: "all", label: "All Roles" },
  { id: "hospitality", label: "Hospitality & VIP" },
  { id: "protocol", label: "Protocol & Diplomacy" },
  { id: "weddings", label: "Weddings & Events" },
  { id: "marketing", label: "Marketing & PR" },
];

export function DossierSections({ onAskZari }: DossierSectionsProps) {
  const [filter, setFilter] = useState<ExperienceCategory>("all");
  const [copiedEmail, setCopiedEmail] = useState(false);

  const visibleExperience =
    filter === "all"
      ? EXPERIENCE_ITEMS
      : EXPERIENCE_ITEMS.filter((item) => item.category === filter);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(ZARA_PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  };

  return (
    <div className="space-y-24 py-20">
      {/* Experience Section */}
      <section id="experience" className="scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#1C1A17]/12">
          <div>
            <p className="text-xs text-[#5C564E] mb-2">
              Career & Protocol Record
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1A17] tracking-tight">
              Selected Experience
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-[#EFEAE0] rounded-lg self-start md:self-auto"
            role="tablist"
            aria-label="Filter experience by discipline"
          >
            {EXPERIENCE_FILTERS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1A17] ${
                  filter === tab.id
                    ? "bg-[#FCFBF8] text-[#1C1A17] shadow-xs"
                    : "text-[#5C564E] hover:text-[#1C1A17]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#1C1A17]/10">
          {visibleExperience.map((item) => (
            <article
              key={item.id}
              className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8"
            >
              <div className="lg:col-span-4 space-y-1">
                <p className="text-xs text-[#5C564E] tabular-nums">
                  {item.period}
                </p>
                <h3 className="font-serif text-2xl font-medium text-[#1C1A17] leading-snug">
                  {item.role}
                </h3>
                <p className="text-sm text-[#5C564E]">
                  <span className="italic font-serif text-base text-[#1C1A17]/85">
                    {item.organization}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{item.location}</span>
                </p>
              </div>

              <div className="lg:col-span-8 flex flex-col justify-between gap-4">
                <ul className="space-y-2 text-[15px] text-[#1C1A17]/90 leading-relaxed">
                  {item.highlights.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span
                        className="mt-2.5 w-1 h-1 rounded-full bg-[#785D40] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      onAskZari(
                        `Tell me more about Zara's work as ${item.role} at ${item.organization}.`
                      )
                    }
                    className="text-xs font-medium text-[#785D40] hover:text-[#1C1A17] underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    Ask Zari about this role
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Notable Ceremonies & Volunteering */}
        <div className="mt-14 pt-10 border-t border-[#1C1A17]/12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <h3 className="font-serif text-2xl font-medium text-[#1C1A17] mb-5">
              Notable Ceremonies &amp; Galas
            </h3>
            <div className="divide-y divide-[#1C1A17]/8">
              {NOTABLE_EVENTS.map((ev) => (
                <div
                  key={`${ev.year}-${ev.event}`}
                  className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-sm"
                >
                  <div>
                    <span className="font-medium text-[#1C1A17]">
                      {ev.role}
                    </span>
                    <span className="mx-2 text-[#5C564E]" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-serif italic text-base text-[#5C564E]">
                      {ev.event}
                    </span>
                  </div>
                  <span className="text-xs text-[#5C564E] tabular-nums shrink-0">
                    {ev.year}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <h3 className="font-serif text-2xl font-medium text-[#1C1A17] mb-5">
              Volunteering
            </h3>
            <div className="divide-y divide-[#1C1A17]/8">
              {VOLUNTEERING_ITEMS.map((vol) => (
                <div key={vol.organization} className="py-3 space-y-1 text-sm">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-medium text-[#1C1A17]">
                      {vol.role}
                    </span>
                    <span className="text-xs text-[#5C564E] tabular-nums shrink-0">
                      {vol.period}
                    </span>
                  </div>
                  <p className="text-sm text-[#5C564E]">
                    <span className="font-serif italic text-base">
                      {vol.organization}
                    </span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>{vol.location}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Education & Competencies Section */}
      <section
        id="education"
        className="scroll-mt-24 pt-16 border-t border-[#1C1A17]/12 grid grid-cols-1 lg:grid-cols-12 gap-14"
      >
        <div className="lg:col-span-7">
          <p className="text-xs text-[#5C564E] mb-2">
            Academic &amp; International Background
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1A17] tracking-tight mb-8">
            Education &amp; Research
          </h2>

          <div className="divide-y divide-[#1C1A17]/10">
            {EDUCATION_ITEMS.map((edu) => (
              <div key={`${edu.degree}-${edu.period}`} className="py-5 space-y-1.5">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <h3 className="font-serif text-xl font-medium text-[#1C1A17]">
                    {edu.degree}
                  </h3>
                  <span className="text-xs text-[#5C564E] tabular-nums shrink-0">
                    {edu.period}
                  </span>
                </div>
                <p className="text-sm text-[#5C564E]">
                  <span className="italic font-serif text-base text-[#1C1A17]/85">
                    {edu.institution}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{edu.location}</span>
                </p>
                {edu.details && (
                  <ul className="pt-2 space-y-1.5 text-sm text-[#1C1A17]/85 leading-relaxed">
                    {edu.details.map((detail, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 w-1 h-1 rounded-full bg-[#785D40] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Competencies & Direct Contact */}
        <div className="lg:col-span-5 space-y-12">
          <div>
            <p className="text-xs text-[#5C564E] mb-2">Core Disciplines</p>
            <h2 className="font-serif text-3xl font-medium text-[#1C1A17] tracking-tight mb-6">
              Skills &amp; Languages
            </h2>

            <div className="space-y-6">
              <div className="divide-y divide-[#1C1A17]/8 border-y border-[#1C1A17]/10">
                {ZARA_PROFILE.languages.map((lang) => (
                  <div
                    key={lang.language}
                    className="py-3 flex items-center justify-between text-sm"
                  >
                    <span className="font-medium text-[#1C1A17]">
                      {lang.language}
                    </span>
                    <span className="text-[#5C564E]">{lang.level}</span>
                  </div>
                ))}
              </div>

              <ul className="space-y-2 text-sm text-[#1C1A17]/90 leading-relaxed">
                {ZARA_PROFILE.skills.map((skill) => (
                  <li key={skill} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 w-1 h-1 rounded-full bg-[#1C1A17]/40 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            id="contact"
            className="scroll-mt-24 bg-[#FCFBF8] border border-[#1C1A17]/12 rounded-2xl p-7 space-y-5"
          >
            <div>
              <p className="text-xs text-[#5C564E] mb-1">Direct Inquiries</p>
              <h3 className="font-serif text-2xl font-medium text-[#1C1A17]">
                Contact Zara Olivares
              </h3>
            </div>

            <div className="space-y-3 text-sm text-[#1C1A17]">
              <div className="flex items-center justify-between gap-3 py-2 border-b border-[#1C1A17]/8">
                <a
                  href={`mailto:${ZARA_PROFILE.email}`}
                  className="inline-flex items-center gap-2 hover:text-[#785D40] transition-colors truncate"
                >
                  <Mail className="w-4 h-4 text-[#5C564E] shrink-0" />
                  <span className="truncate">{ZARA_PROFILE.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 text-xs text-[#5C564E] hover:text-[#1C1A17] shrink-0 cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#785D40]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2 py-2 border-b border-[#1C1A17]/8">
                <Phone className="w-4 h-4 text-[#5C564E] shrink-0" />
                <a
                  href="tel:+34626933895"
                  className="tabular-nums hover:text-[#785D40] transition-colors"
                >
                  {ZARA_PROFILE.phone}
                </a>
              </div>

              <div className="pt-1 text-xs text-[#5C564E] space-y-1">
                <p>
                  {ZARA_PROFILE.location}
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  {ZARA_PROFILE.authorization}
                </p>
                <p>LinkedIn: {ZARA_PROFILE.linkedin}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
