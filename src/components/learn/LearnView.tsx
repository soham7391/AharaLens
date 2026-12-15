import { useEffect, useRef, useState } from 'react';
import { IndianVoiceButton, stopIndianVoice } from '../common/IndianVoiceButton';
import { useLessonVoice } from '../../utils/useLessonVoice';
import { marathiLessons, learnNarration } from '../../data/learnNarration';
import { BookOpen, FileText, Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { LEARN_AUDIO_MANIFEST } from '../../data/learnAudioManifest';
import type { AppStrings } from '../../i18n/translations';
import type { AyurvedicConcept, Language } from '../../types/ayurveda';
import {
  getConceptAudioAsset,
  createBrowserAudioFactory,
  LearnAudioController,
  type LearnAudioPlaybackState,
} from '../../utils/learnAudio';

interface LearnViewProps {
  concepts: AyurvedicConcept[];
  language: Language;
  strings: AppStrings;
}

export function LearnView({ concepts, language, strings }: LearnViewProps) {
  const isHi = language === 'hi';
  const { selectedVoice, rate } = useLessonVoice(language);
  const [selectedId, setSelectedId] = useState<string>('all');
  const [expandedScripts, setExpandedScripts] = useState<Record<string, boolean>>({});

  const controllerRef = useRef<LearnAudioController | null>(null);
  if (!controllerRef.current) {
    const audio=createBrowserAudioFactory();
    controllerRef.current = new LearnAudioController(LEARN_AUDIO_MANIFEST,
      path=>audio(import.meta.env.AHARA_PHONE ? path.replace('./audio/', '/assets/audio/') : path));
  }

  const [audioState, setAudioState] = useState<LearnAudioPlaybackState>(() =>
    controllerRef.current!.getState()
  );

  useEffect(() => {
    const controller = controllerRef.current!;
    const unsubscribe = controller.subscribe(setAudioState);
    const stop = () => controller.stop();
    window.addEventListener('ahara-open', stop);
    return () => {
      window.removeEventListener('ahara-open', stop);
      unsubscribe();
      controller.stop();
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.setLanguage(language);
  }, [language]);

  const visibleConcepts =
    selectedId === 'all' ? concepts : concepts.filter((c) => c.id === selectedId);

  const toggleScript = (conceptId: string) => {
    setExpandedScripts((prev) => ({
      ...prev,
      [conceptId]: !prev[conceptId],
    }));
  };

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
          {language === 'mr' ? 'सर्व संकल्पना' : isHi ? 'सभी अवधारणाएँ' : 'All Concepts'}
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
              {language === 'mr' ? marathiLessons[concept.id]?.[0] ?? concept.term : isHi ? concept.termHi : concept.term}
            </button>
          );
        })}
      </div>

      {/* Source-Backed Educational Concept Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleConcepts.map((concept) => {
          const asset = getConceptAudioAsset(concept.id, language, LEARN_AUDIO_MANIFEST);
          const isActiveCard =
            audioState.activeConceptId === concept.id && audioState.activeLanguage === language;
          const cardStatus = isActiveCard ? audioState.status : 'stopped';
          const isPlaying = cardStatus === 'playing';
          const isPaused = cardStatus === 'paused';
          const hasFeedback = audioState.missingOrPendingConceptId === concept.id;
          const isScriptOpen = Boolean(expandedScripts[concept.id] || hasFeedback);
          const conceptTitle = language === 'mr' ? marathiLessons[concept.id]?.[0] ?? concept.term : isHi ? concept.termHi : concept.term;

          const statusText = isPlaying
            ? strings.learn.playingStatus
            : isPaused
            ? strings.learn.pausedStatus
            : strings.learn.stoppedStatus;

          return (
            <article
              key={concept.id}
              className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/75 rounded-2xl border border-[#EBC7DB] p-6 flex flex-col justify-between gap-5 transition-all duration-200 hover:scale-[1.015] hover:shadow-md hover:shadow-[#830E50]/10"
            >
              <div className="space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#830E50]">{concept.sanskrit}</p>
                  <h2 className="font-display text-xl font-semibold text-[#1F1219]">
                    {conceptTitle}
                  </h2>
                  <p className="text-xs font-medium text-[#634B59]">
                    {language === 'mr' ? marathiLessons[concept.id]?.[1] : isHi ? concept.subtitleHi : concept.subtitle}
                  </p>
                </div>

                {/* Profile voice with optional local recording */}
                {asset && (
                  <div className="rounded-xl border border-[#EBC7DB] bg-gradient-to-r from-[#FDF5F9] to-white p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#6D0B42] inline-flex items-center gap-1.5">
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{selectedVoice?.name ?? (language === 'mr' ? 'मराठी आवाज उपलब्ध नाही. प्रोफाइलमध्ये आवाज पुन्हा शोधा किंवा मजकूर वाचा.' : isHi ? 'ऑफ़लाइन रिकॉर्डिंग' : 'Offline recording')}</span>
                      </span>
                      <span className="text-[11px] font-mono-tabular px-2 py-0.5 rounded-md bg-white border border-[#EBC7DB] text-[#634B59]">
                        {statusText}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => { stopIndianVoice(); controllerRef.current?.play(concept.id, language, selectedVoice, rate); }}
                        disabled={isPlaying || (!selectedVoice && !asset.available)}
                        aria-label={`${strings.learn.playBtn} ${conceptTitle}`}
                        className="min-h-[36px] px-3 py-1.5 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] disabled:opacity-50 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{strings.learn.playBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => controllerRef.current?.pause(concept.id)}
                        disabled={!isPlaying}
                        aria-label={`${strings.learn.pauseBtn} ${conceptTitle}`}
                        className="min-h-[36px] px-3 py-1.5 bg-white hover:bg-[#FCEBF4] disabled:opacity-50 border border-[#EBC7DB] text-[#6D0B42] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Pause className="w-3.5 h-3.5" />
                        <span>{strings.learn.pauseBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => { stopIndianVoice(); controllerRef.current?.replay(concept.id, language, selectedVoice, rate); }}
                        disabled={!selectedVoice && !asset.available}
                        aria-label={`${strings.learn.replayBtn} ${conceptTitle}`}
                        className="min-h-[36px] px-3 py-1.5 bg-white hover:bg-[#FCEBF4] border border-[#EBC7DB] text-[#6D0B42] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{strings.learn.replayBtn}</span>
                      </button>


                      <button
                        type="button"
                        onClick={() => toggleScript(concept.id)}
                        aria-expanded={isScriptOpen}
                        className="min-h-[36px] px-2.5 py-1.5 text-xs font-medium text-[#830E50] hover:underline inline-flex items-center gap-1 ml-auto cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>
                          {isScriptOpen ? strings.learn.hideScriptBtn : strings.learn.showScriptBtn}
                        </span>
                      </button>
                    </div>

                    {selectedVoice && <div className="flex flex-wrap items-center gap-3">
                      <IndianVoiceButton conceptId={concept.id} selectedVoice={selectedVoice} rate={rate} language={language} beforePlay={() => controllerRef.current?.stop()} />
                      {asset.available && <button type="button" className="text-xs underline text-[#830E50]"
                        onClick={() => { stopIndianVoice(); controllerRef.current?.play(concept.id, language); }}>
                        {isHi ? 'ऑफ़लाइन रिकॉर्डिंग सुनें' : 'Play offline recording'}
                      </button>}
                    </div>}
                    {hasFeedback && (
                      <p
                        role="status"
                        className="text-[11px] text-[#78350F] bg-[#FFFBEB] border border-[#EBD39C] rounded-lg px-2.5 py-1.5 leading-relaxed"
                      >
                        {audioState.errorType === 'voice_unavailable'
                          ? (language === 'mr' ? 'आवाज उपलब्ध नाही. प्रोफाइलमध्ये दुसरा आवाज निवडा.' : isHi ? 'चुनी गई आवाज़ उपलब्ध नहीं है। ऑफ़लाइन रिकॉर्डिंग सुनें।' : 'Selected voice unavailable. Try the offline recording.')
                          : strings.learn.missingAssetFallback + (asset.relativePath ? ' (' + asset.relativePath + ')' : '')}
                      </p>
                    )}

                    {isScriptOpen && (
                      <p className="text-xs text-[#33202B] bg-white rounded-lg border border-[#F2DFEA] p-2.5 leading-relaxed">
                        {selectedVoice && learnNarration[concept.id] && <>
                          <strong>{language === 'mr' ? 'थोडक्यात' : isHi ? 'संक्षेप में' : 'Short version'}</strong><br />
                          {learnNarration[concept.id][language]}<br /><br />
                          <strong>{language === 'mr' ? 'सविस्तर' : isHi ? 'पूरी रिकॉर्डिंग' : 'Full recording'}</strong><br />
                        </>}
                        {asset.script}
                      </p>
                    )}
                  </div>
                )}

                <p className="text-sm text-[#33202B] leading-relaxed">
                  {language === 'mr' ? asset?.script : isHi ? concept.summaryHi : concept.summary}
                </p>

                <div className="divide-y divide-[#F2DFEA] border-t border-b border-[#F2DFEA]">
                  {language !== 'mr' && concept.keyElements.map((el, idx) => (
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
          );
        })}
      </div>
    </div>
  );
}

