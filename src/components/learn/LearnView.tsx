import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { AppStrings } from '../../i18n/translations';
import type { AyurvedicConcept, Language } from '../../types/ayurveda';

interface LearnViewProps {
  concepts: AyurvedicConcept[];
  language: Language;
  strings: AppStrings;
}

export function LearnView({ concepts, language, strings }: LearnViewProps) {
  const isHi = language === 'hi';
  const [selectedId, setSelectedId] = useState<string>('all');

  const visibleConcepts =
    selectedId === 'all' ? concepts : concepts.filter((c) => c.id === selectedId);

  return (
    <div className="space-y-8">
      <div className="space-y-2 max-w-3xl">
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1F1219]">
          {strings.learn.title}
        </h1>
        <p className="text-sm md:text-[15px] text-[#4A3542] leading-relaxed">
          {strings.learn.subtitle}
        </p>
      </div>

      {/* Interactive Concept Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Ayurvedic concepts">
        <button
          type="button"
          role="tab"
          aria-selected={selectedId === 'all'}
          onClick={() => setSelectedId('all')}
          className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] whitespace-nowrap cursor-pointer ${
            selectedId === 'all'
              ? 'bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] border-[#6D0B42] text-white shadow-sm shadow-[#830E50]/20'
              : 'bg-gradient-to-br from-white to-[#FDF2F8] border-[#EBC7DB] text-[#4A3542] hover:border-[#A21464]/50 hover:text-[#6D0B42]'
          }`}
        >
          {isHi ? 'सभी अवधारणाएँ' : 'All Concepts'}
        </button>

        {concepts.map((concept) => {
          const isSelected = selectedId === concept.id;
          return (
            <button
              key={concept.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(concept.id)}
              className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] whitespace-nowrap cursor-pointer ${
                isSelected
                  ? 'bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] border-[#6D0B42] text-white shadow-sm shadow-[#830E50]/20'
                  : 'bg-gradient-to-br from-white to-[#FDF2F8] border-[#EBC7DB] text-[#4A3542] hover:border-[#A21464]/50 hover:text-[#6D0B42]'
              }`}
            >
              {isHi ? concept.termHi : concept.term}
            </button>
          );
        })}
      </div>

      {/* Source-Backed Educational Concept Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleConcepts.map((concept) => (
          <article
            key={concept.id}
            className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/75 rounded-2xl border border-[#EBC7DB] p-6 flex flex-col justify-between gap-5 transition-all duration-200 hover:scale-[1.015] hover:shadow-md hover:shadow-[#830E50]/10"
          >
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#830E50]">{concept.sanskrit}</p>
                <h2 className="font-display text-xl font-semibold text-[#1F1219]">
                  {isHi ? concept.termHi : concept.term}
                </h2>
                <p className="text-xs font-medium text-[#634B59]">
                  {isHi ? concept.subtitleHi : concept.subtitle}
                </p>
              </div>

              <p className="text-sm text-[#33202B] leading-relaxed">
                {isHi ? concept.summaryHi : concept.summary}
              </p>

              <div className="divide-y divide-[#F2DFEA] border-t border-b border-[#F2DFEA]">
                {concept.keyElements.map((el, idx) => (
                  <div key={idx} className="py-3 space-y-1">
                    <h3 className="text-xs font-semibold text-[#6D0B42]">
                      {isHi ? el.labelHi : el.label}
                    </h3>
                    <p className="text-xs text-[#4A3542] leading-relaxed">
                      {isHi ? el.descriptionHi : el.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-[#634B59]">
              <BookOpen className="w-4 h-4 text-[#830E50] shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold text-[#1F1219]">
                  {strings.learn.referencePrefix}{' '}
                </strong>
                {isHi ? concept.classicalReferenceHi : concept.classicalReference}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
