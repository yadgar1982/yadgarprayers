
import { useState } from "react";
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
} from "lucide-react";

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
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  // Static logo stored in the Vite public/assets folder.
  const logo = "/assets/logo.png";

  const filteredBooks = books.filter((book) => {
    const matchesCategory =
      activeCategory === "All" || book.category === activeCategory;

    const matchesSearch =
      `${book.title} ${book.author} ${book.description}`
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
  return <QuranReader onBack={() => setShowQuranReader(false)} />;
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
        <div className="pointer-events-none absolute inset-0 opacity-[0.13]" aria-hidden="true">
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
            <BookOpen size={28} strokeWidth={1.5} className="text-[#f0d89e]" />
          </div>
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.32em] text-[#e8c879] sm:text-xs">
            Yadgar · Islamic Library
          </p>
          <h2 className="font-serif text-[2rem] font-semibold leading-[1.12] text-[#fff8e8] sm:text-5xl">
            A place for knowledge,
            <span className="mt-1 block text-[#e8c879]">reflection & growth</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#e2eaf0] sm:text-base">
            Explore the Holy Quran, Hadith, supplications, and the life of the Prophet ﷺ.
            Read with purpose and grow through beneficial knowledge.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[10px] font-medium tracking-wide text-[#f5e8c9] sm:gap-3 sm:text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5"><BookMarked size={13} /> Sacred knowledge</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5"><Sparkles size={13} /> Daily reflection</span>
          </div>
        </div>
      </header>

      <div className="p-4 sm:p-7 lg:p-9">

        {/* SEARCH */}
        <div className="mx-auto mb-8 max-w-3xl">
          <label className="relative block">
            <span className="sr-only">Search books, authors, or topics</span>
            <Search size={19} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8b7955]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search books, authors, or topics..."
              className="h-12 w-full rounded-2xl border border-[#d9cba9] bg-white px-4 py-3.5 pl-12 pr-4 text-sm text-[#183b5b] shadow-[0_4px_16px_rgba(25,52,77,0.05)] outline-none transition placeholder:text-[#a79b83] focus:border-[#b89a5c] focus:ring-4 focus:ring-[#c5a45e]/10"
            />
          </label>
        </div>

        {/* FEATURED QURAN */}
        {featuredQuran && (
          <section className="group relative mb-9 overflow-hidden rounded-[24px] border border-[#c8aa68]/65 bg-gradient-to-br from-[#102f50] via-[#173f63] to-[#0d2946] p-5 shadow-[0_12px_30px_rgba(17,48,77,0.16)] sm:p-8">
            <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border border-[#e8c879]/20 [box-shadow:0_0_0_22px_rgba(232,200,121,0.05),0_0_0_44px_rgba(232,200,121,0.04)]" />
            <div className="pointer-events-none absolute inset-y-0 right-1/3 hidden w-px bg-gradient-to-b from-transparent via-[#e8c879]/15 to-transparent sm:block" />

            <div className="relative z-10 grid grid-cols-1 items-center gap-6 sm:grid-cols-[1fr_auto] sm:gap-10">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#e8c879]/40 bg-[#e8c879]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#f0d89e]">
                  <Sparkles size={13} /> Featured collection
                </span>
                <h3 className="mt-4 font-serif text-2xl font-semibold text-[#fff7e6] sm:text-3xl">
                  The Holy Quran
                </h3>
                <p dir="rtl" lang="ar" className="mt-2 font-serif text-3xl leading-relaxed text-[#e8c879] sm:text-4xl">
                  القرآن الكريم
                </p>
                <p className="mt-3 max-w-lg text-sm leading-6 text-[#e0e8ed]">
                  Begin your journey with the Book of Allah. Read, reflect, and continue your daily recitation.
                </p>
                <button
                  type="button"
                  onClick={() => setShowQuranReader(true)}
                  className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#f0d89e] bg-gradient-to-b from-[#f4dfa9] to-[#d9b96f] px-5 py-3 text-sm font-bold text-[#173b5a] shadow-[0_5px_14px_rgba(0,0,0,0.16)] transition duration-200 hover:-translate-y-0.5 hover:from-[#fff0c7] hover:to-[#e8c879] hover:shadow-lg active:translate-y-0"
                >
                  <BookOpen size={17} /> Explore Quran <ArrowRight size={16} />
                </button>
              </div>

              <div className="mx-auto hidden sm:block">
                <div className="relative flex h-48 w-36 rotate-2 items-center justify-center rounded-xl border-2 border-[#d8b65d] bg-gradient-to-br from-[#0b2945] to-[#1c5274] p-2 shadow-[0_18px_35px_rgba(0,0,0,0.28)] transition duration-500 group-hover:rotate-0 group-hover:scale-[1.03]">
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-[#d8b65d]/70">
                    <span className="text-3xl text-[#e8c879]">۞</span>
                    <span className="mt-2 font-serif text-xl text-[#fff4d7]">القرآن</span>
                    <span className="mt-2 text-[8px] font-semibold tracking-[0.2em] text-[#e8c879]">AL-QURAN</span>
                    <span className="mt-2 text-2xl text-[#e8c879]">۞</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* READING PROMPTS */}
        <section className="mb-9 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="group flex items-center gap-4 rounded-2xl border border-[#e4d8bd] bg-white/85 p-4 shadow-[0_3px_12px_rgba(31,53,72,0.04)] transition duration-300 hover:-translate-y-0.5 hover:border-[#c5a45e]/70 hover:shadow-md">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#d8c69d]/60 bg-[#edf2f5] text-[#214b70] transition group-hover:bg-[#e4edf3]">
              <BookOpen size={22} strokeWidth={1.7} />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif text-base font-bold text-[#193e60]">Continue Reading</h3>
              <p className="mt-1 text-xs leading-5 text-[#887957]">Return to your saved reading place.</p>
            </div>
            <ChevronRight size={18} className="ml-auto shrink-0 text-[#b49a62]" />
          </div>

          <div className="group flex items-center gap-4 rounded-2xl border border-[#e4d8bd] bg-white/85 p-4 shadow-[0_3px_12px_rgba(31,53,72,0.04)] transition duration-300 hover:-translate-y-0.5 hover:border-[#c5a45e]/70 hover:shadow-md">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#d8c69d]/60 bg-[#f6f0e2] text-[#9a783e] transition group-hover:bg-[#f1e8d3]">
              <Bookmark size={22} strokeWidth={1.7} />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif text-base font-bold text-[#193e60]">Daily Recitation</h3>
              <p className="mt-1 text-xs leading-5 text-[#887957]">Make a little time for Quran every day.</p>
            </div>
            <ChevronRight size={18} className="ml-auto shrink-0 text-[#b49a62]" />
          </div>
        </section>

        {/* LIBRARY HEADING */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#a18145]">Discover & learn</p>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-[#183b5b] sm:text-3xl">Explore the Library</h3>
            <p className="mt-1 text-xs text-[#8b7955]">A thoughtful collection for your journey of learning.</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#dfd2b5] bg-white/80 px-3 py-2 text-xs font-semibold text-[#355674]">
            <LibraryBig size={14} className="text-[#a18145]" />
            {filteredBooks.length} {filteredBooks.length === 1 ? "book" : "books"}
          </span>
        </div>

        {/* CATEGORY FILTERS */}
        <nav aria-label="Filter library by category" className="mb-7 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]">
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
                className="group overflow-hidden rounded-[20px] border border-[#e4d8bd] bg-white shadow-[0_4px_16px_rgba(39,53,68,0.055)] transition duration-300 hover:-translate-y-1 hover:border-[#c5a45e]/80 hover:shadow-[0_14px_30px_rgba(25,55,82,0.13)]"
              >
                {/* BOOK COVER */}
                <div className={`relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br sm:h-52 ${
                  book.cover === "quran"
                    ? "from-[#285783] to-[#102e4b]"
                    : book.cover === "hadith"
                      ? "from-[#8a7044] to-[#49391f]"
                      : book.cover === "duas"
                        ? "from-[#397080] to-[#183d50]"
                        : "from-[#74617d] to-[#342b50]"
                }`}>
                  <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full border border-[#f1d99d]/20 [box-shadow:0_0_0_16px_rgba(241,217,157,0.05),0_0_0_32px_rgba(241,217,157,0.035)]" />
                  <div className="absolute inset-[9px] rounded-[14px] border border-[#e8c879]/35" />
                  <div className="relative flex h-[82%] w-[70%] flex-col items-center justify-center rounded-lg border border-[#e8c879]/55 bg-black/10 px-3 text-center shadow-[inset_0_1px_12px_rgba(0,0,0,0.12)] transition duration-500 group-hover:scale-[1.035]">
                    <span className="mb-2 text-2xl text-[#e8c879]">۞</span>
                    <BookOpen size={25} strokeWidth={1.5} className="mb-2 text-[#f0d89e]" />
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
                      Explore <ArrowRight size={14} className="transition group-hover:translate-x-1" />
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
            <h4 className="font-serif text-lg font-bold text-[#183b5b]">No books found</h4>
            <p className="mt-2 text-sm text-[#8b7955]">Try another title, author, or category.</p>
            <button
              type="button"
              onClick={() => { setSearch(""); setActiveCategory("All"); }}
              className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl border border-[#c5a45e] bg-[#f8f2e5] px-4 py-2 text-xs font-bold text-[#244d72] transition hover:bg-[#efe4ca]"
            >
              Clear filters
            </button>
          </div>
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
