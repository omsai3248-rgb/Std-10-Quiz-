import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Download,
  Edit3,
  Eye,
  FileText,
  FolderOpen,
  Loader2,
  Printer,
  Send,
  Trash2,
} from 'lucide-react';
import { PAPER_BLUEPRINTS } from '../data/paperBank/paperBlueprints';
import type { PaperSubjectId, SavedGeneratedPaper } from '../data/paperBank/types';

interface PaperSavedListProps {
  papers: SavedGeneratedPaper[];
  isLoading: boolean;
  busyPaperId: string | null;
  includeAnswers: boolean;
  onToggleIncludeAnswers: (next: boolean) => void;
  onOpenPreview: (paper: SavedGeneratedPaper) => void;
  onEditPaper: (paper: SavedGeneratedPaper) => void;
  onQuickAction: (
    paper: SavedGeneratedPaper,
    action: 'download' | 'whatsapp' | 'print'
  ) => void;
  onDeletePaper: (paper: SavedGeneratedPaper) => void;
  onStartNew: () => void;
}

const SUBJECT_BADGE: Record<PaperSubjectId, string> = {
  maths: 'bg-blue-100 text-blue-900 dark:bg-blue-950/80 dark:text-blue-200',
  science: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-200',
  social_science: 'bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-200',
  gujarati: 'bg-rose-100 text-rose-900 dark:bg-rose-950/80 dark:text-rose-200',
  english: 'bg-cyan-100 text-cyan-900 dark:bg-cyan-950/80 dark:text-cyan-200',
  hindi: 'bg-red-100 text-red-900 dark:bg-red-950/80 dark:text-red-200',
  sanskrit: 'bg-orange-100 text-orange-900 dark:bg-orange-950/80 dark:text-orange-200',
  tst_paper_1: 'bg-violet-100 text-violet-900 dark:bg-violet-950/80 dark:text-violet-200',
  tst_paper_2: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-950/80 dark:text-indigo-200',
};

function formatDateGu(iso: string, fallbackMs: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  if (iso.trim()) return iso.trim();
  if (fallbackMs > 0) {
    const d = new Date(fallbackMs);
    const day = String(d.getDate()).padStart(2, '0');
    const mon = String(d.getMonth() + 1).padStart(2, '0');
    return `${day}/${mon}/${d.getFullYear()}`;
  }
  return '—';
}

