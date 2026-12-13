import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Share2,
  ShoppingBag,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import type { QuickDemoBookInfo } from '../data/quickBooksCatalog';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface QuickBookPdfModalProps {
  book: QuickDemoBookInfo | null;
  isSharing: boolean;
  onClose: () => void;
  onShare: (book: QuickDemoBookInfo) => void;
  onOrderBook: (book: QuickDemoBookInfo) => void;
}

export const QuickBookPdfModal: React.FC<QuickBookPdfModalProps> = ({
  book,
  isSharing,
  onClose,
  onShare,
  onOrderBook,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);

  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoomScale, setZoomScale] = useState(1);
  const [isLoadingDoc, setIsLoadingDoc] = useState(false);
  const [isRenderingPage, setIsRenderingPage] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!book) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setPageNumber((p) => (numPages > 0 ? Math.min(numPages, p + 1) : p));
      } else if (e.key === 'ArrowLeft') {
        setPageNumber((p) => Math.max(1, p - 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [book, numPages, onClose]);

  useEffect(() => {
    if (!book) {
      pdfDocRef.current = null;
      setNumPages(0);
      setPageNumber(1);
      setLoadError(null);
      return;
    }

    let cancelled = false;
    setIsLoadingDoc(true);
    setLoadError(null);
    setNumPages(0);
    setPageNumber(1);
    setZoomScale(1);

    const loadingTask = pdfjsLib.getDocument({
      url: book.pdfUrl,
      disableRange: false,
      disableStream: false,
    });

    loadingTask.promise
      .then((doc) => {
        if (cancelled) {
          void doc.cleanup();
          return;
        }
        pdfDocRef.current = doc;
        setNumPages(doc.numPages);
        setIsLoadingDoc(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : 'PDF લોડ કરવામાં ભૂલ આવી.');
        setIsLoadingDoc(false);
      });

    return () => {
      cancelled = true;
      try {
        renderTaskRef.current?.cancel();
      } catch {
        // Ignore cancel errors
      }
      void loadingTask.destroy();
      if (pdfDocRef.current) {
        void pdfDocRef.current.cleanup();
        pdfDocRef.current = null;
      }
    };
  }, [book]);

  useEffect(() => {
    const doc = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (!book || !doc || !canvas || numPages <= 0) return;

    let cancelled = false;
    setIsRenderingPage(true);

    doc
      .getPage(pageNumber)
      .then((page) => {
        if (cancelled) return;
        const containerWidth = canvas.parentElement?.clientWidth || window.innerWidth - 32;
        const baseViewport = page.getViewport({ scale: 1 });
        const fitScale = Math.max(0.5, Math.min(1.8, (containerWidth - 24) / baseViewport.width));
        const finalScale = fitScale * zoomScale;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const viewport = page.getViewport({ scale: finalScale });
        const outputViewport = page.getViewport({ scale: finalScale * dpr });

        canvas.width = Math.max(1, Math.floor(outputViewport.width));
        canvas.height = Math.max(1, Math.floor(outputViewport.height));
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        try {
          renderTaskRef.current?.cancel();
        } catch {
          // Ignore
        }

        const task = page.render({
          canvas,
          canvasContext: ctx,
          viewport: outputViewport,
        });
        renderTaskRef.current = task;
        return task.promise;
      })
      .then(() => {
        if (!cancelled) setIsRenderingPage(false);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err && typeof err === 'object' && (err as { name?: string }).name === 'RenderingCancelledException') {
          return;
        }
        setIsRenderingPage(false);
      });

    return () => {
      cancelled = true;
      try {
        renderTaskRef.current?.cancel();
      } catch {
        // Ignore
      }
    };
  }, [book, numPages, pageNumber, zoomScale]);

  if (!book) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${book.titleGu} Demo PDF`}
      data-testid="quick_book_pdf_modal"
    >
      {/* Top Bar */}
      <header className="pt-[env(safe-area-inset-top)] bg-[#0F172A] text-white border-b border-slate-800 px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm sm:text-base font-extrabold truncate">{book.titleGu}</h3>
          <p className="text-[11px] text-slate-300 truncate">
            {numPages > 0 ? `ડેમો PDF • પાન ${pageNumber} / ${numPages}` : 'ડેમો PDF લોડ થઈ રહ્યું છે...'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={isSharing}
            data-testid="pdf_modal_share_btn"
            onClick={() => onShare(book)}
            className="min-h-[42px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            {isSharing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">શેર કરો</span>
          </button>

          <button
            type="button"
            data-testid="pdf_modal_order_btn"
            onClick={() => onOrderBook(book)}
            className="min-h-[42px] px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>ઓર્ડર</span>
          </button>

          <button
            type="button"
            data-testid="pdf_modal_close_btn"
            onClick={onClose}
            aria-label="બંધ કરો"
            className="min-h-[42px] min-w-[42px] rounded-xl bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Canvas Viewport */}
      <div className="flex-1 overflow-auto p-3 sm:p-5 flex flex-col items-center justify-start bg-slate-900">
        {isLoadingDoc ? (
          <div className="my-auto flex flex-col items-center gap-3 text-slate-200 py-12">
            <Loader2 className="h-9 w-9 animate-spin text-amber-400" />
            <p className="text-sm font-bold">ડેમો બુક PDF ખૂલી રહી છે...</p>
          </div>
        ) : loadError ? (
          <div className="my-auto max-w-md rounded-2xl bg-slate-800 border border-slate-700 p-5 text-center space-y-3 text-white">
            <p className="text-sm font-bold text-red-300">{loadError}</p>
            <a
              href={book.pdfUrl}
              download={book.fileName}
              className="min-h-[44px] px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold inline-flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              <span>PDF ડાઉનલોડ કરો</span>
            </a>
          </div>
        ) : (
          <div className="relative flex flex-col items-center w-full">
            <div className="relative rounded-xl overflow-hidden shadow-2xl bg-white">
              <canvas ref={canvasRef} className="block" />
              {isRenderingPage && (
                <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                  <Loader2 className="h-7 w-7 animate-spin text-[#1E3A8A]" />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls Bar */}
      <footer className="pb-[env(safe-area-inset-bottom)] bg-[#0F172A] text-white border-t border-slate-800 px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={pageNumber <= 1}
            data-testid="pdf_prev_page_btn"
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            className="min-h-[44px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>પાછળ</span>
          </button>

          <span className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-extrabold tabular-nums">
            {numPages > 0 ? `${pageNumber} / ${numPages}` : '-'}
          </span>

          <button
            type="button"
            disabled={numPages === 0 || pageNumber >= numPages}
            data-testid="pdf_next_page_btn"
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            className="min-h-[44px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
          >
            <span>આગળ</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={zoomScale <= 0.75}
            onClick={() => setZoomScale((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
            aria-label="Zoom Out"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 flex items-center justify-center cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="text-xs font-extrabold tabular-nums min-w-[44px] text-center">
            {Math.round(zoomScale * 100)}%
          </span>
          <button
            type="button"
            disabled={zoomScale >= 2.25}
            onClick={() => setZoomScale((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
            aria-label="Zoom In"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 flex items-center justify-center cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>
      </footer>
    </div>
  );
};
