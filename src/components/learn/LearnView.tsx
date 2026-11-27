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
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1C261F]">
          {strings.learn.title}
        </h1>
        <p className="text-sm md:text-[15px] text-[#4A584E] leading-relaxed">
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
          className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
            selectedId === 'all'
              ? 'bg-[#265338] border-[#265338] text-white'
              : 'bg-white border-[#E2DFD5] text-[#4A584E] hover:text-[#1C261F]'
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
              className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
                isSelected
                  ? 'bg-[#265338] border-[#265338] text-white'
                  : 'bg-white border-[#E2DFD5] text-[#4A584E] hover:text-[#1C261F]'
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
            className="bg-white rounded-2xl border border-[#E2DFD5] p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#265338]">{concept.sanskrit}</p>
                <h2 className="font-display text-xl font-semibold text-[#1C261F]">
                  {isHi ? concept.termHi : concept.term}
                </h2>
                <p className="text-xs font-medium text-[#526056]">
                  {isHi ? concept.subtitleHi : concept.subtitle}
                </p>
              </div>

              <p className="text-sm text-[#2A362E] leading-relaxed">
                {isHi ? concept.summaryHi : concept.summary}
              </p>

              <div className="divide-y divide-[#ECEAE2] border-t border-b border-[#ECEAE2]">
                {concept.keyElements.map((el, idx) => (
                  <div key={idx} className="py-3 space-y-1">
                    <h3 className="text-xs font-semibold text-[#1C261F]">
                      {isHi ? el.labelHi : el.label}
                    </h3>
                    <p className="text-xs text-[#4A584E] leading-relaxed">
                      {isHi ? el.descriptionHi : el.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-[#526056]">
              <BookOpen className="w-4 h-4 text-[#265338] shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold text-[#1C261F]">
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