export const PaperSavedList: React.FC<PaperSavedListProps> = ({
  papers,
  isLoading,
  busyPaperId,
  includeAnswers,
  onToggleIncludeAnswers,
  onOpenPreview,
  onEditPaper,
  onQuickAction,
  onDeletePaper,
  onStartNew,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<'all' | PaperSubjectId>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredPapers = useMemo(() => {
    if (subjectFilter === 'all') return papers;
    return papers.filter((p) => p.subjectId === subjectFilter);
  }, [papers, subjectFilter]);

  if (isLoading && papers.length === 0) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-10 flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-[#6D28D9]" />
        <p className="text-sm font-bold">બનાવેલા પેપર્સ લોડ થઈ રહ્યા છે…</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Subject Filter Chips + Answer Key PDF Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `બધા (${papers.length})` },
              { id: 'maths', label: 'ગણિત (બેઝિક)' },
              { id: 'science', label: 'વિજ્ઞાન' },
              { id: 'social_science', label: 'સામાજિક વિજ્ઞાન' },
              { id: 'gujarati', label: 'ગુજરાતી' },
              { id: 'english', label: 'English' },
              { id: 'hindi', label: 'હિન્દી' },
              { id: 'sanskrit', label: 'સંસ્કૃત' },
              { id: 'tst_paper_1', label: 'TST Paper 1' },
              { id: 'tst_paper_2', label: 'TST Paper 2' },
            ] as const
          ).map((tab) => {
            const active = subjectFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`saved_papers_filter_${tab.id}`}
                onClick={() => setSubjectFilter(tab.id)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                    : 'bg-white dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] border-[#CBD5E1] dark:border-[#334155]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex rounded-xl bg-white dark:bg-[#1E293B] border border-[#CBD5E1] dark:border-[#334155] p-0.5">
          <button
            type="button"
            onClick={() => onToggleIncludeAnswers(false)}
            className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-extrabold cursor-pointer ${
              !includeAnswers
                ? 'bg-[#1E3A8A] text-white'
                : 'text-[#475569] dark:text-[#CBD5E1]'
            }`}
          >
            Answer વિના
          </button>
          <button
            type="button"
            onClick={() => onToggleIncludeAnswers(true)}
            className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-extrabold cursor-pointer ${
              includeAnswers
                ? 'bg-[#047857] text-white'
                : 'text-[#475569] dark:text-[#CBD5E1]'
            }`}
          >
            Answers સાથે
          </button>
        </div>
      </div>

      {filteredPapers.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#1E293B] border border-dashed border-[#CBD5E1] dark:border-[#334155] p-8 text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-[#EDE9FE] dark:bg-[#2E1065] text-[#6D28D9] dark:text-[#DDD6FE] flex items-center justify-center">
            <FolderOpen className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-extrabold">હજુ સુધી કોઈ પેપર સેવ થયું નથી</p>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              તમે જે પેપર Generate કરશો તે અહીં આપોઆપ સેવ થઈ જશે અને ગમે ત્યારે View, Download કે Print કરી શકશો.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartNew}
            className="min-h-[42px] px-4 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="h-4 w-4" />
            <span>નવું પેપર બનાવો</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredPapers.map((paper) => {
            const bp = PAPER_BLUEPRINTS[paper.subjectId];
            const isBusy = busyPaperId === paper.id;
            const isConfirmingDelete = confirmDeleteId === paper.id;

            return (
              <div
                key={paper.id}
                data-testid={`saved_paper_card_${paper.id}`}
                className="rounded-2xl bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] p-4 shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${SUBJECT_BADGE[paper.subjectId]}`}
                      >
                        {bp.subjectNameGu} ({bp.subjectCode})
                      </span>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${
                          paper.mode === 'board_80'
                            ? 'bg-violet-100 text-violet-900 dark:bg-violet-950/70 dark:text-violet-200'
                            : 'bg-teal-100 text-teal-900 dark:bg-teal-950/70 dark:text-teal-200'
                        }`}
                      >
                        {paper.mode === 'board_80'
                          ? paper.subjectId === 'tst_paper_1' || paper.subjectId === 'tst_paper_2'
                            ? `TST ${paper.totalMarks} ગુણ`
                            : 'બોર્ડ 80 ગુણ'
                          : `કસ્ટમ ${paper.totalMarks} ગુણ`}
                      </span>
                    </div>

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            onDeletePaper(paper);
                          }}
                          className="min-h-[30px] px-2 rounded-lg bg-red-600 text-white text-[11px] font-extrabold cursor-pointer"
                        >
                          ડિલીટ
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[30px] px-2 rounded-lg border border-slate-300 dark:border-slate-600 text-[11px] font-bold cursor-pointer"
                        >
                          રદ
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        data-testid={`delete_saved_paper_${paper.id}`}
                        onClick={() => setConfirmDeleteId(paper.id)}
                        className="min-h-[34px] min-w-[34px] rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center cursor-pointer shrink-0"
                        aria-label="પેપર ડિલીટ કરો"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold leading-snug text-[#0F172A] dark:text-[#F8FAFC]">
                      {paper.metadata.examName.trim() || 'ધોરણ 10 પ્રશ્નપત્ર'}
                    </h3>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] truncate mt-0.5">
                      {paper.metadata.schoolName.trim() || 'શાળાનું નામ ઉમેરેલ નથી'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-[#475569] dark:text-[#94A3B8]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDateGu(paper.metadata.examDate, paper.updatedAtMs || paper.createdAtMs)}
                    </span>
                    <span>કુલ ગુણ : {paper.totalMarks}</span>
                    <span>{paper.questionCount} પ્રશ્નો</span>
                    {paper.metadata.examTime && <span>સમય : {paper.metadata.examTime}</span>}
                  </div>
                </div>

                {/* Primary & Quick PDF Action Buttons */}
                <div className="space-y-2 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      data-testid={`open_saved_paper_preview_${paper.id}`}
                      onClick={() => onOpenPreview(paper)}
                      className="min-h-[40px] rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      {isBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                      <span>પ્રિવ્યુ જુઓ</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      data-testid={`edit_saved_paper_${paper.id}`}
                      onClick={() => onEditPaper(paper)}
                      className="min-h-[40px] rounded-xl bg-[#EFF4FA] dark:bg-[#0F172A] border border-[#CBD5E1] dark:border-[#334155] text-[#1E3A8A] dark:text-[#93C5FD] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>પ્રશ્નો બદલો</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onQuickAction(paper, 'download')}
                      className="min-h-[36px] rounded-lg bg-[#1E3A8A]/10 dark:bg-blue-950/60 text-[#1E3A8A] dark:text-blue-200 text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PDF</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onQuickAction(paper, 'whatsapp')}
                      className="min-h-[36px] rounded-lg bg-[#16A34A]/10 dark:bg-emerald-950/60 text-[#15803D] dark:text-emerald-200 text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onQuickAction(paper, 'print')}
                      className="min-h-[36px] rounded-lg bg-[#6D28D9]/10 dark:bg-violet-950/60 text-[#5B21B6] dark:text-violet-200 text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
