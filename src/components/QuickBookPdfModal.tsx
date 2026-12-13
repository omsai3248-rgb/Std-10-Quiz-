import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Maximize2,
  Minimize2,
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
  const modalRootRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoomScale, setZoomScale] = useState(1);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState(false);
  const [viewportTick, setViewportTick] = useState(0);
  const [isLoadingDoc, setIsLoadingDoc] = useState(false);
  const [isRenderingPage, setIsRenderingPage] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const exitBrowserFullscreenIfActive = useCallback(() => {
    try {
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        void document.exitFullscreen?.();
      }
    } catch {
      // Ignore fullscreen exit errors
    }
  }, []);

  const handleClose = useCallback(() => {
    exitBrowserFullscreenIfActive();
    onClose();
  }, [exitBrowserFullscreenIfActive, onClose]);

  const toggleBrowserFullscreen = async () => {
    try {
      if (typeof document === 'undefined') return;
      if (document.fullscreenElement) {
        await document.exitFullscreen?.();
      } else {
        await modalRootRef.current?.requestFullscreen?.();
      }
    } catch {
      // Fullscreen API optional (Android WebView already renders edge-to-edge full screen)
    }
  };

  useEffect(() => {
    if (!book) return;
    const onFsChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
      setViewportTick((n) => n + 1);
    };
    const onResize = () => setViewportTick((n) => n + 1);
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('resize', onResize);
    };
  }, [book]);

  useEffect(() => {
    if (!book) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowRight') {
        setPageNumber((p) => (numPages > 0 ? Math.min(numPages, p + 1) : p));
      } else if (e.key === 'ArrowLeft') {
        setPageNumber((p) => Math.max(1, p - 1));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [book, numPages, handleClose]);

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
    setControlsVisible(true);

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
    const container = viewportRef.current;
    if (!book || !doc || !canvas || numPages <= 0) return;

    let cancelled = false;
    setIsRenderingPage(true);

    doc
      .getPage(pageNumber)
      .then((page) => {
        if (cancelled) return;
        const containerWidth = container?.clientWidth || window.innerWidth;
        const containerHeight = container?.clientHeight || window.innerHeight;
        const baseViewport = page.getViewport({ scale: 1 });
        const widthFit = containerWidth / baseViewport.width;
        const heightFit = containerHeight / baseViewport.height;
        const isLandscape = containerWidth > containerHeight;
        const fitScale = Math.max(
          0.4,
          isLandscape ? Math.min(widthFit, heightFit) : widthFit
        );
        const finalScale = fitScale * zoomScale;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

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
        if (
          err &&
          typeof err === 'object' &&
          (err as { name?: string }).name === 'RenderingCancelledException'
        ) {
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
  }, [book, numPages, pageNumber, zoomScale, viewportTick]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    } else {
      touchStartRef.current = null;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || e.changedTouches.length !== 1 || zoomScale > 1.05 || numPages <= 1) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) {
        setPageNumber((p) => Math.min(numPages, p + 1));
      } else {
        setPageNumber((p) => Math.max(1, p - 1));
      }
    }
  };

  if (!book) return null;

  return (
    <div
      ref={modalRootRef}
      className="fixed inset-0 z-50 w-screen h-[100dvh] flex flex-col bg-black overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`${book.titleGu} Full Screen Demo Preview`}
      data-testid="quick_book_pdf_modal"
    >
      {/* Floating Full-Screen Top Overlay Bar */}
      <header
        className={`fixed top-0 inset-x-0 z-20 pt-[env(safe-area-inset-top)] bg-slate-950/85 backdrop-blur-md text-white border-b border-white/10 px-3 sm:px-5 py-2 flex items-center justify-between gap-2 transition-transform duration-200 ${
          controlsVisible ? 'translate-y-0' : '-translate-y-full pointer-events-none'
        }`}
      >
        <div className="min-w-0 flex-1">
          <h3 className="text-xs sm:text-sm font-extrabold truncate">{book.titleGu}</h3>
          <p className="text-[11px] text-slate-300 truncate">
            {numPages > 0 ? `ફુલ સ્ક્રીન ડેમો • પાન ${pageNumber} / ${numPages}` : 'ડેમો PDF લોડ થઈ રહ્યું છે...'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {typeof document !== 'undefined' && typeof modalRootRef.current?.requestFullscreen === 'function' && (
            <button
              type="button"
              onClick={() => void toggleBrowserFullscreen()}
              aria-label={isBrowserFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="min-h-[42px] min-w-[42px] rounded-xl bg-slate-800 hover:bg-slate-700 text-white hidden sm:flex items-center justify-center cursor-pointer"
            >
              {isBrowserFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
          )}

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
            onClick={() => {
              exitBrowserFullscreenIfActive();
              onOrderBook(book);
            }}
            className="min-h-[42px] px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>ઓર્ડર (₹{book.priceInr})</span>
          </button>

          <button
            type="button"
            data-testid="pdf_modal_close_btn"
            onClick={handleClose}
            aria-label="બંધ કરો"
            className="min-h-[42px] min-w-[42px] rounded-xl bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Edge-to-Edge Full-Screen Canvas Viewport (Tap page to toggle toolbars) */}
      <div
        ref={viewportRef}
        onClick={() => setControlsVisible((prev) => !prev)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="flex-1 w-full h-full overflow-auto flex items-center justify-center bg-black"
      >
        {isLoadingDoc ? (
          <div className="flex flex-col items-center gap-3 text-slate-200 p-6">
            <Loader2 className="h-10 w-10 animate-spin text-amber-400" />
            <p className="text-sm font-bold">ડેમો બુક ફુલ સ્ક્રીનમાં ખૂલી રહી છે...</p>
          </div>
        ) : loadError ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-5 text-center space-y-3 text-white mx-4"
          >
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
          <div className="relative m-auto flex items-center justify-center">
            <div className="relative bg-white shadow-2xl">
              <canvas ref={canvasRef} className="block" />
              {isRenderingPage && (
                <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Subtle Page Indicator when toolbars are hidden */}
      {!controlsVisible && numPages > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 rounded-full bg-black/70 text-white px-3 py-1 text-[11px] font-bold pointer-events-none">
          {pageNumber} / {numPages} • ટચ કરો
        </div>
      )}

      {/* Floating Full-Screen Bottom Controls Bar */}
      <footer
        className={`fixed bottom-0 inset-x-0 z-20 pb-[env(safe-area-inset-bottom)] bg-slate-950/85 backdrop-blur-md text-white border-t border-white/10 px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2 transition-transform duration-200 ${
          controlsVisible ? 'translate-y-0' : 'translate-y-full pointer-events-none'
        }`}
      >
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
