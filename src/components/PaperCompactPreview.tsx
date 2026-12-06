import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, FileText, Loader2, Maximize2, X } from 'lucide-react';
import type { PaperBlueprint, PaperMetadata, SubjectPaperBank } from '../data/paperBank/types';
import {
  renderPaperPreviewPages,
  type PaperBuildInput,
} from '../utils/paperPdfExporter';

interface PaperCompactPreviewProps {
  blueprint: PaperBlueprint;
  bank: SubjectPaperBank;
  buildInput: PaperBuildInput;
  metadata: PaperMetadata;
  includeAnswers?: boolean;
}

export const PaperCompactPreview: React.FC<PaperCompactPreviewProps> = ({
  blueprint,
  bank,
  buildInput,
  metadata,
  includeAnswers = false,
}) => {
  const [pages, setPages] = useState<string[]>([]);
  const [summary, setSummary] = useState<{
    pageCount: number;
    totalMarks: number;
    questionCount: number;
  }>({
    pageCount: 0,
    totalMarks: blueprint.totalMarks,
    questionCount: 0,
  });
  const [isRendering, setIsRendering] = useState(true);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [zoomPageIdx, setZoomPageIdx] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsRendering(true);
    setRenderError(null);

    const timer = window.setTimeout(() => {
      renderPaperPreviewPages(blueprint, bank, buildInput, metadata, includeAnswers)
        .then((res) => {
          if (cancelled) return;
          setPages(res.pageDataUrls);
          setSummary({
            pageCount: res.pageCount,
            totalMarks: res.totalMarks,
            questionCount: res.questionCount,
          });
          setIsRendering(false);
        })
        .catch(() => {
          if (cancelled) return;
          setRenderError('પ્રિવ્યુ તૈયાર કરવામાં મુશ્કેલી આવી.');
          setIsRendering(false);
        });
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [blueprint, bank, buildInput, metadata, includeAnswers]);

  return (
    <section
      data-testid="paper_a4_compact_preview"
      className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] p-3.5 sm:p-4 shadow-sm space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="h-4 w-4 text-[#6D28D9] shrink-0" />
          <h2 className="text-sm font-extrabold truncate">
            A4 પેપર પ્રિવ્યુ (જેવું PDF બનશે તેવું જ)
          </h2>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-extrabold">
          {isRendering ? (
            <span className="inline-flex items-center gap-1 text-[#6D28D9] dark:text-[#C4B5FD]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>અપડેટ થઈ રહ્યું છે…</span>
            </span>
          ) : (
            <span className="rounded-full bg-[#EFF4FA] dark:bg-[#0F172A] text-[#1E3A8A] dark:text-[#93C5FD] px-2.5 py-0.5">
              {summary.pageCount} A4 પેજ • {summary.totalMarks} ગુણ • {summary.questionCount} પ્રશ્નો
            </span>
          )}
        </div>
      </div>

      <p className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
        નીચે દરેક A4 પેજનું નાનું પ્રિવ્યુ બતાવેલ છે. કોઈપણ પેજ મોટું કરીને જોવા માટે તેના પર ટચ કરો.
      </p>

      {renderError && (
        <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-3 text-xs font-bold text-red-700 dark:text-red-300">
          {renderError}
        </div>
      )}

      {pages.length === 0 && isRendering ? (
        <div className="py-12 flex flex-col items-center justify-center gap-2.5 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-[#6D28D9]" />
          <span className="text-xs font-bold">A4 પેપર પેજ તૈયાર થઈ રહ્યા છે…</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {pages.map((src, idx) => (
            <button
              key={idx}
              type="button"
              data-testid={`paper_preview_thumb_${idx + 1}`}
              onClick={() => setZoomPageIdx(idx)}
              className="group relative rounded-xl overflow-hidden bg-white border border-slate-300 dark:border-slate-600 shadow-sm hover:shadow-md hover:border-[#6D28D9] transition-all cursor-pointer text-left"
            >
              <div className="aspect-[210/297] w-full bg-white overflow-hidden">
                <img
                  src={src}
                  alt={`A4 પેપર પેજ ${idx + 1}`}
                  className="w-full h-full object-contain bg-white"
                  loading="lazy"
                />
              </div>
              <div className="px-2 py-1.5 bg-slate-50 dark:bg-[#0F172A] border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px] font-extrabold text-[#1E293B] dark:text-[#E2E8F0]">
                <span>
                  પેજ {idx + 1} / {pages.length}
                </span>
                <Maximize2 className="h-3.5 w-3.5 text-[#6D28D9] group-hover:scale-110 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Full-Screen Zoom Lightbox Modal */}
      {zoomPageIdx !== null && pages[zoomPageIdx] && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex flex-col">
          <div className="pt-[env(safe-area-inset-top)] bg-slate-900/95 border-b border-slate-700 px-3 sm:px-5 h-14 flex items-center justify-between text-white shrink-0">
            <span className="text-xs sm:text-sm font-extrabold">
              A4 પ્રિવ્યુ — પેજ {zoomPageIdx + 1} / {pages.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={zoomPageIdx <= 0}
                onClick={() => setZoomPageIdx((prev) => (prev !== null && prev > 0 ? prev - 1 : prev))}
                className="min-h-[38px] min-w-[38px] rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                aria-label="પાછલું પેજ"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                disabled={zoomPageIdx >= pages.length - 1}
                onClick={() =>
                  setZoomPageIdx((prev) =>
                    prev !== null && prev < pages.length - 1 ? prev + 1 : prev
                  )
                }
                className="min-h-[38px] min-w-[38px] rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                aria-label="આગળનું પેજ"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setZoomPageIdx(null)}
                className="min-h-[38px] min-w-[38px] rounded-xl bg-slate-800 hover:bg-red-600 flex items-center justify-center cursor-pointer"
                aria-label="બંધ કરો"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div
            className="flex-1 overflow-auto p-3 sm:p-6 flex items-start justify-center"
            onClick={() => setZoomPageIdx(null)}
          >
            <img
              src={pages[zoomPageIdx]}
              alt={`A4 પેપર પેજ ${zoomPageIdx + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[760px] h-auto rounded-md shadow-2xl bg-white"
            />
          </div>
        </div>
      )}
    </section>
  );
};
