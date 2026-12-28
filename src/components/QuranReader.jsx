import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import "./quranStopStyles.css";
import surahFrame from "/assets/bismillah.png";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Languages,
  Search,
  Minus,
  Plus,
  LoaderCircle,
  Bookmark,
  BookmarkCheck,
  PanelTop,
  Play,
  Pause,
  Square,
  Headphones,
  Settings,
} from "lucide-react";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");
const QURANENC = "https://quranenc.com/api/v1";
const TOTAL_PAGES = 610;
const TRANSLATION_OPTIONS = [
  { id: "fa", label: "Dari", key: "dari_badkhashani" },
  { id: "ur", label: "اردو", key: "urdu_junagarhi" },
  { id: "en", label: "English", key: "english_saheeh" },
  { id: "ps", label: "پښتو", key: "pashto_rwwad" },
];

export default function QuranReader({ onBack }) {
  const [page, setPage] = useState(() => {
    try {
      const v = JSON.parse(
        localStorage.getItem("yadgar-quran-progress") || "null",
      );
      return v?.page >= 1 && v.page <= TOTAL_PAGES ? Number(v.page) : 1;
    } catch {
      return 1;
    }
  });
  const [sura, setSura] = useState(() => {
    try {
      const v = JSON.parse(
        localStorage.getItem("yadgar-quran-progress") || "null",
      );
      return v?.sura >= 1 && v.sura <= 114 ? Number(v.sura) : 1;
    } catch {
      return 1;
    }
  });
  const [names, setNames] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [search, setSearch] = useState("");
  const [surahListOpen, setSurahListOpen] = useState(false);
  const [pickerMode, setPickerMode] = useState("surah");
  const [showDari, setShowDari] = useState(false);
  const [translationLanguage, setTranslationLanguage] = useState("");
  const [fontSize, setFontSize] = useState(26);
  const [pageData, setPageData] = useState(null);
  const [pageTurnDirection, setPageTurnDirection] = useState("");
  const [pendingPageTurn, setPendingPageTurn] = useState(null);
  const [dariByVerse, setDariByVerse] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [translationVersion, setTranslationVersion] = useState("");
  const pendingSurahSelection = useRef(null);
  const [displayOnlySurah, setDisplayOnlySurah] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("yadgar-quran-progress") || "null")
          ?.displayOnlySurah || null
      );
    } catch {
      return null;
    }
  });
  const [controlsOpen, setControlsOpen] = useState(false);
  const [verseSearch, setVerseSearch] = useState("");
  const [verseSurah, setVerseSurah] = useState(1);
  const [verseNumber, setVerseNumber] = useState(1);
  const [verseCount, setVerseCount] = useState(7);
  const [verseSearchBusy, setVerseSearchBusy] = useState(false);
  const [verseSearchMessage, setVerseSearchMessage] = useState("");
  const [verseToFocus, setVerseToFocus] = useState("");
  const audioRef = useRef(null);
  const pendingRecitationStartRef = useRef(null);
  const [recitationPlaying, setRecitationPlaying] = useState(false);
  const [recitationStarted, setRecitationStarted] = useState(false);
  const [recitationLoading, setRecitationLoading] = useState(false);
  const [recitationIndex, setRecitationIndex] = useState(0);
  const [recitationError, setRecitationError] = useState("");
  const [selectedReciter, setSelectedReciter] = useState("ar.alafasy");
  const reciters = [
    { id: "ar.alafasy", name: "Mishary Rashid Alafasy" },
    { id: "ar.abdurrahmaansudais", name: "Abdurrahman Al-Sudais" },
    { id: "ar.husary", name: "Mahmoud Khalil Al-Husary" },
    { id: "ar.minshawi", name: "Mohamed Siddiq Al-Minshawi" },
    { id: "ar.mahermuaiqly", name: "Maher Al-Muaiqly" },
    { id: "ar.shaatree", name: "Abu Bakr Al-Shatri" },
  ];

  const [bookmark, setBookmark] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("yadgar-quran-bookmark") || "null",
      );
    } catch {
      return null;
    }
  });

  useEffect(() => {
    let alive = true;

    Promise.all([
      fetch(`${QURANENC}/translations/sowar_names?iso_code=ar`).then((r) =>
        r.json(),
      ),
      fetch(`${QURANENC}/translations/sowar_names?iso_code=en`).then((r) =>
        r.json(),
      ),
      fetch(`${API_BASE}/api/quran/chapters`).then((r) => {
        if (!r.ok) throw new Error("Could not load surah page ranges.");
        return r.json();
      }),
    ])
      .then(([ar, en, chapterResponse]) => {
        if (!alive) return;

        setNames(
          Array.from({ length: 114 }, (_, i) => ({
            number: i + 1,
            arabic: ar?.[i + 1] || "",
            english: en?.[i + 1] || `Surah ${i + 1}`,
          })),
        );

        const chapterList = Array.isArray(chapterResponse)
          ? chapterResponse
          : chapterResponse?.chapters ||
            chapterResponse?.data?.chapters ||
            chapterResponse?.data ||
            [];

        setChapters(chapterList);
      })
      .catch(() => {
        if (alive) {
          setNames(
            Array.from({ length: 114 }, (_, i) => ({
              number: i + 1,
              arabic: "",
              english: `Surah ${i + 1}`,
            })),
          );
        }
      });

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    fetch(`${QURANENC}/translations/list/?localization=fa`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        const item = data?.translations?.find(
          (t) => t.key === "dari_badkhashani",
        );
        if (item?.version) setTranslationVersion(String(item.version));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setPageData(null);

    fetch(`${API_BASE}/api/quran/page/${page}`, { signal: controller.signal })
      .then((r) => {
        if (!r.ok)
          throw new Error(
            "Could not load this Mushaf page. Check your page endpoint.",
          );
        return r.json();
      })
      .then((data) => {
        if (!Array.isArray(data?.verses))
          throw new Error("The page endpoint returned no verses.");
        setPageData(data);
        const firstVerseKey = data.verses[0]?.verse_key;
        const selectedSurah = pendingSurahSelection.current;
        if (selectedSurah != null) {
          setSura(selectedSurah);
          setDisplayOnlySurah(selectedSurah);
          pendingSurahSelection.current = null;
        } else if (firstVerseKey) {
          setSura(Number(firstVerseKey.split(":")[0]));
          setDisplayOnlySurah(null);
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page]);

  useEffect(() => {
    if (!showDari || !pageData?.verses?.length) return;

    const selectedTranslation = TRANSLATION_OPTIONS.find(
      (language) => language.id === translationLanguage,
    );

    if (!selectedTranslation) return;

    const surahNumbers = [
      ...new Set(pageData.verses.map((v) => Number(v.verse_key.split(":")[0]))),
    ];

    let cancelled = false;

    Promise.all(
      surahNumbers.map((number) =>
        fetch(
          `${QURANENC}/translation/sura/${selectedTranslation.key}/${number}`,
        )
          .then((response) => (response.ok ? response.json() : null))
          .then((data) => ({
            number,
            verses: Array.isArray(data?.result) ? data.result : [],
          })),
      ),
    )
      .then((results) => {
        if (cancelled) return;

        const translationMap = {};

        results.forEach(({ number, verses }) => {
          verses.forEach((v) => {
            if (v.aya != null && v.translation) {
              translationMap[`${number}:${v.aya}`] = v.translation;
            }
          });
        });

        setDariByVerse(translationMap);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [showDari, pageData, translationLanguage]);

  const active = names.find((item) => item.number === sura);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return names;
    return names.filter(
      (x) =>
        x.english.toLowerCase().includes(q) ||
        x.arabic.includes(search.trim()) ||
        String(x.number).includes(q),
    );
  }, [names, search]);

  const lines = useMemo(() => {
    const grouped = new Map();
    const lastLineByVerse = {};

    const visibleVerses = displayOnlySurah
      ? (pageData?.verses || []).filter(
          (verse) => Number(verse.verse_key.split(":")[0]) === displayOnlySurah,
        )
      : pageData?.verses || [];

    visibleVerses.forEach((verse) => {
      (verse.words || []).forEach((word) => {
        const lineNumber = Number(word.line_number);
        if (!Number.isFinite(lineNumber)) return;

        if (!grouped.has(lineNumber)) grouped.set(lineNumber, []);
        grouped.get(lineNumber).push({
          ...word,
          verseKey: verse.verse_key,
          verseNumber: verse.verse_number,
        });

        lastLineByVerse[verse.verse_key] = Math.max(
          lastLineByVerse[verse.verse_key] || 0,
          lineNumber,
        );
      });
    });

    return [...grouped.entries()]
      .sort(([a], [b]) => a - b)
      .map(([lineNumber, words]) => ({ lineNumber, words }))
      .map((line) => ({
        ...line,
        lastLineByVerse,
      }));
  }, [pageData, displayOnlySurah]);

  const toArabicNumber = (value) =>
    String(value).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);

  // Exact Ayah counts for each Surah, indexed by Surah number (1–114).
  const SURAH_AYAH_COUNTS = [
    7, 286, 200, 176, 120, 165, 206, 75, 129, 109,
    123, 111, 43, 52, 99, 128, 111, 110, 98, 135,
    112, 78, 118, 64, 77, 227, 93, 88, 69, 60,
    34, 30, 73, 54, 45, 83, 182, 88, 75, 85,
    54, 53, 89, 59, 37, 35, 38, 29, 18, 45,
    60, 49, 62, 55, 78, 96, 29, 22, 24, 13,
    14, 11, 11, 18, 12, 12, 30, 52, 52, 44,
    28, 28, 20, 56, 40, 31, 50, 40, 46, 42,
    29, 19, 36, 25, 22, 17, 19, 26, 30, 20,
    15, 21, 11, 8, 8, 19, 5, 8, 8, 11,
    11, 8, 3, 9, 5, 4, 7, 3, 6, 3,
    5, 4, 5, 6
  ];

  // Update the Ayah dropdown to match the selected Surah exactly.
  const handleVerseSurahChange = (value) => {
    const surahNumber = Number(value);
    setVerseSurah(surahNumber);
    setVerseNumber(1);
    setVerseCount(SURAH_AYAH_COUNTS[surahNumber - 1] || 7);
    setVerseSearchMessage("");
  };

  // Find a verse using this app's own IndoPak page endpoint and page numbering.
  const findVerse = async () => {
    const surahNumber = Number(verseSurah);
    const ayahNumber = Number(verseNumber);
    if (surahNumber < 1 || surahNumber > 114 || ayahNumber < 1 || ayahNumber > verseCount) {
      setVerseSearchMessage("Select a valid Surah and verse number.");
      return;
    }

    const verseKey = `${surahNumber}:${ayahNumber}`;
    setVerseSearchBusy(true);
    setVerseSearchMessage("");

    try {
      const chapterResponse = await fetch(
        `${API_BASE}/api/quran/chapters?chapter_number=${surahNumber}`,
      );
      if (!chapterResponse.ok) throw new Error("Could not find this Surah.");
      const chapter = await chapterResponse.json();
      const startPage = Number(chapter?.startPage);
      if (!Number.isInteger(startPage) || startPage < 1 || startPage > TOTAL_PAGES) {
        throw new Error("The Quran page range for this Surah is unavailable.");
      }

      let foundPage = null;
      for (let pageNumber = startPage; pageNumber <= TOTAL_PAGES; pageNumber += 1) {
        const response = await fetch(`${API_BASE}/api/quran/page/${pageNumber}`);
        if (!response.ok) throw new Error(`Could not check Quran page ${pageNumber}.`);
        const data = await response.json();
        const verses = Array.isArray(data?.verses) ? data.verses : [];
        if (verses.some((verse) => verse.verse_key === verseKey)) {
          foundPage = pageNumber;
          break;
        }
        const firstSurah = Number(verses[0]?.verse_key?.split(":")[0]);
        if (firstSurah > surahNumber) break;
      }

      if (!foundPage) {
        setVerseSearchMessage(`Verse ${verseKey} was not found in the page data.`);
        return;
      }

      pendingSurahSelection.current = null;
      setDisplayOnlySurah(null);
      setSura(surahNumber);
      setVerseToFocus(verseKey);
      setControlsOpen(false);
      setSurahListOpen(false);
      setPage(foundPage);
    } catch (error) {
      setVerseSearchMessage(error.message || "Could not find this verse.");
    } finally {
      setVerseSearchBusy(false);
    }
  };

  useEffect(() => {
    if (!verseToFocus || loading || !pageData?.verses?.length) return;
    const exists = pageData.verses.some((verse) => verse.verse_key === verseToFocus);
    if (!exists) return;
    const frame = requestAnimationFrame(() => {
      const target = document.querySelector(`[data-verse-key="${verseToFocus}"]`);
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [verseToFocus, pageData, loading]);

  // Select Sura
  const selectSura = (number) => {
    if (number < 1 || number > 114) return;

    pendingSurahSelection.current = number;
    setSura(number);
    setSearch("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });

    fetch(`${API_BASE}/api/quran/chapters?chapter_number=${number}`)
      .then((response) => {
        if (!response.ok)
          throw new Error("Could not find this surah's IndoPak starting page.");
        return response.json();
      })
      .then((data) => {
        const startPage = Number(data?.startPage);
        if (
          !Number.isInteger(startPage) ||
          startPage < 1 ||
          startPage > TOTAL_PAGES
        ) {
          throw new Error(
            "The chapters endpoint did not return a valid IndoPak startPage.",
          );
        }
        setSura(number);
        setDisplayOnlySurah(number);
        setPage(startPage);
      })
      .catch((err) => {
        pendingSurahSelection.current = null;
        setError(err.message);
      });
  };

  // Select Juz
  const selectJuz = async (juzNumber) => {
    try {
      const response = await fetch(
        `${API_BASE}/api/quran/chapters?juz_number=${juzNumber}`,
      );

      const data = await response.json();

      if (!response.ok || !data.startPage) {
        console.error("Unable to load Juz:", data);
        return;
      }

      pendingSurahSelection.current = null;
      setDisplayOnlySurah(null);
      setPage(data.startPage);
      setSurahListOpen(false);
      setSearch("");
    } catch (error) {
      console.error("Error loading Juz:", error);
    }
  };

  // change page
  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > TOTAL_PAGES || pendingPageTurn !== null) {
      return;
    }

    const direction = nextPage > page ? "next" : "previous";

    pendingSurahSelection.current = null;
    setDisplayOnlySurah(null);

    setPageTurnDirection(direction);
    setPendingPageTurn(nextPage);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePageTap = (event) => {
    // Don't turn the page when tapping Quran text or controls.
    if (
      event.target.closest(
        ".quran-mushaf-text, button, a, input, select, textarea",
      )
    ) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const tapX = event.clientX - rect.left;
    const pageMiddle = rect.width / 2;

    if (tapX >= pageMiddle) {
      changePage(page + 1);
    } else {
      changePage(page - 1);
    }
  };

  useEffect(() => {
    if (!pageData?.verses?.length || loading) return;
    try {
      localStorage.setItem(
        "yadgar-quran-progress",
        JSON.stringify({ page, sura, displayOnlySurah, showDari, fontSize }),
      );
    } catch (e) {
      console.warn("Quran progress could not be saved", e);
    }
  }, [pageData, loading, page, sura, displayOnlySurah, showDari, fontSize]);

  // Book
  const bookmarkActive = Boolean(
    bookmark &&
    Number(bookmark.page) === Number(page) &&
    Number(bookmark.sura) === Number(sura) &&
    (bookmark.displayOnlySurah || null) === (displayOnlySurah || null),
  );

  const saveBookmark = () => {
    try {
      if (bookmarkActive) {
        localStorage.removeItem("yadgar-quran-bookmark");
        setBookmark(null);
        return;
      }

      const saved = {
        page,
        sura,
        displayOnlySurah,
        showDari,
        fontSize,
        savedAt: Date.now(),
      };

      localStorage.setItem("yadgar-quran-bookmark", JSON.stringify(saved));
      setBookmark(saved);
    } catch {
      setError("Bookmark could not be saved on this device.");
    }
  };

  const resumeBookmark = () => {
    if (!bookmark) return;
    setSura(Number(bookmark.sura) || 1);
    setDisplayOnlySurah(bookmark.displayOnlySurah || null);
    pendingSurahSelection.current = bookmark.displayOnlySurah || null;
    if (typeof bookmark.showDari === "boolean") setShowDari(bookmark.showDari);
    if (Number(bookmark.fontSize)) setFontSize(Number(bookmark.fontSize));
    const target = Number(bookmark.page);
    if (Number.isInteger(target) && target >= 1 && target <= TOTAL_PAGES)
      setPage(target);
    setControlsOpen(false);
  };

  const recitationVerses = useMemo(() => {
    const verses = displayOnlySurah
      ? (pageData?.verses || []).filter(
          (verse) => Number(verse.verse_key.split(":")[0]) === displayOnlySurah,
        )
      : pageData?.verses || [];
    return verses;
  }, [pageData, displayOnlySurah]);

  const activeRecitationVerseKey = recitationStarted
    ? recitationVerses[recitationIndex]?.verse_key
    : null;

  // Follow the currently recited verse inside the Mushaf's own scroll area.
  useEffect(() => {
    if (!recitationPlaying || !activeRecitationVerseKey) return;

    const frame = requestAnimationFrame(() => {
      const pageElement = document.querySelector(".quran-page-content");
      const activeVerse = pageElement?.querySelector(
        '[data-recitation-active="true"]',
      );

      if (!pageElement || !activeVerse) return;

      const pageRect = pageElement.getBoundingClientRect();
      const verseRect = activeVerse.getBoundingClientRect();
      const targetPosition =
        pageElement.scrollTop +
        verseRect.top -
        pageRect.top -
        pageElement.clientHeight * 0.35;

      pageElement.scrollTo({
        top: Math.max(0, targetPosition),
        behavior: "smooth",
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [activeRecitationVerseKey, recitationPlaying, page]);

  const playRecitation = async (startIndex = recitationIndex) => {
    if (!recitationVerses.length) return;
    const audio = audioRef.current;
    if (!audio) return;
    const safeIndex = Math.max(
      0,
      Math.min(startIndex, recitationVerses.length - 1),
    );
    setRecitationIndex(safeIndex);
    setRecitationError("");
    setRecitationLoading(true);
    try {
      const verseKey = recitationVerses[safeIndex].verse_key;
      const response = await fetch(
        `https://api.alquran.cloud/v1/ayah/${verseKey}/${selectedReciter}`,
      );
      if (!response.ok) throw new Error("Recitation audio is unavailable.");
      const payload = await response.json();
      const audioUrl = payload?.data?.audio;
      if (!audioUrl) throw new Error("No audio was returned for this verse.");
      audio.src = audioUrl;
      audio.load();
      await audio.play();
      setRecitationStarted(true);
      setRecitationPlaying(true);
    } catch (err) {
      setRecitationPlaying(false);
      setRecitationError(err.message || "Could not start recitation.");
    } finally {
      setRecitationLoading(false);
    }
  };

  // Start recitation from the verse the reader touches or clicks.
  // The lookup uses the current Mushaf page's verse list, so it also works
  // when a verse contains several individually rendered word spans.
  const playVerseByKey = (verseKey) => {
    if (!verseKey || !recitationVerses.length) return;

    const verseIndex = recitationVerses.findIndex(
      (verse) => verse.verse_key === verseKey,
    );

    if (verseIndex === -1) return;

    pendingRecitationStartRef.current = null;
    playRecitation(verseIndex);
  };

  const stopRecitation = () => {
    pendingRecitationStartRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setRecitationPlaying(false);
    setRecitationStarted(false);
  };

  const goToRecitationVerse = (direction) => {
    if (!recitationVerses.length) return;
    const targetIndex = recitationIndex + direction;
    if (targetIndex >= 0 && targetIndex < recitationVerses.length) {
      playRecitation(targetIndex);
      return;
    }

    const targetPage = page + (direction > 0 ? 1 : -1);
    if (targetPage < 1 || targetPage > TOTAL_PAGES) return;
    pendingRecitationStartRef.current = direction > 0 ? 0 : -1;
    if (audioRef.current) audioRef.current.pause();
    setRecitationPlaying(false);
    changePage(targetPage);
  };

  const handleRecitationEnded = () => {
    if (recitationIndex + 1 < recitationVerses.length) {
      playRecitation(recitationIndex + 1);
      return;
    }

    // Continue seamlessly onto the next Mushaf page.
    if (page < TOTAL_PAGES) {
      pendingRecitationStartRef.current = 0;
      setRecitationPlaying(false);
      changePage(page + 1);
    } else {
      setRecitationPlaying(false);
      setRecitationStarted(false);
      setRecitationIndex(0);
    }
  };

  useEffect(() => {
    if (loading || !pageData?.verses?.length) return;
    const pendingIndex = pendingRecitationStartRef.current;
    if (pendingIndex === null) return;
    pendingRecitationStartRef.current = null;
    const targetIndex =
      pendingIndex < 0 ? recitationVerses.length - 1 : pendingIndex;
    if (targetIndex >= 0) playRecitation(targetIndex);
  }, [loading, pageData, recitationVerses]);

  return (
    <main className="quran-reader-bg fixed inset-0 z-[9999] h-[100vh] h-[100dvh] w-full max-w-[100vw] min-w-0 overflow-hidden p-0 text-[#183d30]">
      <div className="relative flex h-full w-full min-w-0 flex-col overflow-hidden">
        {controlsOpen && (
          <div
            className="pointer-events-auto absolute inset-0 z-20 bg-[#061a35]/75 backdrop-blur-[3px]"
            onClick={() => { setControlsOpen(false); setSurahListOpen(false); }}
            aria-hidden="true"
          />
        )}
        <header
          className={`${controlsOpen ? "flex" : "hidden"} shrink-0 items-center justify-between gap-2 border-b border-[#e7dcc5] bg-[#fffdf7] px-3 py-0`}
        >
          <button
            onClick={onBack}
            className="hidden sm:inline-flex min-h-8 mt-3 items-center gap-2 rounded-xl border border-[#d8c9a9] bg-[#fffdf7] px-4 text-sm font-semibold hover:border-[#b99a55]"
          >
            <ArrowLeft size={17} /> Back to Library
          </button>
        
        </header>

        <section className="flex items-center min-h-0 flex-1 justify-center w-full min-w-0 flex-col overflow-hidden border-0 bg-transparent shadow-none ">
          <header
            className={`${controlsOpen ? "relative z-30 mx-auto flex w-[calc(100%-1rem)] max-w-3xl items-center justify-center rounded-t-xl bg-gradient-to-br from-[#063b2e] via-[#174b3a] to-[#063b2e] px-3 py-2 text-center text-[#fff4d7]" : "hidden"}`}
          >
            <h2 className="font-serif text-lg font-bold tracking-wide sm:text-xl">القرآن الكريم</h2>
            <button
              type="button"
              onClick={() => { setControlsOpen(false); setSurahListOpen(false); }}
              className="absolute right-2 rounded-lg border border-white/30 px-2.5 py-1 text-[11px] font-semibold text-[#fff4d7] hover:bg-white/10 sm:right-3 sm:text-xs"
              aria-label="Close Quran controls"
            >Close</button>
          </header>

          <div
            className={`${controlsOpen ? "relative z-30 mx-auto block w-[calc(100%-1rem)] max-w-3xl" : "hidden"} max-h-[min(62dvh,620px)] shrink-0 overflow-y-auto rounded-b-xl border-x border-b border-[#e7dcc5] bg-[#fbf7ed] p-2.5 shadow-2xl sm:p-4`}
          >
            <form
              onSubmit={(event) => { event.preventDefault(); findVerse(); }}
              className="mb-3 rounded-xl border border-[#d8c49a] bg-[#fffdf7] p-2.5 sm:p-3"
            >
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.14em] text-[#927746] sm:text-xs">Find</label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[0.7fr_1.2fr_0.8fr_auto]">
                <select
                  aria-label="Select Juz"
                  defaultValue=""
                  onChange={(event) => {
                    if (event.target.value) selectJuz(Number(event.target.value));
                  }}
                  className="h-10 w-full rounded-lg border border-[#ded1b5] bg-white px-3 text-sm text-[#174b3a] outline-none focus:border-[#b99a55] focus:ring-2 focus:ring-[#c5a45e]/20"
                >
                  <option value="">Juz</option>
                  {Array.from({ length: 30 }, (_, index) => index + 1).map((number) => (
                    <option key={number} value={number}>Juz {number}</option>
                  ))}
                </select>

                <select
                  aria-label="Select Surah"
                  value={verseSurah}
                  onChange={(event) => handleVerseSurahChange(event.target.value)}
                  className="h-10 w-full rounded-lg border border-[#ded1b5] bg-white px-3 text-sm text-[#174b3a] outline-none focus:border-[#b99a55] focus:ring-2 focus:ring-[#c5a45e]/20"
                >
                  {names.map((item) => (
                    <option key={item.number} value={item.number}>
                      {item.number}. {item.english}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Select Ayah"
                  value={verseNumber}
                  onChange={(event) => {
                    setVerseNumber(Number(event.target.value));
                    setVerseSearchMessage("");
                  }}
                  className="h-10 w-full rounded-lg border border-[#ded1b5] bg-white px-3 text-sm text-[#174b3a] outline-none focus:border-[#b99a55] focus:ring-2 focus:ring-[#c5a45e]/20"
                >
                  {Array.from({ length: verseCount }, (_, index) => index + 1).map((number) => (
                    <option key={number} value={number}>Ayah {number}</option>
                  ))}
                </select>

                <button
                  type="submit"
                  disabled={verseSearchBusy}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#174b3a] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#103b2d] disabled:opacity-60 sm:text-sm"
                >
                  {verseSearchBusy ? <LoaderCircle size={14} className="animate-spin" /> : <Search size={14} />}
                  Find
                </button>
              </div>
              {verseSearchMessage && <p role="status" className="mt-2 text-xs text-[#9b4d35]">{verseSearchMessage}</p>}
            </form>

         
          </div>

          <audio
            ref={audioRef}
            onEnded={handleRecitationEnded}
            className="hidden"
          />

          {/* Reserve real layout space for the floating toolbar so the Quran page
              never starts underneath it on mobile or desktop. */}
          <div aria-hidden="true" className="h-[84px] shrink-0 sm:h-[54px]" />

          <div
            className="quran-scroll-area min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-2 pb-[calc(env(safe-area-inset-bottom)+8px)]"
          >
            <div className="mx-auto w-full min-w-0 max-w-3xl md:pt-15">
              {loading && (
                <div className="flex min-h-48 flex-col items-center justify-center gap-3  text-[#8b7955]">
                  <LoaderCircle
                    size={28}
                    className="animate-spin text-[#987638}"
                  />
                  <p className="text-sm">Loading Mushaf page...</p>
                </div>
              )}

              {error && !loading && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center text-sm text-red-700">
                  {error}
                  <p className="mt-2 text-xs">Backend: {API_BASE}</p>
                </div>
              )}

              {!loading && !error && (
                <div
                  onClick={handlePageTap}
                  onAnimationEnd={(event) => {
                    if (event.target !== event.currentTarget) return;

                    if (pendingPageTurn !== null) {
                      setPage(pendingPageTurn);
                      setPendingPageTurn(null);
                    }

                    setPageTurnDirection("");
                  }}
                  className={`quran-page-content ${
                    pageTurnDirection ? `page-turn-${pageTurnDirection}` : ""
                  } mx-auto block w-full min-w-0 max-w-3xl flex-none overflow-y-auto overflow-x-hidden rounded-[12px] border-2 border-double border-[#c7a45b]/70 bg-[#fffdf7] px-2.5 py-3 min-[390px]:px-3 sm:px-5 sm:py-5`}
                >
                  <div
                    className="quran-mushaf-text w-full max-w-full min-w-0 space-y-0"
                    dir="rtl"
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    {lines
                      .flatMap((line) => line.words)
                      .map((word, index) => {
                        const key =
                          word.id ??
                          `${word.verseKey}-${word.position}-${index}`;
                        const wordSurah = Number(word.verseKey.split(":")[0]);
                        const isSurahStart =
                          Number(word.verseNumber) === 1 &&
                          Number(word.position) === 1;
                        const surahName = names.find(
                          (item) => item.number === wordSurah,
                        );
                        const translation = dariByVerse[word.verseKey];
                        const isAyahEnd = word.char_type_name === "end";

                        return (
                          <Fragment key={key}>
                            {isSurahStart && (
                              <div className="relative my-3 w-full clear-both">
                                {/* Ornamental Surah frame */}
                                <div className="relative w-full aspect-[2048/380]">
                                  <img
                                    src={surahFrame}
                                    alt=""
                                    className="absolute inset-0 h-full w-full
          object-fill pointer-events-none select-none"
                                  />

                                  {/* Dynamic Arabic Surah name */}
                                  <div
                                    className="absolute inset-0 flex
        items-center justify-center"
                                  >
                                    <span
                                      dir="rtl"
                                      lang="ar"
                                      className="font-quran  text-center !font-bold mb-2
    text-[#17365d] leading-relaxed
    text-[clamp(15px,3vw,30px)]"
                                    >
                                      سُورَةُ {surahName?.arabic || ""}
                                    </span>
                                  </div>
                                </div>

                                {/* Bismillah underneath */}
                                {wordSurah !== 1 && wordSurah !== 9 && (
                                  <div
                                    className="relative mt-2 mb-3 flex
        items-center justify-center gap-3 px-2"
                                  >
                                    {/* Left ornament */}
                                    <span className="flex flex-1 items-center justify-end gap-1.5 max-w-20">
                                      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#b99a58] to-[#b99a58]" />
                                      <span className="h-1.5 w-1.5 rotate-45 border border-[#b99a58] bg-[#f8f4e9]" />
                                      <span className="h-1 w-1 rounded-full bg-[#b99a58]" />
                                    </span>

                                    <span
                                      dir="rtl"
                                      lang="ar"
                                      className="bismillah-font whitespace-nowrap text-center text-[#174b3a] leading-relaxed"
                                      style={{
                                        fontSize: `clamp(17px, ${fontSize * 0.9}px, 30px)`,
                                      }}
                                    >
                                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                                    </span>

                                    {/* Right ornament */}
                                    <span className="flex flex-1 items-center justify-start gap-1.5 max-w-20">
                                      <span className="h-1 w-1 rounded-full bg-[#b99a58]" />
                                      <span className="h-1.5 w-1.5 rotate-45 border border-[#b99a58] bg-[#f8f4e9]" />
                                      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#b99a58] to-[#b99a58]" />
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}

                            {isAyahEnd ? (
                              <span
                                aria-label={`Ayah ${word.verseNumber}${word.verseKey === activeRecitationVerseKey ? ", currently recited" : ""}`}
                                title={`Ayah ${word.verseNumber}${word.verseKey === activeRecitationVerseKey ? " · Currently recited" : ""}`}
                                data-verse-key={word.verseKey}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  playVerseByKey(word.verseKey);
                                }}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(event) => {
                                  if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    playVerseByKey(word.verseKey);
                                  }
                                }}
                                className={`quran-ayah-stop mx-1 inline-flex align-middle cursor-pointer ${word.verseKey === activeRecitationVerseKey ? "rounded-full bg-[#f4d98b] ring-2 ring-[#b98b35] ring-offset-2 ring-offset-[#fffdf7]" : ""}`}
                              >
                                <span className="quran-ayah-stop-number">
                                  {toArabicNumber(word.verseNumber)}
                                </span>
                              </span>
                            ) : (
                              <span
                                data-recitation-active={
                                  word.verseKey === activeRecitationVerseKey
                                    ? "true"
                                    : undefined
                                }
                                data-verse-key={word.verseKey}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  playVerseByKey(word.verseKey);
                                }}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(event) => {
                                  if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    playVerseByKey(word.verseKey);
                                  }
                                }}
                                className={`inline rounded-sm cursor-pointer transition-colors duration-300 ${word.verseKey === activeRecitationVerseKey ? "bg-[#fff0bd] text-[#583d12] shadow-[0_1px_5px_rgba(185,139,53,0.28)]" : verseToFocus === word.verseKey ? "rounded-md bg-[#f5d98c] text-[#4b3510] ring-2 ring-[#b98b35] ring-offset-2 ring-offset-[#fffdf7]" : ""}`}
                              >
                                {(
                                  word.text_indopak_nastaleeq ||
                                  word.text ||
                                  ""
                                ).replace(
                                  /[\uE000-\uF8FF\u{F0000}-\u{FFFFD}\u{100000}-\u{10FFFD}\u25A1\u25A0\u25FB\u25FC\u25FD\u25FE\u25AB\u25BB]/gu,
                                  "",
                                )}{" "}
                              </span>
                            )}

                            {showDari && isAyahEnd && translation && (
                              <p
                                key={`translation-${word.verseKey}`}
                                dir={
                                  translationLanguage === "en" ? "ltr" : "rtl"
                                }
                                lang={translationLanguage}
                                className={`my-1 w-full clear-both border-b border-[#e9dfcb] py-2 leading-7 text-[#62533b] ${word.verseKey === activeRecitationVerseKey ? "rounded-lg bg-[#fff7df] px-3 ring-1 ring-[#d7b76c]" : ""}`}
                                style={{
                                  direction:
                                    translationLanguage === "en"
                                      ? "ltr"
                                      : "rtl",
                                  unicodeBidi: "plaintext",
                                  textAlign:
                                    translationLanguage === "en"
                                      ? "left"
                                      : "justify",
                                  textAlignLast:
                                    translationLanguage === "en"
                                      ? "left"
                                      : "right",
                                  fontSize: `${Math.max(12, fontSize * 0.62)}px`,
                                  lineHeight:
                                    translationLanguage === "ur" ? 2.2 : 1.8,
                                  fontFamily:
                                    translationLanguage === "ur"
                                      ? '"Noto Nastaliq Urdu", serif'
                                      : translationLanguage === "en"
                                        ? "Arial, sans-serif"
                                        : '"Noto Naskh Arabic", serif',
                                }}
                              >
                                {translation}
                                <span
                                  className={`${
                                    translationLanguage === "en"
                                      ? "ml-2"
                                      : "mr-2"
                                  } inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#c7a45b]/70 bg-[#f8f1e2] align-middle text-xs leading-none text-[#987638]`}
                                  style={{
                                    fontFamily: '"Noto Naskh Arabic", serif',
                                    lineHeight: 1,
                                    direction: "ltr",
                                  }}
                                >
                                  {toArabicNumber(word.verseNumber)}
                                </span>
                              </p>
                            )}
                          </Fragment>
                        );
                      })}
                  </div>
                </div>
              )}

              <nav className="mt-3 flex items-center justify-between gap-1 border-t border-[#e7dcc5] pt-2">
                <button
                  disabled={page === TOTAL_PAGES}
                  onClick={() => changePage(page + 1)}
                  className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-[#d8c9a9] bg-white px-3 text-sm font-semibold disabled:opacity-40 sm:px-4"
                >
                  <ChevronLeft size={17} />
                  Next page
                </button>
                <span className="text-xs font-medium text-[#8b7955]">
                  {page} / {TOTAL_PAGES}
                </span>

                <button
                  disabled={page === 1}
                  onClick={() => changePage(page - 1)}
                  className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-[#d8c9a9] bg-white px-3 text-sm font-semibold disabled:opacity-40 sm:px-4"
                >
                  Previous page <ChevronRight size={17} />
                </button>
              </nav>
            </div>
          </div>
        </section>

        <footer className="shrink-0 border-t border-[#e7dcc5] bg-[#fffdf7] py-2 text-center text-xs text-[#8b7955]">
          © {new Date().getFullYear()} Yadgar Tech Production
        </footer>

        {/* Tool Bar */}

        <div className="pointer-events-none absolute left-1/2 top-2 z-[10000] flex w-[calc(100%-0.5rem)] max-w-3xl -translate-x-1/2 flex-col items-center gap-1 rounded-xl border border-[#e8dcc4] bg-[#fffdf8]/95 p-1 shadow-[0_4px_14px_rgba(23,75,58,0.10)] backdrop-blur-sm sm:top-3 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-1.5 sm:p-1.5">
          {/* ROW 1: Navigation and recitation */}
          <div className="pointer-events-none flex w-full items-center justify-center gap-1 sm:w-auto">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Library"
              title="Back to Library"
              className="pointer-events-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#ded1b5] bg-white text-[#174b3a] shadow-sm sm:hidden"
            >
              <ArrowLeft size={15} />
            </button>

            <select
              aria-label="Choose Quran reciter"
              title="Choose reciter"
              value={selectedReciter}
              onChange={(event) => {
                stopRecitation();
                setSelectedReciter(event.target.value);
                setRecitationIndex(0);
              }}
              className="pointer-events-auto h-7 w-[76px] shrink-0 rounded-lg border border-[#ded1b5] bg-white px-1 text-[9px] text-[#5f5038] sm:h-9 sm:w-auto sm:max-w-[135px] sm:px-2 sm:text-xs"
            >
              {reciters.map((reciter) => (
                <option key={reciter.id} value={reciter.id}>
                  {reciter.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={page === 1 && recitationIndex === 0}
              onClick={() => goToRecitationVerse(-1)}
              aria-label="Previous recitation verse"
              title="Previous verse"
              className="pointer-events-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#ded1b5] bg-white text-[#174b3a] disabled:opacity-35 sm:h-9 sm:w-9"
            >
              <ChevronLeft size={15} />
            </button>

            <button
              type="button"
              disabled={!recitationVerses.length || recitationLoading}
              onClick={() =>
                recitationPlaying
                  ? (audioRef.current?.pause(), setRecitationPlaying(false))
                  : playRecitation(recitationIndex)
              }
              aria-label={
                recitationLoading
                  ? "Loading recitation"
                  : recitationPlaying
                    ? "Pause recitation"
                    : "Play recitation"
              }
              title={
                recitationLoading
                  ? "Loading"
                  : recitationPlaying
                    ? "Pause recitation"
                    : "Play recitation"
              }
              className="pointer-events-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#b99a58] bg-[#174b3a] text-[#fff4d7] shadow-sm hover:bg-[#103b2d] disabled:opacity-40 sm:h-9 sm:w-9"
            >
              {recitationLoading ? (
                <LoaderCircle size={14} className="animate-spin" />
              ) : recitationPlaying ? (
                <Pause size={14} />
              ) : (
                <Play size={14} />
              )}
            </button>

            <button
              type="button"
              disabled={
                page === TOTAL_PAGES &&
                recitationIndex >= recitationVerses.length - 1
              }
              onClick={() => goToRecitationVerse(1)}
              aria-label="Next recitation verse"
              title="Next verse"
              className="pointer-events-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#ded1b5] bg-white text-[#174b3a] disabled:opacity-35 sm:h-9 sm:w-9"
            >
              <ChevronRight size={15} />
            </button>

            <button
              type="button"
              disabled={!recitationPlaying && !recitationLoading}
              onClick={stopRecitation}
              aria-label="Stop recitation"
              title="Stop recitation"
              className="pointer-events-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#ded1b5] bg-green-900 text-[#6e6049] disabled:opacity-40 sm:h-9 sm:w-9"
            >
              <div className="h-2.5 w-2.5 border border-black bg-black" />
            </button>

            <span
              className="pointer-events-none hidden max-w-[72px] truncate text-[10px] text-[#8b7955] sm:inline"
              title="Recitation verse progress"
            >
              {recitationStarted
                ? `${recitationIndex + 1}/${recitationVerses.length}`
                : "Recite"}
            </span>
          </div>

          {/* ROW 2: Quran display and settings */}
          <div className="pointer-events-none flex w-full items-center justify-center gap-1 sm:w-auto">
            {/* Always-visible shortcut to the verse finder */}
            <button
              type="button"
              onClick={() => {
                setControlsOpen(true);
                setSurahListOpen(false);
                setVerseSearchMessage("");
              }}
              aria-label="Find a Quran verse"
              title="Find by verse"
              className="pointer-events-auto inline-flex h-7 shrink-0 items-center justify-center gap-1 rounded-lg border border-[#d8c49a] bg-[#f8f0df] px-2 text-[9px] font-semibold text-[#174b3a] transition hover:bg-[#efe3c9] sm:h-9 sm:px-2.5 sm:text-xs"
            >
              <Search size={13} />
              <span>Find</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setControlsOpen(true);
                setSurahListOpen(true);
              }}
              className="pointer-events-auto h-7 w-[58px] shrink-0 truncate rounded-lg border border-[#ded1b5] bg-white px-1 text-[9px] text-[#174b3a] sm:h-9 sm:w-auto sm:max-w-[100px] sm:px-2 sm:text-xs"
              title="Choose Surah"
            >
              {active?.english || `Surah ${sura}`}
            </button>

            <select
              aria-label="Translation language"
              className="pointer-events-auto h-7 w-[66px] shrink-0 rounded-lg border border-[#ded1b5] bg-white px-1 text-[9px] sm:h-9 sm:w-auto sm:max-w-[110px] sm:px-2 sm:text-xs"
              value={translationLanguage}
              onChange={(e) => {
                const value = e.target.value;
                setTranslationLanguage(value);
                setShowDari(value !== "");
              }}
            >
              <option value="">Quran only</option>
              {TRANSLATION_OPTIONS.map((language) => (
                <option key={language.id} value={language.id}>
                  {language.label}
                </option>
              ))}
            </select>

            {/* Quran font size */}
            <div className="pointer-events-auto flex h-7 shrink-0 items-center gap-0 rounded-lg border border-[#ded1b5] bg-white px-0 sm:h-8 sm:gap-1">
              <button
                type="button"
                onClick={() => setFontSize((size) => Math.max(16, size - 2))}
                disabled={fontSize <= 16}
                aria-label="Decrease Quran font size"
                title="Decrease font size"
                className="flex h-6 w-5 items-center justify-center rounded-md text-[#174b3a] hover:bg-[#f5eedf] disabled:opacity-30 sm:w-6"
              >
                <Minus size={12} />
              </button>

              <span className="min-w-5 text-center text-[10px] font-semibold tabular-nums text-[#174b3a] sm:min-w-6 sm:text-[11px]">
                {fontSize}
              </span>

              <button
                type="button"
                onClick={() => setFontSize((size) => Math.min(48, size + 2))}
                disabled={fontSize >= 48}
                aria-label="Increase Quran font size"
                title="Increase font size"
                className="flex h-6 w-5 items-center justify-center rounded-md text-[#174b3a] hover:bg-[#f5eedf] disabled:opacity-30 sm:w-7"
              >
                <Plus size={12} />
              </button>
            </div>

            {/* Bookmark */}
            <button
              type="button"
              onClick={saveBookmark}
              aria-label="Bookmark this Quran page"
              aria-pressed={bookmarkActive}
              title={
                bookmarkActive
                  ? "Bookmarked — click to remove"
                  : "Save bookmark"
              }
              className="pointer-events-auto flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-transparent bg-transparent transition-colors hover:bg-[#f3eee3] sm:h-9 sm:w-9"
            >
              {bookmarkActive ? (
                <BookmarkCheck size={20} className="text-[#c7a45b]" />
              ) : (
                <Bookmark size={20} className="text-[#174b3a]" />
              )}
            </button>

            {/* Resume bookmark */}
            {bookmark && (
              <button
                type="button"
                onClick={resumeBookmark}
                className="pointer-events-auto flex h-7 shrink-0 items-center justify-center rounded-lg bg-[#174b3a] px-2 text-[9px] font-semibold text-white shadow-sm transition-colors hover:bg-[#103b2d] sm:h-8 sm:px-3 sm:text-xs"
              >
                Resume
              </button>
            )}

            {/* Settings */}
            <button
              type="button"
              onClick={() => setControlsOpen((open) => !open)}
              aria-label={
                controlsOpen ? "Hide Quran controls" : "Show Quran controls"
              }
              aria-pressed={controlsOpen}
              title={
                controlsOpen ? "Hide Quran controls" : "Show Quran controls"
              }
              className={`pointer-events-auto group relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-transparent transition-colors sm:h-9 sm:w-9 ${
                controlsOpen
                  ? "bg-[#174b3a] text-white"
                  : "bg-transparent text-[#174b3a] hover:bg-[#f3eee3]"
              }`}
            >
              <Settings size={20} />

              <span className="pointer-events-none absolute left-1/2 top-full z-[10001] mt-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-[#174b3a] px-2.5 py-1.5 text-[11px] font-medium text-white shadow-lg sm:group-hover:block sm:group-focus-visible:block">
                {controlsOpen ? "Hide Quran controls" : "Show Quran controls"}
              </span>
            </button>
          </div>
        </div>
        {/* End of Tool bar */}
      </div>
    </main>
  );
}
