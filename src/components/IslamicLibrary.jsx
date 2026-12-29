import { useEffect, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = pdfWorker;
import { createPortal } from "react-dom";
import QuranReader from "./QuranReader";
import {
  BookMarked,
  Search,
  BookOpen,
  FileText,
  ArrowRight,
  Sparkles,
  Languages,
  LibraryBig,
  ChevronRight,
  Bookmark,
  SearchX,
  Bell,
  Clock3,
  BellRing,
  X,
  Download,
} from "lucide-react";


function PdfJsViewer({ src, title }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pdfRef = useRef(null);
  const renderTaskRef = useRef(null);
  const [pdf, setPdf] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [containerWidth, setContainerWidth] = useState(0);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let loadingTask;

    setLoading(true);
    setError("");
    setPdf(null);
    setPageNumber(1);

    loadingTask = getDocument({
      url: src,
      withCredentials: false,
      disableRange: false,
      disableStream: false,
      rangeChunkSize: 1024 * 1024,
    });

    loadingTask.promise
      .then((document) => {
        if (cancelled) {
          document.destroy();
          return;
        }
        pdfRef.current = document;
        setPdf(document);
        setLoading(false);
      })
      .catch((loadError) => {
        if (cancelled) return;
        console.error("PDF loading error:", loadError);
        setError(
          "The PDF could not be loaded. Check that the backend is running, the PDF route is available, and the Google Drive file is public."
        );
        setLoading(false);
      });

   return () => {
  cancelled = true;

  if (renderTaskRef.current) {
    renderTaskRef.current.cancel();
    renderTaskRef.current = null;
  }

  pdfRef.current = null;

  if (loadingTask) {
    loadingTask.destroy().catch(() => {});
  }
};
  }, [src]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    const updateWidth = () => setContainerWidth(element.clientWidth);
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!pdf || !canvasRef.current || !containerWidth) return undefined;

    let cancelled = false;

    const renderPage = async () => {
      try {
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
          renderTaskRef.current = null;
        }

        setRendering(true);
        const page = await pdf.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const fitScale = Math.max(0.1, (containerWidth - 24) / baseViewport.width);
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({
          scale: fitScale * zoom * pixelRatio,
        });

        const canvas = canvasRef.current;
        const context = canvas.getContext("2d", { alpha: false });

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${viewport.width / pixelRatio}px`;
        canvas.style.height = `${viewport.height / pixelRatio}px`;

        const task = page.render({
          canvasContext: context,
          viewport,
          background: "#ffffff",
        });
        renderTaskRef.current = task;
        await task.promise;

        if (!cancelled) setRendering(false);
      } catch (renderError) {
        if (renderError?.name !== "RenderingCancelledException" && !cancelled) {
          console.error("PDF page render error:", renderError);
          setError("This PDF page could not be displayed.");
          setRendering(false);
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
    };
  }, [pdf, pageNumber, zoom, containerWidth]);

  const changePage = (nextPage) => {
    if (!pdf) return;
    setPageNumber(Math.min(pdf.numPages, Math.max(1, nextPage)));
    if (containerRef.current) containerRef.current.scrollTop = 0;
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#e9e5dc]">
      <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 border-b border-[#d8c49a] bg-white px-2 py-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => changePage(pageNumber - 1)}
            disabled={!pdf || pageNumber <= 1}
            aria-label="Previous page"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#ded0ad] text-[#244d72] disabled:opacity-40"
          >
            <ChevronRight className="rotate-180" size={17} />
          </button>
          <span className="min-w-[76px] text-center text-xs font-semibold tabular-nums text-[#355674]">
            {pdf ? `${pageNumber} / ${pdf.numPages}` : "— / —"}
          </span>
          <button
            type="button"
            onClick={() => changePage(pageNumber + 1)}
            disabled={!pdf || pageNumber >= (pdf?.numPages || 1)}
            aria-label="Next page"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#ded0ad] text-[#244d72] disabled:opacity-40"
          >
            <ChevronRight size={17} />
          </button>
        </div>

        <div className="mx-1 h-6 w-px bg-[#e5d8bb]" />

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((value) => Math.max(0.7, +(value - 0.1).toFixed(1)))}
            disabled={zoom <= 0.7}
            aria-label="Zoom out"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#ded0ad] text-[#244d72] disabled:opacity-40"
          >
            <span className="text-lg leading-none">−</span>
          </button>
          <span className="w-12 text-center text-xs font-semibold tabular-nums text-[#355674]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((value) => Math.min(2.5, +(value + 0.1).toFixed(1)))}
            disabled={zoom >= 2.5}
            aria-label="Zoom in"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#ded0ad] text-[#244d72] disabled:opacity-40"
          >
            <span className="text-lg leading-none">+</span>
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="ml-1 h-9 rounded-lg border border-[#ded0ad] px-3 text-[11px] font-semibold text-[#244d72]"
          >
            Fit width
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative min-h-0 min-w-0 flex-1 overflow-auto overscroll-contain px-2 py-3 sm:px-4 sm:py-5"
        style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-x pan-y pinch-zoom" }}
      >
        {(loading || rendering) && !error && (
          <div className="pointer-events-none absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-full border border-[#d8c49a] bg-white/95 px-3 py-1.5 text-xs font-medium text-[#355674] shadow-sm">
            {loading ? "Loading PDF…" : "Rendering page…"}
          </div>
        )}

        {error ? (
          <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center px-5 text-center">
            <FileText size={34} className="mb-3 text-[#a18145]" />
            <p className="font-semibold text-[#183b5b]">Unable to open this PDF</p>
            <p className="mt-2 text-xs leading-5 text-[#756d5d]">{error}</p>
          </div>
        ) : (
          <div className="mx-auto flex w-full justify-center">
            <canvas
              ref={canvasRef}
              aria-label={`${title}, page ${pageNumber}`}
              className="block h-auto max-w-none bg-white shadow-[0_3px_18px_rgba(30,35,40,0.2)]"
            />
          </div>
        )}
      </div>
    </div>
  );
}


const books = [
  {
    id: "quran",
    title: "The Holy Quran",
    author: "The Noble Quran",
    category: "Quran",
    language: "Arabic / English",
    description:
      "The sacred scripture of Islam, with guidance for all aspects of life.",
    cover: "quran",
    format: "PDF / Online",
    pdfUrl: "",
  },
  {
  id: "tafsir-last-three-juz",
  title: "تفسیر سه جزء آخر قرآن کریم",
  author: "تفسیر قرآن کریم",
  category: "Quran",
  language: "دری / فارسی",
  description:
    "شرح و تفسیر سه جزء پایانی قرآن کریم برای فهم بهتر آیات و پیام‌های قرآن.",
  cover: "quran",
  format: "PDF",
  // Google Drive PDF: تفسیر سه جزء آخر قرآن کریم
  pdfUrl: "https://drive.google.com/file/d/1i_IrmRy3Rnz1cawixqRKEBq3ezgCfZmY/view?usp=drive_link",
},

  {
    id: "riyad-as-salihin",
    title: "Riyad as-Salihin",
    author: "Imam An-Nawawi",
    category: "Hadith",
    language: "Arabic / English",
    description:
      "A collection of authentic hadith covering faith, worship, manners, and daily life.",
    cover: "hadith",
    format: "Online",
    pdfUrl: "",
  },
  {
    id: "fortress-of-the-muslim",
    title: "Fortress of the Muslim",
    author: "Sa'id ibn Ali ibn Wahf Al-Qahtani",
    category: "Duas",
    language: "Arabic / English",
    description:
      "A collection of supplications and remembrance from the Quran and Sunnah.",
    cover: "duas",
    format: "PDF / Online",
    pdfUrl: "",
  },
  {
    id: "the-sealed-nectar",
    title: "The Sealed Nectar",
    author: "Safiur Rahman Mubarakpuri",
    category: "Seerah",
    language: "English",
    description:
      "A biography of Prophet Muhammad ﷺ and an account of his life and mission.",
    cover: "seerah",
    format: "Online",
    pdfUrl: "",
  },
];

const categories = ["All", "Quran", "Hadith", "Duas", "Seerah"];

const coverStyles = {
  quran: "from-[#174b3a] to-[#063b2e]",
  hadith: "from-[#795b2d] to-[#49351c]",
  duas: "from-[#315d68] to-[#173c46]",
  seerah: "from-[#6c4b70] to-[#3d2945]",
};

export default function IslamicLibrary() {
  const [showQuranReader, setShowQuranReader] = useState(false);
  const [openReaderWithControls, setOpenReaderWithControls] = useState(false);
  const [selectedPdfBook, setSelectedPdfBook] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [readingProgress] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("yadgar-quran-progress") || "null");
    } catch {
      return null;
    }
  });
  const [reminder, setReminder] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("yadgar-quran-daily-reminder") ||
          '{"enabled":false,"time":"20:00","lastNotified":""}',
      );
    } catch {
      return { enabled: false, time: "20:00", lastNotified: "" };
    }
  });
  const [reminderMessage, setReminderMessage] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem("yadgar-quran-daily-reminder", JSON.stringify(reminder));
    } catch (error) {
      console.warn("Daily reminder settings could not be saved.", error);
    }
  }, [reminder]);

  useEffect(() => {
    if (!reminder.enabled || typeof window === "undefined" || !("Notification" in window)) {
      return undefined;
    }

    const checkReminder = () => {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

      if (
        currentTime === reminder.time &&
        reminder.lastNotified !== today &&
        Notification.permission === "granted"
      ) {
        new Notification("Your Daily Quran Reminder", {
          body: "Take a few moments to read and reflect on the Holy Quran.",
          icon: "/assets/logo.png",
          tag: "yadgar-daily-quran-reminder",
        });
        setReminder((current) => ({ ...current, lastNotified: today }));
      }
    };

    checkReminder();
    const intervalId = window.setInterval(checkReminder, 15000);
    return () => window.clearInterval(intervalId);
  }, [reminder.enabled, reminder.time, reminder.lastNotified]);

  // Keep the PDF dialog fixed to the actual viewport, independent of page scroll or parent layout.
  useEffect(() => {
    if (!selectedPdfBook) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") setSelectedPdfBook(null);
    };
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [selectedPdfBook]);

  const enableReminder = async () => {
    if (!("Notification" in window)) {
      setReminderMessage("This browser does not support notifications.");
      return;
    }

    let permission = Notification.permission;
    if (permission === "default") {
      permission = await Notification.requestPermission();
    }

    if (permission !== "granted") {
      setReminder((current) => ({ ...current, enabled: false }));
      setReminderMessage(
        permission === "denied"
          ? "Notifications are blocked. Allow them in your browser settings to enable reminders."
          : "Notification permission was not granted.",
      );
      return;
    }

    setReminder((current) => ({ ...current, enabled: true }));
    setReminderMessage("Daily reminder is enabled on this device.");
  };

  const updateReminderTime = (time) => {
    setReminder((current) => ({ ...current, time, lastNotified: "" }));
    setReminderMessage("");
  };

  // Static logo stored in the Vite public/assets folder.
  const logo = "/assets/logo.png";

  const openQuran = (withControls = false) => {
    setOpenReaderWithControls(withControls);
    setShowQuranReader(true);
  };

  const getGoogleDriveFileId = (url = "") => {
    if (!url) return "";
    const patterns = [
      /drive\.google\.com\/file\/d\/([\w-]+)/,
      /drive\.google\.com\/open\?id=([\w-]+)/,
      /[?&]id=([\w-]+)/,
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match?.[1]) return match[1];
    }
    return "";
  };

  const openBook = (book) => {
    if (book.id === "quran") {
      openQuran(false);
      return;
    }

    if (!book.pdfUrl) {
      if (book.category === "Quran") setSelectedPdfBook(book);
      return;
    }

    // Always keep PDF reading inside the Islamic Library modal.
    // Do not navigate visitors to Google Drive on mobile or desktop.
    setSelectedPdfBook(book);
  };

  const selectedDriveFileId = selectedPdfBook
    ? getGoogleDriveFileId(selectedPdfBook.pdfUrl)
    : "";

  // All library PDFs, including the Three-Juz Tafsir, use the shared PDF.js reader.
  const pdfApiBase = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
 const selectedPdfSourceUrl = selectedDriveFileId
  ? `${pdfApiBase}/api/library/pdf/${selectedDriveFileId}`
  : "";

  const selectedPdfDownloadUrl = selectedDriveFileId
    ? selectedPdfSourceUrl
    : "";

  const filteredBooks = books.filter((book) => {
    const matchesCategory =
      activeCategory === "All" || book.category === activeCategory;

    const matchesSearch = `${book.title} ${book.author} ${book.description}`
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const featuredQuran = books.find(
    (book) => book.category.toLowerCase() === "quran",
  );

  const visibleBooks = filteredBooks.filter(
    (book) => book !== featuredQuran || activeCategory !== "All",
  );

  if (showQuranReader) {
    return (
      <QuranReader
        onBack={() => setShowQuranReader(false)}
        initialControlsOpen={openReaderWithControls}
      />
    );
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-6 sm:py-8">
      <div className="overflow-hidden rounded-[28px] border border-[#c8b47e]/60 bg-[#fbf8f0] shadow-[0_18px_55px_rgba(18,43,68,0.12)]">
        {/* LIBRARY HERO */}
        <header
          className="relative isolate overflow-hidden bg-[#102d4b] px-5 py-10 sm:px-9 sm:py-14"
          style={{
            backgroundImage:
              "linear-gradient(105deg, rgba(8, 29, 52, 0.88), rgba(16, 48, 77, 0.70), rgba(8, 29, 52, 0.88)), url('/assets/mosque.png')",
            backgroundSize: "cover",
            backgroundPosition: "center 52%",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.13]"
            aria-hidden="true"
          >
            <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full border border-[#f0d89e] [box-shadow:0_0_0_24px_rgba(240,216,158,0.08),0_0_0_48px_rgba(240,216,158,0.06)]" />
            <div className="absolute -bottom-36 -left-24 h-80 w-80 rounded-full border border-[#f0d89e] [box-shadow:0_0_0_24px_rgba(240,216,158,0.08),0_0_0_48px_rgba(240,216,158,0.06)]" />
            <div className="absolute inset-x-8 top-5 h-px bg-gradient-to-r from-transparent via-[#e8c879]/60 to-transparent" />
          </div>
          <div className="pointer-events-none absolute inset-[9px] rounded-[22px] border border-[#e8c879]/20" />

          {logo && (
            <div className="absolute right-5 top-5 z-20 sm:right-8 sm:top-7">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden    p-1.5  sm:h-35 sm:w-40 sm:rounded-2xl sm:p-2">
                <img
                  src={logo}
                  alt="Yadgar logo"
                  className="h-full w-full object-contain"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              </div>
            </div>
          )}

          <div className="relative z-10 mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#e8c879]/45 bg-white/[0.06] shadow-[0_8px_25px_rgba(0,0,0,0.12)] backdrop-blur-sm">
              <BookOpen
                size={28}
                strokeWidth={1.5}
                className="text-[#f0d89e]"
              />
            </div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.32em] text-[#e8c879] sm:text-xs">
              Yadgar · Islamic Library
            </p>
            <h2 className="font-serif text-[2rem] font-semibold leading-[1.12] text-[#fff8e8] sm:text-5xl">
              A place for knowledge,
              <span className="mt-1 block text-[#e8c879]">
                reflection & growth
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#e2eaf0] sm:text-base">
              Explore the Holy Quran, Hadith, supplications, and the life of the
              Prophet ﷺ. Read with purpose and grow through beneficial
              knowledge.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[10px] font-medium tracking-wide text-[#f5e8c9] sm:gap-3 sm:text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5">
                <BookMarked size={13} /> Sacred knowledge
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5">
                <Sparkles size={13} /> Daily reflection
              </span>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-7 lg:p-9">
          {/* SEARCH */}
          <div className="mx-auto mb-8 max-w-3xl">
            <label className="relative block">
              <span className="sr-only">Search books, authors, or topics</span>
              <Search
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8b7955]"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search books, authors, or topics..."
                className="h-12 w-full rounded-2xl border border-[#d9cba9] bg-white px-4 py-3.5 pl-12 pr-4 text-sm text-[#183b5b] shadow-[0_4px_16px_rgba(25,52,77,0.05)] outline-none transition placeholder:text-[#a79b83] focus:border-[#b89a5c] focus:ring-4 focus:ring-[#c5a45e]/10"
              />
            </label>
          </div>



{/* FEATURED QURAN — LUXURY MUSHAF COVER */}
{featuredQuran && (
  <section className="relative mx-auto mb-10 w-full max-w-[360px]">

    {/* Book shadow */}
    <div className="absolute -bottom-2 left-3 right-3 h-5 rounded-full bg-[#10251b]/30 blur-xl" />

    {/* Main leather cover */}
    <div
      className="group relative isolate aspect-[3/4] w-full overflow-hidden rounded-[7px] border border-[#c5a45e] bg-gradient-to-br from-[#1b513b] via-[#0c3528] to-[#061f18] p-3 shadow-[inset_3px_0_7px_rgba(255,255,255,0.12),inset_-4px_0_10px_rgba(0,0,0,0.35),0_14px_28px_rgba(15,35,25,0.3)]"
    >

      {/* Leather grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              0deg,
              transparent,
              rgba(255,255,255,0.05) 1px,
              transparent 2px,
              transparent 4px
            ),
            repeating-linear-gradient(
              90deg,
              transparent,
              rgba(0,0,0,0.08) 1px,
              transparent 2px,
              transparent 5px
            )
          `
        }}
      />

      {/* Leather lighting */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(65,132,91,0.22),transparent_65%)]" />

      {/* Book spine */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[9px] border-r border-[#c5a45e]/40 bg-gradient-to-r from-[#061c14] via-[#17432e] to-[#0a281d] shadow-[3px_0_7px_rgba(0,0,0,0.3)]" />

      {/* Outer gold frame */}
      <div className="relative h-full border border-[#d7bb75] p-[5px] shadow-[inset_0_0_8px_rgba(220,190,115,0.12)]">

        {/* Second gold frame */}
        <div className="relative h-full border border-[#a98b4d] p-[5px]">

          {/* Inner decorative frame */}
          <div className="relative flex h-full flex-col items-center justify-center overflow-hidden border border-[#d5b76e]/80 px-3 py-5 text-center shadow-[inset_0_0_25px_rgba(0,0,0,0.2)]">

            {/* Corner ornaments */}
            <span className="absolute left-2 top-2 text-xl text-[#d9bd79] drop-shadow-md">۞</span>
            <span className="absolute right-2 top-2 text-xl text-[#d9bd79] drop-shadow-md">۞</span>
            <span className="absolute bottom-2 left-2 text-xl text-[#d9bd79] drop-shadow-md">۞</span>
            <span className="absolute bottom-2 right-2 text-xl text-[#d9bd79] drop-shadow-md">۞</span>

            {/* Top ornamental emblem */}
            <div className="relative mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#d9bd79] shadow-[0_0_12px_rgba(217,189,121,0.12)]">
              <span className="text-[30px] leading-none text-[#e5ca83] drop-shadow-[0_2px_3px_rgba(0,0,0,0.5)]">
                ۞
              </span>
            </div>

            {/* Arabic title */}
            <h3
              dir="rtl"
              lang="ar"
              className="font-serif text-[clamp(27px,8vw,39px)] font-semibold leading-relaxed text-[#f0d58e] drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]"
            >
              القرآن الكريم
            </h3>

            {/* Embossed gold separator */}
            <div className="my-4 flex w-4/5 max-w-[190px] items-center gap-2">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#d6b96f]" />
              <span className="text-[10px] text-[#e4c77e]">✧</span>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d6b96f]" />
            </div>

            {/* English title */}
            <h4 className="font-serif text-xl font-bold tracking-wide text-[#f6e7bd] drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)] sm:text-2xl">
              The Holy Quran
            </h4>

            <p className="mt-3 font-serif text-[11px] tracking-wide text-[#d9c99f]">
              The Noble Book of Allah
            </p>

            {/* Bottom ornament */}
            <div className="mb-4 mt-5 text-xl text-[#d9bd79]">
              ❖
            </div>

            {/* Explore button */}
            <button
              type="button"
              onClick={() => openQuran(false)}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-sm border border-[#e4ca88] bg-gradient-to-b from-[#f0dfa9] via-[#d8bc78] to-[#b9944f] px-5 py-2 text-xs font-bold text-[#173b2c] shadow-[0_3px_8px_rgba(0,0,0,0.3),inset_0_1px_1px_rgba(255,255,255,0.5)] transition duration-300 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0d58e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b3024] active:translate-y-0"
            >
              <BookOpen size={15} />
              Explore Quran
              <ArrowRight size={14} />
            </button>

          </div>
        </div>
      </div>

      {/* Subtle leather highlight */}
      <div className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#f1d99b]/50 to-transparent" />

    </div>
  </section>
)}




         
          {/* LIBRARY HEADING */}
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#a18145]">
                Discover & learn
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-[#183b5b] sm:text-3xl">
                Explore the Library
              </h3>
              <p className="mt-1 text-xs text-[#8b7955]">
                A thoughtful collection for your journey of learning.
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#dfd2b5] bg-white/80 px-3 py-2 text-xs font-semibold text-[#355674]">
              <LibraryBig size={14} className="text-[#a18145]" />
              {filteredBooks.length}{" "}
              {filteredBooks.length === 1 ? "book" : "books"}
            </span>
          </div>

          {/* CATEGORY FILTERS */}
          <nav
            aria-label="Filter library by category"
            className="mb-7 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]"
          >
            {categories.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={isActive}
                  className={`inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl border px-4 py-2 text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c5a45e]/20 ${
                    isActive
                      ? "border-[#173f63] bg-gradient-to-b from-[#285783] to-[#153653] text-[#fff0c5] shadow-[0_4px_12px_rgba(21,54,83,0.2)]"
                      : "border-[#ded0ad] bg-white text-[#45627c] hover:border-[#b99a58] hover:bg-[#f8f2e5]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </nav>

          {/* BOOK GRID */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
            {visibleBooks.map((book) => (
              <article
                key={book.id || book.title}
                onClick={() => {
                  if (book.id === "quran" || book.category === "Quran" || book.pdfUrl) {
                    openBook(book);
                  }
                }}
                onKeyDown={(e) => {
                  if (
                    (book.id === "quran" || book.category === "Quran" || book.pdfUrl) &&
                    (e.key === "Enter" || e.key === " ")
                  ) {
                    e.preventDefault();
                    openBook(book);
                  }
                }}
                role={book.id === "quran" || book.category === "Quran" || book.pdfUrl ? "button" : undefined}
                tabIndex={book.id === "quran" || book.category === "Quran" || book.pdfUrl ? 0 : undefined}
                aria-label={`Open ${book.title}`}
                className={`group overflow-hidden rounded-[20px] border border-[#e4d8bd] bg-white shadow-[0_4px_16px_rgba(39,53,68,0.055)] transition duration-300 hover:-translate-y-1 hover:border-[#c5a45e]/80 hover:shadow-[0_14px_30px_rgba(25,55,82,0.13)] ${
                  book.id === "quran" || book.category === "Quran" || book.pdfUrl ? "cursor-pointer" : ""
                }`}
              >
                {/* BOOK COVER */}
                <div
                  className={`relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br sm:h-52 ${
                    book.cover === "quran"
                      ? "from-[#285783] to-[#102e4b]"
                      : book.cover === "hadith"
                        ? "from-[#8a7044] to-[#49391f]"
                        : book.cover === "duas"
                          ? "from-[#397080] to-[#183d50]"
                          : "from-[#74617d] to-[#342b50]"
                  }`}
                >
                  <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full border border-[#f1d99d]/20 [box-shadow:0_0_0_16px_rgba(241,217,157,0.05),0_0_0_32px_rgba(241,217,157,0.035)]" />
                  <div className="absolute inset-[9px] rounded-[14px] border border-[#e8c879]/35" />
                  <div className="relative flex h-[82%] w-[70%] flex-col items-center justify-center rounded-lg border border-[#e8c879]/55 bg-black/10 px-3 text-center shadow-[inset_0_1px_12px_rgba(0,0,0,0.12)] transition duration-500 group-hover:scale-[1.035]">
                    <span className="mb-2 text-2xl text-[#e8c879]">۞</span>
                    <BookOpen
                      size={25}
                      strokeWidth={1.5}
                      className="mb-2 text-[#f0d89e]"
                    />
                    <p className="line-clamp-3 font-serif text-sm font-bold leading-5 text-[#fff6df] sm:text-base">
                      {book.title}
                    </p>
                    <span className="mt-3 text-[8px] font-bold uppercase tracking-[0.2em] text-[#e8c879]">
                      Yadgar Library
                    </span>
                  </div>
                  <span className="absolute bottom-4 right-4 rounded-full border border-white/20 bg-black/15 px-2.5 py-1 text-[9px] font-medium text-white/90 backdrop-blur-sm">
                    {book.format}
                  </span>
                </div>

                {/* BOOK DETAILS */}
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex rounded-full border border-[#e5d7b7] bg-[#f8f3e8] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-[#987638]">
                      {book.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-[#718397]">
                      <Languages size={12} /> {book.language}
                    </span>
                  </div>
                  <h4 className="mt-3 line-clamp-2 font-serif text-base font-bold leading-6 text-[#183b5b]">
                    {book.title}
                  </h4>
                  <p className="mt-1 line-clamp-1 text-xs font-medium text-[#9a8050]">
                    {book.author}
                  </p>
                  <p className="mt-3 line-clamp-3 min-h-[3.75rem] text-xs leading-5 text-[#6e6b62]">
                    {book.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#eee5d3] pt-3">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#8d7956]">
                      <FileText size={13} /> Reading material
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#244d72] transition group-hover:text-[#a18145]">
                      Explore{" "}
                      <ArrowRight
                        size={14}
                        className="transition group-hover:translate-x-1"
                      />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* EMPTY SEARCH */}
          {visibleBooks.length === 0 && (
            <div className="rounded-2xl border border-[#dfd2b5] bg-white/90 px-5 py-14 text-center shadow-sm">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f5eedf] text-[#a18145]">
                <SearchX size={26} />
              </div>
              <h4 className="font-serif text-lg font-bold text-[#183b5b]">
                No books found
              </h4>
              <p className="mt-2 text-sm text-[#8b7955]">
                Try another title, author, or category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All");
                }}
                className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl border border-[#c5a45e] bg-[#f8f2e5] px-4 py-2 text-xs font-bold text-[#244d72] transition hover:bg-[#efe4ca]"
              >
                Clear filters
              </button>
            </div>
          )}

          {/* GOOGLE DRIVE PDF READER — PORTALED TO VIEWPORT FOR MOBILE */}
          {selectedPdfBook &&
            createPortal(
              <div
                className="fixed inset-0 z-[9999] flex h-[100dvh] w-full items-center justify-center overflow-hidden overscroll-none bg-[#071827]/90 p-0 backdrop-blur-sm sm:p-5"
                role="dialog"
                aria-modal="true"
                aria-labelledby="library-pdf-title"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) setSelectedPdfBook(null);
                }}
              >
<div className="flex h-[100dvh] max-h-[100dvh] w-full max-w-none min-w-0 flex-col overflow-hidden border-0 border-[#d8c49a] bg-[#fbf8f0] shadow-2xl sm:h-[calc(100dvh-40px)] sm:max-h-[calc(100dvh-40px)] sm:w-full sm:max-w-6xl sm:rounded-2xl sm:border">                  <div className="flex min-h-[58px] shrink-0 items-center justify-between gap-2 border-b border-[#e5d8bb] bg-white px-3 pb-2 pt-[max(env(safe-area-inset-top),0.5rem)] sm:px-5 sm:py-3">
                    <div className="min-w-0 flex-1">
                      <h3 id="library-pdf-title" className="truncate font-serif text-sm font-bold text-[#183b5b] sm:text-lg">
                        {selectedPdfBook.title}
                      </h3>
                      <p className="mt-0.5 text-[10px] text-[#8b7955] sm:text-xs">{selectedPdfBook.language}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                      {selectedPdfDownloadUrl && (
                        <a
                          href={selectedPdfDownloadUrl}
                          download={`${selectedPdfBook.id}.pdf`}
                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#d9cba9] bg-[#f8f3e8] px-2.5 text-xs font-semibold text-[#244d72] hover:bg-[#efe4ca] sm:px-3"
                        >
                          <Download size={14} />
                          <span className="hidden sm:inline">Download</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedPdfBook(null)}
                        aria-label="Close PDF reader"
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#ded0ad] bg-white text-[#355674] hover:bg-[#f8f2e5]"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </div>

                 {selectedPdfSourceUrl ? (
  <PdfJsViewer
    key={selectedPdfSourceUrl}
    src={selectedPdfSourceUrl}
    title={selectedPdfBook.title}
  />
) : (
  <div className="flex flex-1 items-center justify-center px-6 text-center">
    <p className="text-sm text-[#756d5d]">
      PDF file is unavailable.
    </p>
  </div>
)}
                </div>
              </div>,
              document.body,
            )}

          {/* FOOTER */}
          <footer className="mt-9 border-t border-[#e5d8bb] pt-6 text-center">
            <div className="mb-2 flex items-center justify-center gap-3 text-[#b69a5c]">
              <span className="h-px w-10 bg-[#d9c79f]" />
              <span className="text-lg">✧</span>
              <span className="h-px w-10 bg-[#d9c79f]" />
            </div>
            <p className="font-serif text-sm text-[#8d7447]">
              May Allah increase us in beneficial knowledge
            </p>
          </footer>
        </div>
      </div>
    </section>
  );
}
