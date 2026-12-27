import { useEffect, useState } from "react";
import duas from "./duas.json";
import {
  BookOpenText,
  Search,
  ChevronDown,
  Copy,
  Check,
  Activity,
  BookOpen,
  RotateCcw,
  CheckCircle2,
  Sunrise,
  MoonStar,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";

const COMPLETION_TIME = 60 * 60 * 1000;
const STORAGE_KEY = "yadgar-dua-completions";
// category: ["Morning", "Evening", "After Prayer"]

export default function Duas() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [duaCounts, setDuaCounts] = useState({});
  const [completedDuas, setCompletedDuas] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const [showTranslations, setShowTranslations] = useState(true);

  // Load completed Duas and remove expired highlights
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      const now = Date.now();
      const entries = saved && typeof saved === "object" ? Object.entries(saved) : [];

      const valid = Object.fromEntries(
        entries.filter(
          ([, timestamp]) =>
            typeof timestamp === "number" &&
            now - timestamp >= 0 &&
            now - timestamp < COMPLETION_TIME,
        ),
      );

      setCompletedDuas(valid);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(valid));
    } catch {
      setCompletedDuas({});
    }
  }, []);

  useEffect(() => {
    try {
      const savedCounts = JSON.parse(
        localStorage.getItem("yadgar-dua-counts") || "{}",
      );

      setDuaCounts(savedCounts && typeof savedCounts === "object" ? savedCounts : {});
    } catch {
      setDuaCounts({});
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("yadgar-dua-counts", JSON.stringify(duaCounts));
    } catch {
      // Keep the counter usable if browser storage is unavailable.
    }
  }, [duaCounts]);

  // Get the current count for a Dua
  const getDuaCount = (dua) => Math.max(0, Number(duaCounts[dua.id]) || 0);

  // Check whether this Dua is completed
  const isCompleted = (id) => {
    const timestamp = completedDuas[id];
    return timestamp && Date.now() - timestamp < COMPLETION_TIME;
  };

  // Count one reading
  const handleCount = (dua) => {
    if (isCompleted(dua.id)) return;

    const currentCount = getDuaCount(dua);

    if (currentCount >= Math.max(1, Number(dua.repeatCount) || 1)) return;

    const nextCount = currentCount + 1;

    setDuaCounts((prev) => ({
      ...prev,
      [dua.id]: nextCount,
    }));

    if (nextCount === Math.max(1, Number(dua.repeatCount) || 1)) {
      const updated = {
        ...completedDuas,
        [dua.id]: Date.now(),
      };

      saveCompletions(updated);
    }
  };

  // Undo one reading
  const undoCount = (dua) => {
    if (isCompleted(dua.id)) return;

    setDuaCounts((prev) => ({
      ...prev,
      [dua.id]: Math.max((prev[dua.id] || 0) - 1, 0),
    }));
  };

  // Reset this Dua's counter
  const resetCount = (dua) => {
    if (isCompleted(dua.id)) return;

    setDuaCounts((prev) => ({
      ...prev,
      [dua.id]: 0,
    }));
  };

  // Allow reading again
  const enableAgain = (dua) => {
    const updated = { ...completedDuas };
    delete updated[dua.id];

    saveCompletions(updated);

    setDuaCounts((prev) => ({
      ...prev,
      [dua.id]: 0,
    }));
  };

  // Copy an individual Dua
  const copyDua = async (dua) => {
    const text = `${dua.arabic}\n\n${dua.translation || ""}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(dua.id);
    } catch {
      setCopiedId(null);
    }
  };

  // Save completion status
  const saveCompletions = (updated) => {
    setCompletedDuas(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Completion still updates in the current session.
    }
  };

  const categoryOrder = ["morning", "evening", "masnoon", "after Salat", "Quranic Duas"];
  const availableCategories = [
    ...new Set(
      duas.flatMap((dua) =>
        Array.isArray(dua.category) ? dua.category : [dua.category],
      ),
    ),
  ].filter((category) => category && String(category).toLowerCase() !== "all");

  const categories = [
    { value: "All", label: "All Duas" },
    ...availableCategories
      .sort((a, b) => {
        const aIndex = categoryOrder.findIndex(
          (item) => item.toLowerCase() === String(a).toLowerCase(),
        );
        const bIndex = categoryOrder.findIndex(
          (item) => item.toLowerCase() === String(b).toLowerCase(),
        );
        return (aIndex === -1 ? 99 : aIndex) - (bIndex === -1 ? 99 : bIndex);
      })
      .map((category) => ({
        value: String(category),
        label: String(category).replace(/\b\w/g, (letter) => letter.toUpperCase()),
      })),
  ];

  const filteredDuas = duas.filter((dua) => {
    const duaCategories = Array.isArray(dua.category)
      ? dua.category.filter(Boolean)
      : [dua.category].filter(Boolean);

    const matchesCategory =
      activeCategory === "All" ||
      duaCategories.some(
        (category) =>
          String(category).toLowerCase() === activeCategory.toLowerCase(),
      );

    const matchesSearch = [
      dua.title,
      dua.arabic,
      dua.transliteration,
      dua.translation,
      dua.reference,
      ...duaCategories,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <section className="mx-auto w-full max-w-5xl px-3 py-6 sm:px-6">
      <div className="overflow-hidden rounded-2xl border border-[#c5a45e]/60 bg-gradient-to-br from-[#fffdf7] via-[#f8f3e8] to-[#fffdf7] shadow-[0_8px_25px_rgba(20,55,92,0.14)]">
        {/* Mosque-inspired blue Islamic header */}
        <div
          className="relative isolate overflow-hidden border-b border-[#c5a45e]/80 bg-[#102844] px-5 py-9 text-center sm:py-11"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(5, 20, 42, 0.78), rgba(12, 43, 76, 0.52), rgba(5, 20, 42, 0.78)), url('/assets/mosque.png')",
            backgroundSize: "cover",
            backgroundPosition: "center 48%",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div className="pointer-events-none absolute inset-[7px] rounded-xl border border-[#e5c77e]/45" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#071a32]/35 to-transparent" />
          <div className="relative z-10">
            <BookOpenText
              className="mx-auto mb-3 text-[#f0d99e] drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]"
              size={34}
              strokeWidth={1.5}
            />
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#ead7a8]">
              YADGAR · ISLAMIC REMEMBRANCE
            </p>
            <h2 className="font-serif text-3xl font-bold tracking-wide text-[#fff1c9] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] sm:text-4xl">
              Daily Duas
            </h2>
            <p className="mt-2 text-sm font-medium tracking-wide text-[#f5e9cc] drop-shadow-[0_1px_5px_rgba(0,0,0,0.8)]">
              Remember Allah throughout your day
            </p>
            <div
              className="mx-auto mt-4 flex max-w-[180px] items-center justify-center gap-3 text-[#e5c77e]"
              aria-hidden="true"
            >
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#e5c77e]/80" />
              <span className="text-xs">✦ ❖ ✦</span>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#e5c77e]/80" />
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {/* Search and category controls */}
          <div className="mx-auto mb-6 max-w-4xl">
            <label className="relative block w-full">
              <span className="sr-only">Search duas</span>
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8c7957]"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search duas..."
                className="h-12 w-full rounded-2xl border border-[#d8c69d] bg-white px-4 pl-11 text-sm text-[#214d78] shadow-[0_3px_12px_rgba(35,55,75,0.06)] outline-none transition placeholder:text-[#a69a82] focus:border-[#a98745] focus:ring-4 focus:ring-[#c5a45e]/10"
              />
            </label>

            {/* Mobile: compact category selector and translation control */}
            <div className="mt-3 flex items-center gap-2 sm:hidden">
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">Choose Dua category</span>
                <select
                  value={activeCategory}
                  onChange={(e) => setActiveCategory(e.target.value)}
                  className="h-11 w-full appearance-none rounded-xl border border-[#d7c69f] bg-gradient-to-b from-white to-[#fbf7ed] pl-3 pr-9 text-sm font-semibold text-[#25496c] shadow-[0_2px_8px_rgba(35,55,75,0.05)] outline-none focus:border-[#a98745] focus:ring-4 focus:ring-[#c5a45e]/10"
                >
                  {categories.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8c7957]"
                />
              </label>

              <button
                type="button"
                onClick={() => setShowTranslations((prev) => !prev)}
                aria-pressed={showTranslations}
                aria-label={showTranslations ? "Hide translations" : "Show translations"}
                className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold shadow-[0_2px_8px_rgba(35,55,75,0.05)] transition active:scale-[0.98] ${
                  showTranslations
                    ? "border-[#c6ae79] bg-[#f7f0df] text-[#25496c]"
                    : "border-[#d7c69f] bg-white text-[#526b80]"
                }`}
              >
                {showTranslations ? <EyeOff size={16} /> : <Eye size={16} />}
                <span>Translation</span>
                <span className={`h-2 w-2 rounded-full ${showTranslations ? "bg-[#b18b45]" : "bg-[#a9b2b9]"}`} />
              </button>
            </div>

            {/* Desktop: refined category tabs and translation toggle */}
            <div className="mt-4 hidden items-center justify-center gap-2.5 sm:flex">
              <nav
                aria-label="Filter duas by category"
                className="flex flex-wrap items-center justify-center gap-2.5"
              >
                {categories.map(({ value, label }) => {
                  const isActive = activeCategory === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setActiveCategory(value)}
                      aria-pressed={isActive}
                      className={`inline-flex min-h-10 items-center justify-center rounded-xl border px-5 py-2 text-xs font-semibold tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c5a45e]/20 ${
                        isActive
                          ? "border-[#b99a58] bg-gradient-to-b from-[#285783] to-[#173858] text-[#fff0c5] shadow-[0_4px_12px_rgba(23,56,88,0.18)]"
                          : "border-[#ded0ad] bg-white text-[#385a7b] hover:border-[#b99a58] hover:bg-[#f8f2e5]"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => setShowTranslations((prev) => !prev)}
                aria-pressed={showTranslations}
                className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#c5a45e]/70 bg-[#fffdf7] px-4 text-xs font-semibold text-[#244b73] shadow-sm transition hover:border-[#a98745] hover:bg-[#f6efdf] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c5a45e]/20"
              >
                {showTranslations ? <EyeOff size={15} /> : <Eye size={15} />}
                {showTranslations ? "Hide Translations" : "Show Translations"}
              </button>
            </div>
          </div>

          {/* Scenic Morning and Evening Adhkar */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Morning: sunrise landscape */}
            <button
              type="button"
              onClick={() => setActiveCategory("morning")}
              className="group relative isolate min-h-[210px] overflow-hidden rounded-[22px] border border-[#c8a96a]/80 text-left shadow-[0_8px_24px_rgba(43,72,94,0.16)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(43,72,94,0.22)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c5a45e]/30 active:scale-[0.99]"
              aria-label="Show Morning Adhkar"
            >
              <div className="absolute inset-0 bg-[linear-gradient(180deg,#b9d7e8_0%,#f7d9a4_48%,#d58e68_100%)]" />
              <div className="absolute inset-0 opacity-80" aria-hidden="true">
                <svg viewBox="0 0 700 360" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
                  <defs>
                    <linearGradient id="morningSky" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#9fc8df" />
                      <stop offset="58%" stopColor="#f4d7a6" />
                      <stop offset="100%" stopColor="#d98c69" />
                    </linearGradient>
                    <linearGradient id="morningHill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#718b78" />
                      <stop offset="100%" stopColor="#294d4d" />
                    </linearGradient>
                    <radialGradient id="morningGlow">
                      <stop offset="0%" stopColor="#fff8d8" stopOpacity=".95" />
                      <stop offset="55%" stopColor="#ffe3a5" stopOpacity=".5" />
                      <stop offset="100%" stopColor="#ffe3a5" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <rect width="700" height="360" fill="url(#morningSky)" />
                  <circle cx="520" cy="118" r="112" fill="url(#morningGlow)" />
                  <circle cx="520" cy="118" r="39" fill="#fff0bd" />
                  <path d="M0 222 Q105 160 220 211 T450 196 T700 185 V360 H0Z" fill="#a6a98b" opacity=".65" />
                  <path d="M0 258 Q130 187 270 244 T530 226 T700 232 V360 H0Z" fill="url(#morningHill)" />
                  <path d="M0 292 Q140 245 280 278 T540 264 T700 270 V360 H0Z" fill="#203f42" />
                  <path d="M0 314 Q180 282 350 310 T700 300 V360 H0Z" fill="#18363b" />
                  <g fill="#29464a" opacity=".9">
                    <path d="M70 275 l18 -64 18 64h-12v35H82v-35z" />
                    <path d="M120 288 l14 -50 14 50h-9v28h-10v-28z" />
                    <path d="M615 260 l22 -76 22 76h-14v43h-16v-43z" />
                    <path d="M660 281 l14 -48 14 48h-9v30h-10v-30z" />
                  </g>
                  <g fill="none" stroke="#fff5df" strokeWidth="2" opacity=".55">
                    <path d="M92 92 q14 -13 28 0 q14 -13 28 0" />
                    <path d="M175 122 q12 -10 24 0 q12 -10 24 0" />
                  </g>
                </svg>
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-[#102d3c]/85 via-[#183c48]/55 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#102d3c]/65 via-transparent to-white/5" />
              <div className="absolute inset-[7px] rounded-[16px] border border-white/35" />
              <div className="relative flex min-h-[210px] flex-col justify-between p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#f6dfad]/70 bg-[#163d4b]/35 text-[#fff0c8] backdrop-blur-sm">
                    <Sunrise size={23} strokeWidth={1.6} />
                  </span>
                  <span className="rounded-full border border-white/45 bg-[#173d4b]/35 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#fff2d2] backdrop-blur-sm">
                    Morning
                  </span>
                </div>
                <div className="flex items-end justify-between gap-3">
                  <div className="max-w-[250px]">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f6dca7]">
                      At the break of dawn
                    </p>
                    <h3 className="font-serif text-2xl font-semibold leading-tight text-white drop-shadow-md">
                      Morning Adhkar
                    </h3>
                    <p className="mt-1.5 max-w-[230px] text-xs leading-relaxed text-white/90">
                      Welcome the day with remembrance and gratitude.
                    </p>
                    <p className="mt-3 text-[11px] font-semibold text-[#ffe4ae]">
                      {duas.filter((dua) => {
                        const schedule = Array.isArray(dua.schedule) ? dua.schedule : [dua.schedule];
                        return schedule.includes("morning");
                      }).length} Duas in this routine
                    </p>
                  </div>
                  <span className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/60 bg-white/10 text-white backdrop-blur-sm transition duration-300 group-hover:translate-x-1 group-hover:bg-white/20">
                    <ArrowRight size={19} />
                  </span>
                </div>
              </div>
            </button>

            {/* Evening: twilight landscape */}
            <button
              type="button"
              onClick={() => setActiveCategory("evening")}
              className="group relative isolate min-h-[210px] overflow-hidden rounded-[22px] border border-[#b9a6a0]/80 text-left shadow-[0_8px_24px_rgba(31,39,67,0.2)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(31,39,67,0.28)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c5a45e]/30 active:scale-[0.99]"
              aria-label="Show Evening Adhkar"
            >
              <div className="absolute inset-0 bg-[linear-gradient(180deg,#172b50_0%,#685477_48%,#d08a79_100%)]" />
              <div className="absolute inset-0 opacity-90" aria-hidden="true">
                <svg viewBox="0 0 700 360" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
                  <defs>
                    <linearGradient id="eveningSky" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#182b50" />
                      <stop offset="55%" stopColor="#6b5578" />
                      <stop offset="100%" stopColor="#d28b79" />
                    </linearGradient>
                    <linearGradient id="eveningHill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#35415c" />
                      <stop offset="100%" stopColor="#111e36" />
                    </linearGradient>
                  </defs>
                  <rect width="700" height="360" fill="url(#eveningSky)" />
                  <circle cx="525" cy="90" r="2" fill="#fff0c8" />
                  <circle cx="580" cy="140" r="1.8" fill="#fff0c8" />
                  <circle cx="450" cy="65" r="1.5" fill="#fff0c8" />
                  <circle cx="365" cy="115" r="1.4" fill="#fff0c8" />
                  <circle cx="635" cy="55" r="1.5" fill="#fff0c8" />
                  <path d="M500 55 A38 38 0 1 0 545 111 A31 31 0 1 1 500 55Z" fill="#f7e8bd" />
                  <path d="M0 222 Q120 170 245 218 T470 204 T700 190 V360 H0Z" fill="#8b7180" opacity=".55" />
                  <path d="M0 265 Q140 204 275 249 T520 229 T700 239 V360 H0Z" fill="#3d4a62" />
                  <path d="M0 298 Q150 250 300 284 T560 268 T700 278 V360 H0Z" fill="url(#eveningHill)" />
                  <path d="M0 326 Q170 292 350 318 T700 306 V360 H0Z" fill="#101a30" />
                  <g fill="#111c31" opacity=".95">
                    <path d="M72 300 l20 -70 20 70h-13v38H85v-38z" />
                    <path d="M130 309 l14 -50 14 50h-9v29h-10v-29z" />
                    <path d="M615 285 l22 -78 22 78h-14v45h-16v-45z" />
                    <path d="M660 302 l14 -48 14 48h-9v31h-10v-31z" />
                  </g>
                  <g fill="#f4d8a6" opacity=".65">
                    <circle cx="215" cy="286" r="2" />
                    <circle cx="229" cy="279" r="1.5" />
                    <circle cx="244" cy="286" r="1.7" />
                  </g>
                </svg>
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-[#101d38]/88 via-[#172743]/58 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10182d]/70 via-transparent to-white/5" />
              <div className="absolute inset-[7px] rounded-[16px] border border-[#f0d9bb]/30" />
              <div className="relative flex min-h-[210px] flex-col justify-between p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e7d3b2]/65 bg-[#111f3b]/45 text-[#f4e2bf] backdrop-blur-sm">
                    <MoonStar size={23} strokeWidth={1.6} />
                  </span>
                  <span className="rounded-full border border-[#e7d3b2]/45 bg-[#111f3b]/40 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#f5e5c8] backdrop-blur-sm">
                    Evening
                  </span>
                </div>
                <div className="flex items-end justify-between gap-3">
                  <div className="max-w-[250px]">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#e9c9a9]">
                      As the day comes to rest
                    </p>
                    <h3 className="font-serif text-2xl font-semibold leading-tight text-white drop-shadow-md">
                      Evening Adhkar
                    </h3>
                    <p className="mt-1.5 max-w-[230px] text-xs leading-relaxed text-white/90">
                      Close the day with serenity and remembrance.
                    </p>
                    <p className="mt-3 text-[11px] font-semibold text-[#f1d5ad]">
                      {duas.filter((dua) => {
                        const schedule = Array.isArray(dua.schedule) ? dua.schedule : [dua.schedule];
                        return schedule.includes("evening");
                      }).length} Duas in this routine
                    </p>
                  </div>
                  <span className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/55 bg-white/10 text-white backdrop-blur-sm transition duration-300 group-hover:translate-x-1 group-hover:bg-white/20">
                    <ArrowRight size={19} />
                  </span>
                </div>
              </div>
            </button>
          </div>

          {/* Dua List with Individual Tasbeeh Counters */}
          <div className="space-y-5">
            {filteredDuas.map((dua) => {
              const repeatCount = Math.max(1, Number(dua.repeatCount) || 1);
              const count = Math.min(getDuaCount(dua), repeatCount);
              const completed = isCompleted(dua.id);
              const progress = Math.min((count / repeatCount) * 100, 100);

              return (
                <article
                  key={dua.id}
                  className={`group relative overflow-hidden rounded-2xl border border-[#d7c59a] transition-all duration-300 ${
                    completed
                      ? "bg-[#f2f6fb] shadow-[0_5px_20px_rgba(16,185,129,0.08)]"
                      : "bg-white shadow-[0_3px_12px_rgba(80,60,25,0.05)] hover:shadow-[0_8px_24px_rgba(80,60,25,0.09)]"
                  }`}
                >
                  {/* Subtle Islamic manuscript frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[5px] z-0 rounded-[13px] border border-[#d8c69d]/60"
                  />

                  {/* Elegant Islamic corner decoration */}
                  <div
                    className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-2xl"
                    aria-hidden="true"
                  >
                    {[
                      "top-0 left-0",
                      "top-0 right-0 -scale-x-100",
                      "bottom-0 left-0 -scale-y-100",
                      "bottom-0 right-0 -scale-100",
                    ].map((position) => (
                      <svg
                        key={position}
                        viewBox="0 0 90 90"
                        className={`absolute h-12 w-12 sm:h-16 sm:w-16 ${position}`}
                        fill="none"
                      >
                        <path
                          d="M3 65 V25 Q3 3 25 3 H65"
                          stroke="#c5a45e"
                          strokeWidth="1.2"
                        />
                        <path
                          d="M8 48 Q8 8 48 8"
                          stroke="#c5a45e"
                          strokeWidth="1"
                        />
                        <path
                          d="M8 68 Q28 68 28 48 Q48 48 48 28 Q68 28 68 8"
                          stroke="#b18b45"
                          strokeWidth="1.2"
                        />
                        <path
                          d="M18 28 L28 18 L38 28 L28 38 Z"
                          stroke="#b18b45"
                          strokeWidth="1"
                        />
                        <circle cx="28" cy="28" r="2.5" fill="#c5a45e" />
                      </svg>
                    ))}
                  </div>

                  <div className="p-4 sm:p-5">
                    {/* Header */}
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f5eedc] text-[#987638]">
                          <BookOpen size={16} />
                        </div>

                        <div>
                          <h3 className="font-serif text-base font-bold tracking-wide text-[#214d78]">
                            {dua.title || `Dua ${dua.id}`}
                          </h3>

                          <p className="mt-0.5 text-[11px] text-[#9a8050]">
                            {(Array.isArray(dua.category)
                              ? dua.category
                              : [dua.category].filter(Boolean)
                            ).join(", ")}
                            <span className="mx-1.5">·</span>
                            {Math.max(1, Number(repeatCount) || 1)} readings
                          </p>
                        </div>
                      </div>

                      {completed && (
                        <span className="flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-[10px] font-bold tracking-wide text-blue-800">
                          <CheckCircle2 size={13} />
                          Completed
                        </span>
                      )}
                    </div>

                    {/* Main Content */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_125px] sm:items-center">
                      {/* Arabic and Translation */}
                      <div className="min-w-0">
                        {/* Arabic Dua */}
                        <div className="rounded-xl border border-[#eee4cf] bg-gradient-to-br from-[#fcfaf5] to-[#f8f3e8] px-4 py-5 sm:px-5 sm:py-6">
                          <p
                            dir="rtl"
                            lang="ar"
                            className="text-right font-serif text-[23px] leading-[2.15] text-[#214d78] sm:text-[27px] sm:leading-[2.1]"
                          >
                            {dua.arabic}
                          </p>
                        </div>

                        {/* Translation */}
                        {showTranslations && dua.translation && (
                          <div className="mt-3 rounded-xl border border-[#e8ddc5] border-l-[3px] border-l-[#b99a58] bg-[#fbf9f3] px-4 py-3.5">
                            <p className="text-sm leading-7 text-[#625947]">
                              {dua.translation}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Tasbeeh Counter */}
                      <div className="flex flex-row items-center justify-center gap-4 rounded-xl border border-[#eee4cf] bg-[#f8f5ed] p-3 sm:flex-col sm:gap-2.5 sm:py-5">
                        <div className="text-center">
                          <span className="block text-[10px] font-bold tracking-[0.2em] text-[#987638]">
                            TASBEEH
                          </span>

                          <span className="mt-1 block text-[10px] text-[#a38b5e]">
                            Tap to count
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCount(dua)}
                          disabled={completed}
                          aria-label={`Count reading ${count} of ${repeatCount} for ${dua.title || `Dua ${dua.id}`}`}
                          className={`relative flex h-[82px] w-[82px] shrink-0 flex-col items-center justify-center rounded-full border-[4px] border-[#d8b65d] shadow-[0_5px_16px_rgba(20,55,92,0.16)] transition-all duration-200 active:scale-95 sm:h-[96px] sm:w-[96px] ${
                            completed
                              ? "cursor-not-allowed bg-blue-800 text-white"
                              : "bg-gradient-to-br from-[#2d6594] to-[#102844] text-white hover:scale-105 hover:shadow-[0_7px_20px_rgba(20,55,92,0.25)]"
                          }`}
                        >
                          {completed ? (
                            <CheckCircle2 size={30} />
                          ) : (
                            <span className="text-3xl font-bold tabular-nums">
                              {count.toString().padStart(2, "0")}
                            </span>
                          )}

                          <span className="mt-0.5 text-[9px] font-bold tracking-widest">
                            {completed ? "DONE" : "TAP"}
                          </span>
                        </button>

                        <span className="text-xs font-bold tabular-nums text-[#8b6b32]">
                          {count} / {repeatCount}
                        </span>
                      </div>
                    </div>

                    {/* Progress Section */}
                    <div className="mt-5 border-t border-[#eee6d5] pt-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-[#214d78]">
                          <Activity size={14} className="text-[#987638]" />
                          Reading Progress
                        </span>

                        <span className="text-xs font-bold tabular-nums text-[#987638]">
                          {count} / {repeatCount}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#eee6d5]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            completed
                              ? "bg-blue-600"
                              : "bg-gradient-to-r from-[#b18b45] to-[#d8b65d]"
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      {/* Actions */}
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => copyDua(dua)}
                          className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-[#c9b783] bg-[#fffdf8] px-3.5 py-2 text-xs font-semibold text-[#294e72] shadow-sm transition-all duration-200 hover:border-[#a98745] hover:bg-[#f5eedc] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c5a45e]/20 active:scale-[0.97]"
                        >
                          {copiedId === dua.id ? (
                            <Check size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                          {copiedId === dua.id ? "Copied" : "Copy Dua"}
                        </button>

                        {!completed ? (
                          <>
                            <button
                              type="button"
                              onClick={() => undoCount(dua)}
                              disabled={count === 0}
                              className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-[#ded3ba] bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#526f8d] transition-all duration-200 hover:border-[#bda66f] hover:bg-[#f5f0e5] hover:text-[#294e72] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c5a45e]/20 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <RotateCcw size={13} />
                              Undo
                            </button>

                            <button
                              type="button"
                              onClick={() => resetCount(dua)}
                              disabled={count === 0}
                              className="inline-flex min-h-9 items-center justify-center rounded-lg border border-[#ded3ba] bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#526f8d] transition-all duration-200 hover:border-[#bda66f] hover:bg-[#f5f0e5] hover:text-[#294e72] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c5a45e]/20 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Reset
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => enableAgain(dua)}
                            className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-[#244b73] bg-gradient-to-b from-[#285783] to-[#173858] px-3.5 py-2 text-xs font-semibold text-[#f8e9bd] shadow-sm transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#c5a45e]/20 active:scale-[0.97]"
                          >
                            <RotateCcw size={13} />
                            Enable Again
                          </button>
                        )}
                      </div>

                      {completed && (
                        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-blue-800">
                          <CheckCircle2 size={14} />
                          Alhamdulillah! Completed. Highlight remains for one
                          hour.
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

            {filteredDuas.length === 0 && (
              <p className="rounded-xl border border-[#dfcfad] bg-white py-10 text-center text-sm text-[#8b7955]">
                No duas found. Try another search.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
