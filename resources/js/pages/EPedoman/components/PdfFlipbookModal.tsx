import React, { useEffect, useRef, useState } from 'react';
import HTMLFlipBook from 'react-pageflip';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  ZoomIn,
  ZoomOut,
  BookOpen,
  Loader2,
  AlertCircle,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { Button } from '@/components/ui';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

interface PdfFlipbookModalProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  pdfUrl: string;
  downloadUrl: string;
  onClose: () => void;
}

const DEFAULT_ZOOM = 1;

function getBookDimensions() {
  if (typeof window === 'undefined') {
    return { width: 460, height: 650 };
  }
  const availableHeight = Math.max(window.innerHeight - 150, 400);
  const availableWidth = Math.max(window.innerWidth - 64, 280);
  const isNarrow = window.innerWidth < 768;

  let height = Math.min(Math.round(availableHeight * 0.9), 740);
  let width = Math.round(height / 1.414);

  // Ensure 2-page spread (or 1-page on mobile) fits horizontally
  const maxAllowedPageWidth = isNarrow
    ? Math.floor(availableWidth * 0.94)
    : Math.floor((availableWidth * 0.9) / 2);

  if (width > maxAllowedPageWidth) {
    width = Math.max(maxAllowedPageWidth, 260);
    height = Math.round(width * 1.414);
  }

  return { width, height };
}

