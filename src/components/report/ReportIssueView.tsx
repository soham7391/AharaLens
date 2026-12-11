import { useState } from 'react';
import {
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  ExternalLink,
  Flag,
  Info,
  Megaphone,
  ShieldCheck,
  Square,
} from 'lucide-react';
import {
  AYUSH_SURAKSHA_FAQ_URL,
  AYUSH_SURAKSHA_FORM_URL,
  FSSAI_FAQ_URL,
  FSSAI_PORTAL_URL,
  type ComplaintPathwayId,
} from '../../data/reportIssueGuidance';
import type { AppStrings } from '../../i18n/translations';

interface ReportIssueViewProps {
  strings: AppStrings;
}

export function ReportIssueView({ strings }: ReportIssueViewProps) {
  const r = strings.reportIssue;

  const [expandedChecklists, setExpandedChecklists] = useState<
    Record<ComplaintPathwayId, boolean>
  >({
    fssai: false,
    ayush_suraksha: false,
  });
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const toggleChecklistPanel = (id: ComplaintPathwayId) => {
    setExpandedChecklists((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleChecklistItem = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const pathways: Array<{
    id: ComplaintPathwayId;
    title: string;
    description: string;
    portalLabel: string;
    portalUrl: string;
    faqLabel: string;
    faqUrl: string;
    checklistTitle: string;
    checklistItems: string[];
    Icon: typeof ShieldCheck;
  }> = [
    {
      id: 'fssai',
      title: r.fssaiTitle,
      description: r.fssaiDescription,
      portalLabel: r.fssaiPortalBtn,
      portalUrl: FSSAI_PORTAL_URL,
      faqLabel: r.fssaiFaqBtn,
      faqUrl: FSSAI_FAQ_URL,
      checklistTitle: r.fssaiChecklistTitle,
      checklistItems: r.fssaiChecklistItems,
      Icon: ShieldCheck,
    },
    {
      id: 'ayush_suraksha',
      title: r.ayushTitle,
      description: r.ayushDescription,
      portalLabel: r.ayushPortalBtn,
      portalUrl: AYUSH_SURAKSHA_FORM_URL,
      faqLabel: r.ayushFaqBtn,
      faqUrl: AYUSH_SURAKSHA_FAQ_URL,
      checklistTitle: r.ayushChecklistTitle,
      checklistItems: r.ayushChecklistItems,
      Icon: Megaphone,
    },
  ];

  return (
    <section
      aria-labelledby="report-issue-heading"
      className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/70 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-4 shadow-sm shadow-[#830E50]/5"
    >
      {/* Card Heading & One-Line Explanation */}
      <div className="space-y-1.5 pb-3 border-b border-[#F2DFEA]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6D0B42] to-[#A21464] text-white flex items-center justify-center shrink-0">
            <Flag className="w-4 h-4" />
          </div>
          <h2
            id="report-issue-heading"
            className="font-display text-lg md:text-xl font-semibold text-[#1F1219]"
          >
            {r.title}
          </h2>
        </div>
        <p className="text-xs md:text-[13px] text-[#4A3542] leading-relaxed">{r.subtitle}</p>
      </div>

      {/* Two Differentiated Official Reporting Pathways */}
      <div className="space-y-3.5">
        {pathways.map((pathway) => {
          const isExpanded = expandedChecklists[pathway.id];
          const checkedCount = pathway.checklistItems.filter(
            (_, idx) => checkedItems[`${pathway.id}_${idx}`]
          ).length;
          const PathwayIcon = pathway.Icon;

          return (
            <div
              key={pathway.id}
              className="rounded-xl bg-white/95 border border-[#EBC7DB] p-4 space-y-3 transition-colors hover:border-[#A21464]/45"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <PathwayIcon className="w-4 h-4 text-[#830E50] shrink-0" />
                  <h3 className="text-sm font-semibold text-[#1F1219]">{pathway.title}</h3>
                </div>
                <p className="text-xs text-[#4A3542] leading-relaxed">{pathway.description}</p>
              </div>

              {/* Portal & FAQ Actions */}
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={pathway.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3.5 py-2 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] hover:from-[#570834] hover:via-[#6D0B42] hover:to-[#8C1056] text-white text-xs font-semibold rounded-xl shadow-xs shadow-[#830E50]/20 inline-flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>{pathway.portalLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>

                <a
                  href={pathway.faqUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3 py-2 bg-[#FAF5F8] hover:bg-[#FCEBF4] border border-[#EBC7DB] text-[#6D0B42] text-xs font-medium rounded-xl inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>{pathway.faqLabel}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>

              {/* Expandable Evidence Preparation Checklist */}
              <div className="pt-1 border-t border-[#F4E6EE]">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleChecklistPanel(pathway.id)}
                  className="w-full min-h-[36px] py-1 flex items-center justify-between gap-2 text-left text-xs font-semibold text-[#6D0B42] hover:text-[#A21464] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <ClipboardList className="w-3.5 h-3.5 shrink-0" />
                    <span>{pathway.checklistTitle}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] font-mono-tabular font-medium text-[#634B59] bg-[#FCEBF4] border border-[#EBC7DB] px-2 py-0.5 rounded-lg">
                      {checkedCount}/{pathway.checklistItems.length} {r.checklistProgressLabel}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {isExpanded && (
                  <div className="mt-2 space-y-2">
                    <ul className="space-y-1">
                      {pathway.checklistItems.map((itemText, idx) => {
                        const key = `${pathway.id}_${idx}`;
                        const checked = Boolean(checkedItems[key]);
                        return (
                          <li key={key}>
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={checked}
                              onClick={() => toggleChecklistItem(key)}
                              className={`w-full text-left flex items-start gap-2 px-2 py-1.5 rounded-lg text-xs leading-relaxed transition-colors cursor-pointer ${
                                checked
                                  ? 'bg-[#FCEBF4]/80 text-[#5A0736]'
                                  : 'hover:bg-[#FAF3F7] text-[#33202B]'
                              }`}
                            >
                              {checked ? (
                                <CheckSquare className="w-3.5 h-3.5 text-[#830E50] shrink-0 mt-0.5" />
                              ) : (
                                <Square className="w-3.5 h-3.5 text-[#8C6D7E] shrink-0 mt-0.5" />
                              )}
                              <span className={checked ? 'line-through opacity-80' : ''}>
                                {itemText}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                    <p className="text-[11px] text-[#634B59] bg-[#FAF5F8] border border-[#EADCE5] rounded-lg px-2.5 py-2 leading-relaxed">
                      {r.preserveEvidenceNote}
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Transparency & Authority Disclaimer */}
      <div className="rounded-xl bg-[#FDF2F8] border border-[#EBC7DB] p-3.5 space-y-1">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#6D0B42]">
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span>{r.disclaimerTitle}</span>
        </div>
        <p className="text-[11px] md:text-xs text-[#4A3542] leading-relaxed">{r.disclaimerBody}</p>
      </div>
    </section>
  );
}
