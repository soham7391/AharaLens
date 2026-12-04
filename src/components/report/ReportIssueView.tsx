import { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckSquare,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileWarning,
  Info,
  Mail,
  Package,
  Phone,
  ShieldCheck,
  Square,
} from 'lucide-react';
import {
  COMPLAINT_FILING_STEPS,
  FSSAI_HELPDESK_EMAIL,
  FSSAI_HELPLINE,
  OFFICIAL_COMPLAINT_PORTAL_URL,
  OFFICIAL_COMPLAINT_RESOURCES,
  SUPPORTED_EVIDENCE_FORMATS,
} from '../../data/reportIssueGuidance';
import type { AppStrings } from '../../i18n/translations';
import type { Language } from '../../types/ayurveda';

interface ReportIssueViewProps {
  language: Language;
  strings: AppStrings;
}

export function ReportIssueView({ language, strings }: ReportIssueViewProps) {
  const isHi = language === 'hi';
  const r = strings.reportIssue;

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const toggleItem = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const checklistGroups = [
    {
      id: 'product',
      title: r.groupProductTitle,
      items: r.groupProductItems,
      Icon: Package,
    },
    {
      id: 'evidence',
      title: r.groupEvidenceTitle,
      items: r.groupEvidenceItems,
      Icon: Camera,
    },
    {
      id: 'incident',
      title: r.groupIncidentTitle,
      items: r.groupIncidentItems,
      Icon: FileWarning,
    },
  ];

  const totalChecklistCount = checklistGroups.reduce((acc, g) => acc + g.items.length, 0);
  const completedChecklistCount = Object.values(checkedItems).filter(Boolean).length;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <header className="space-y-2 max-w-3xl">
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1F1219] text-balance">
          {r.title}
        </h1>
        <p className="text-sm md:text-[15px] text-[#4A3542] leading-relaxed">{r.subtitle}</p>
      </header>

      {/* Section 1: When Should You Report? */}
      <section className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/70 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-[#1F1219]">{r.whenTitle}</h2>
          <p className="text-xs md:text-sm text-[#4A3542] leading-relaxed">{r.whenIntro}</p>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {r.whenExamples.map((example, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 p-3 rounded-xl bg-white/90 border border-[#EBC7DB]/80 text-xs md:text-sm text-[#33202B] leading-relaxed transition-all duration-200 hover:scale-[1.01] hover:border-[#A21464]/45"
            >
              <span
                className="w-5 h-5 rounded-full bg-gradient-to-br from-[#6D0B42] to-[#A21464] text-white text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5 font-mono-tabular"
                aria-hidden="true"
              >
                {idx + 1}
              </span>
              <span>{example}</span>
            </li>
          ))}
        </ul>

        <div className="p-4 rounded-xl bg-[#FFF1F2] border border-[#E8B4BF] text-[#881337] flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="text-xs md:text-sm font-medium leading-relaxed">{r.medicalNotice}</p>
        </div>
      </section>

      {/* Section 2: What Should You Keep Ready? */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-[#1F1219]">{r.readyTitle}</h2>
            <p className="text-xs md:text-sm text-[#4A3542] leading-relaxed">{r.readyIntro}</p>
          </div>
          <span className="text-xs font-mono-tabular font-medium text-[#6D0B42] bg-[#FCEBF4] border border-[#EBC7DB] px-3 py-1.5 rounded-xl self-start sm:self-auto shrink-0">
            {completedChecklistCount} / {totalChecklistCount} {r.checklistProgressSuffix}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {checklistGroups.map(({ id, title, items, Icon }) => (
            <div
              key={id}
              className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/65 rounded-2xl border border-[#EBC7DB] p-5 space-y-3.5 transition-all duration-200 hover:shadow-md hover:shadow-[#830E50]/10"
            >
              <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#F2DFEA]">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6D0B42] to-[#A21464] text-white flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold text-[#1F1219]">{title}</h3>
              </div>

              <ul className="space-y-2">
                {items.map((itemText, idx) => {
                  const key = `${id}_${idx}`;
                  const checked = Boolean(checkedItems[key]);
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => toggleItem(key)}
                        className={`w-full text-left flex items-start gap-2.5 p-2 rounded-lg text-xs md:text-[13px] leading-relaxed transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#FCEBF4]/80 text-[#5A0736]'
                            : 'hover:bg-[#FAF3F7] text-[#33202B]'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[#830E50] shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-[#8C6D7E] shrink-0 mt-0.5" />
                        )}
                        <span className={checked ? 'line-through opacity-80' : ''}>{itemText}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-r from-[#FDF2F8] via-white to-[#FCEBF4]/60 rounded-2xl border border-[#EBC7DB] p-4 md:p-5 space-y-2 text-xs md:text-[13px] text-[#33202B] leading-relaxed">
          <div className="flex items-start gap-2.5">
            <ClipboardCheck className="w-4 h-4 text-[#830E50] shrink-0 mt-0.5" />
            <p>{r.readyNotAllMandatoryNote}</p>
          </div>
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#830E50] shrink-0 mt-0.5" />
            <p>
              {r.readyFaqFormatsNote}{' '}
              <span className="font-mono-tabular font-semibold text-[#6D0B42]">
                ({SUPPORTED_EVIDENCE_FORMATS.join(', ')})
              </span>
            </p>
          </div>
          <p className="text-[#634B59] pl-6.5">{r.readyPrivacyNote}</p>
        </div>
      </section>

      {/* Section 3: How to File a Complaint */}
      <section className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/75 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="font-display text-xl font-semibold text-[#1F1219]">{r.howTitle}</h2>
            <p className="text-xs md:text-sm text-[#4A3542] leading-relaxed">{r.howIntro}</p>
          </div>

          <a
            href={OFFICIAL_COMPLAINT_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[46px] px-5 py-2.5 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] hover:from-[#570834] hover:via-[#6D0B42] hover:to-[#8C1056] text-white text-sm font-semibold rounded-xl shadow-sm shadow-[#830E50]/25 inline-flex items-center justify-center gap-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap self-start shrink-0"
          >
            <span>{r.openOfficialPortalCta}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {COMPLAINT_FILING_STEPS.map((step) => (
            <li
              key={step.stepNumber}
              className="p-4 rounded-xl bg-white border border-[#EBC7DB] space-y-2 transition-all duration-200 hover:scale-[1.01] hover:shadow-sm hover:shadow-[#830E50]/10"
            >
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#6D0B42] to-[#A21464] text-white text-xs font-semibold flex items-center justify-center shrink-0 font-mono-tabular">
                  {step.stepNumber}
                </span>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-[#1F1219]">
                    {isHi ? step.titleHi : step.title}
                  </h3>
                  <p className="text-xs text-[#4A3542] leading-relaxed">
                    {isHi ? step.detailHi : step.detail}
                  </p>
                  {step.highlightNote && (
                    <p className="mt-1.5 text-xs font-medium text-[#78350F] bg-[#FFFBEB] border border-[#EBD39C] rounded-lg px-2.5 py-1.5 leading-relaxed">
                      {isHi ? step.highlightNoteHi : step.highlightNote}
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Section 4: Official Government Resources */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-[#1F1219]">{r.resourcesTitle}</h2>
          <p className="text-xs md:text-sm text-[#4A3542] leading-relaxed">{r.resourcesSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {OFFICIAL_COMPLAINT_RESOURCES.map((resource) => (
            <a
              key={resource.id}
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/70 rounded-2xl border border-[#EBC7DB] p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:scale-[1.02] hover:border-[#A21464] hover:shadow-md hover:shadow-[#830E50]/10"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm md:text-base font-semibold text-[#6D0B42] group-hover:text-[#A21464] transition-colors">
                    {isHi ? resource.nameHi : resource.name}
                  </h3>
                  <ExternalLink className="w-4 h-4 text-[#830E50] shrink-0 mt-0.5" />
                </div>
                <p className="text-xs text-[#4A3542] leading-relaxed">
                  {isHi ? resource.descriptionHi : resource.description}
                </p>
              </div>
              <p className="text-[11px] font-mono-tabular text-[#830E50] break-all pt-2 border-t border-[#F2DFEA]">
                {resource.url}
              </p>
            </a>
          ))}
        </div>

        {/* Official Helpline & Helpdesk Contact Box */}
        <div className="bg-gradient-to-br from-[#5A0736] via-[#7E0D4D] to-[#A21464] text-white rounded-2xl border border-[#830E50]/40 p-5 md:p-6 shadow-md shadow-[#6D0B42]/20 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#FCDDEC]">{r.helplineTitle}</p>
            <div className="flex items-center gap-2.5">
              <Phone className="w-5 h-5 text-[#FCDDEC] shrink-0" />
              <a
                href={FSSAI_HELPLINE.telHref}
                className="font-mono-tabular text-xl font-semibold text-white hover:underline"
              >
                {FSSAI_HELPLINE.number}
              </a>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#FCEBF4]">
              <Clock className="w-3.5 h-3.5 text-[#FCDDEC] shrink-0" />
              <span>{isHi ? FSSAI_HELPLINE.hoursHi : FSSAI_HELPLINE.hoursEn}</span>
            </div>
          </div>

          <div className="space-y-1.5 md:border-l md:border-white/20 md:pl-6">
            <p className="text-xs font-semibold text-[#FCDDEC]">{r.helpdeskEmailLabel}</p>
            <div className="flex items-center gap-2.5">
              <Mail className="w-5 h-5 text-[#FCDDEC] shrink-0" />
              <a
                href={`mailto:${FSSAI_HELPDESK_EMAIL}`}
                className="font-mono-tabular text-sm md:text-base font-medium text-white hover:underline break-all"
              >
                {FSSAI_HELPDESK_EMAIL}
              </a>
            </div>
            <p className="text-xs text-[#FCEBF4]/90">{r.helpdeskNote}</p>
          </div>
        </div>
      </section>

      {/* Section 5: What Happens After Filing? & Important Disclaimers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-6 bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/70 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#830E50] shrink-0" />
            <h2 className="font-display text-lg font-semibold text-[#1F1219]">{r.afterTitle}</h2>
          </div>
          <p className="text-xs md:text-sm text-[#4A3542] leading-relaxed">{r.afterIntro}</p>
          <ul className="space-y-2 text-xs md:text-sm text-[#33202B] list-disc pl-5">
            {r.afterSteps.map((stepText, idx) => (
              <li key={idx} className="leading-relaxed">
                {stepText}
              </li>
            ))}
          </ul>
          <p className="text-xs text-[#634B59] bg-[#FAF5F8] border border-[#EADCE5] rounded-xl p-3 leading-relaxed">
            {r.afterNoGuaranteeNote}
          </p>
        </section>

        <section className="lg:col-span-6 bg-gradient-to-r from-[#FDF2F8] via-[#FFF9FC] to-white rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-3 flex flex-col justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <Info className="w-5 h-5 text-[#830E50] shrink-0" />
              <h2 className="font-display text-lg font-semibold text-[#1F1219]">
                {r.disclaimerTitle}
              </h2>
            </div>
            <p className="text-sm text-[#33202B] leading-relaxed">{r.disclaimerBody}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-white border border-[#EBC7DB] text-xs text-[#4A3542] leading-relaxed">
            {r.disclaimerSecondaryNote}
          </div>
        </section>
      </div>
    </div>
  );
}