export function PdfFlipbookModal({
  isOpen,
  title,
  subtitle,
  pdfUrl,
  downloadUrl,
  onClose,
}: PdfFlipbookModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const flipBookRef = useRef<any>(null);
  const [pages, setPages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [isPortrait, setIsPortrait] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [bookSize, setBookSize] = useState(getBookDimensions);

  useEffect(() => {
    if (!isOpen) return;
    const handleResize = () => setBookSize(getBookDimensions());
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        flipBookRef.current?.pageFlip()?.flipPrev();
      } else if (e.key === 'ArrowRight') {
        flipBookRef.current?.pageFlip()?.flipNext();
      }
    };
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      setBookSize(getBookDimensions());
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [isOpen, onClose]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && modalRef.current) {
        await modalRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen errors on unsupported browsers
    }
  };

  useEffect(() => {
    if (!isOpen || !pdfUrl) return;

    let cancelled = false;
    const loadPdf = async () => {
      setLoading(true);
      setErrorMsg(null);
      setPages([]);
      setCurrentPage(0);
      setZoom(DEFAULT_ZOOM);

      try {
        const response = await fetch(pdfUrl, { credentials: 'same-origin' });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
        const pdf = await loadingTask.promise;
        const renderedPages: string[] = [];

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          if (cancelled) return;
          const page = await pdf.getPage(pageNum);
          const viewport = page.getViewport({ scale: 2.0 });

          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          if (!context) continue;

          canvas.height = viewport.height;
          canvas.width = viewport.width;

          await page.render({
            canvasContext: context,
            viewport,
            canvas,
          } as any).promise;

          renderedPages.push(canvas.toDataURL('image/png'));
        }

        if (!cancelled) {
          setPages(renderedPages);
        }
      } catch (err: any) {
        if (!cancelled) {
          const detail = err?.message ? ` (${err.message})` : '';
          setErrorMsg(`Gagal memuat berkas PDF${detail}. Silakan coba unduh dokumen secara langsung.`);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadPdf();

    return () => {
      cancelled = true;
    };
  }, [isOpen, pdfUrl]);

  if (!isOpen) return null;

  const totalPages = pages.length;

  const handlePrev = () => {
    flipBookRef.current?.pageFlip()?.flipPrev();
  };

  const handleNext = () => {
    flipBookRef.current?.pageFlip()?.flipNext();
  };

  return (
    <div ref={modalRef} className="fixed inset-0 z-50 flex flex-col bg-[#00122E]/95 backdrop-blur-sm text-white">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-[#001D4A] border-b border-blue-900/60 shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-cyan-300" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-black text-white truncate">{title}</h2>
            {subtitle && (
              <p className="text-[11px] text-blue-200 truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1 bg-white/10 rounded-xl p-1 border border-white/15">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              aria-label="Perkecil tampilan"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(DEFAULT_ZOOM)}
              title="Reset zoom ke ukuran pas layar"
              className="text-[11px] font-mono font-bold px-2 py-1 rounded-lg hover:bg-white/15 tabular-nums cursor-pointer transition-colors"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))))}
              className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              aria-label="Perbesar tampilan"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
            title={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
            className="hidden sm:inline-flex p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <a
            href={downloadUrl}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0074CC] hover:bg-blue-600 text-white text-xs font-bold transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh PDF</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Flipbook"
            className="p-2 rounded-xl bg-white/10 hover:bg-red-500/80 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Flipbook Stage */}
      <div className="flex-1 overflow-auto flex p-4 sm:p-6">
        {loading ? (
          <div className="m-auto text-center space-y-3">
            <Loader2 className="w-10 h-10 text-cyan-300 animate-spin mx-auto" />
            <p className="text-sm font-bold text-blue-100">Memuat Halaman E-Book Flipbook...</p>
            <p className="text-xs text-blue-300">Merender dokumen PDF menjadi buku interaktif</p>
          </div>
        ) : errorMsg ? (
          <div className="m-auto max-w-md bg-white/10 border border-red-400/40 rounded-2xl p-6 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
            <p className="text-xs text-red-100">{errorMsg}</p>
            <a
              href={downloadUrl}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0074CC] text-white text-xs font-bold"
            >
              <Download className="w-4 h-4" />
              <span>Unduh PDF Langsung</span>
            </a>
          </div>
        ) : totalPages > 0 ? (
          (() => {
            // Center cover page (right half of 2-page spread) & even back cover (left half)
            const isSingleCover = !isPortrait && currentPage === 0;
            const isSingleBackCover =
              !isPortrait && totalPages % 2 === 0 && currentPage === totalPages - 1;

            let centerOffsetX = '0px';
            if (isSingleCover) {
              centerOffsetX = `-${Math.round(bookSize.width / 2)}px`;
            } else if (isSingleBackCover) {
              centerOffsetX = `${Math.round(bookSize.width / 2)}px`;
            }

            const spreadWidth = isPortrait ? bookSize.width : bookSize.width * 2;
            const layoutWidth = isSingleCover || isSingleBackCover ? bookSize.width * zoom : spreadWidth * zoom;
            const layoutHeight = bookSize.height * zoom;

            return (
              <div
                style={{
                  width: `${Math.round(layoutWidth)}px`,
                  height: `${Math.round(layoutHeight)}px`,
                }}
                className="m-auto flex items-center justify-center shrink-0"
              >
                <div
                  style={{
                    transform: `scale(${zoom}) translateX(${centerOffsetX})`,
                    transformOrigin: 'center center',
                  }}
                  className="flex justify-center transition-transform duration-300 ease-out"
                >
                <HTMLFlipBook
                  key={`${bookSize.width}x${bookSize.height}`}
                  ref={flipBookRef}
                  width={bookSize.width}
                  height={bookSize.height}
                  size="fixed"
                  minWidth={300}
                  maxWidth={740}
                  minHeight={424}
                  maxHeight={1046}
                  maxShadowOpacity={0.5}
                  showCover={true}
                  mobileScrollSupport={true}
                  onFlip={(e: any) => setCurrentPage(e.data)}
                  onChangeOrientation={(e: any) => setIsPortrait(e.data === 'portrait')}
                  onInit={(e: any) => {
                    const mode = e?.object?.getOrientation?.();
                    if (mode) setIsPortrait(mode === 'portrait');
                  }}
                  className="shadow-2xl"
              style={{}}
              startPage={0}
              drawShadow={true}
              flippingTime={650}
              usePortrait={true}
              startZIndex={0}
              autoSize={true}
              clickEventForward={true}
              useMouseEvents={true}
              swipeDistance={30}
              showPageCorners={true}
              disableFlipByClick={false}
            >
              {pages.map((src, idx) => (
                <div
                  key={idx}
                  className="bg-white text-zinc-900 shadow-inner border border-zinc-200 overflow-hidden flex flex-col justify-between"
                >
                  <img
                    src={src}
                    alt={`Halaman ${idx + 1}`}
                    className="w-full h-full object-contain bg-white select-none"
                    draggable={false}
                  />
                </div>
              ))}
                </HTMLFlipBook>
                </div>
              </div>
            );
          })()
        ) : null}
      </div>

      {/* Bottom Controls */}
      {totalPages > 0 && (
        <div className="px-4 py-3 bg-[#001D4A] border-t border-blue-900/60 flex items-center justify-center gap-4">
          <Button
            variant="secondary"
            size="sm"
            onClick={handlePrev}
            disabled={currentPage === 0}
            leftIcon={<ChevronLeft className="w-4 h-4" />}
            className="bg-white/15 border-white/20 text-white hover:bg-white/25"
          >
            Sebelumnya
          </Button>
          <span className="text-xs font-mono font-bold text-blue-100 tabular-nums">
            Halaman {currentPage + 1} / {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleNext}
            disabled={currentPage >= totalPages - 1}
            rightIcon={<ChevronRight className="w-4 h-4" />}
            className="bg-white/15 border-white/20 text-white hover:bg-white/25"
          >
            Berikutnya
          </Button>
        </div>
      )}
    </div>
  );
}
