import "./RamadanCalendar.css";
import { useEffect, useState, useId } from "react";
import { X, Sun, Moon, Star, Download } from "lucide-react";

//get ramadan dates
const getRamadanDates = (timezone, monthOffset = 0) => {
  const currentDate = new Date();

  const localDateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone || "UTC",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(currentDate);

  const year = Number(
    localDateParts.find((part) => part.type === "year").value,
  );

  const month = Number(
    localDateParts.find((part) => part.type === "month").value,
  );

  const day = Number(localDateParts.find((part) => part.type === "day").value);

  const start = new Date(Date.UTC(year, month - 1, day, 12));

  const formatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    timeZone: timezone || "UTC",
    day: "numeric",
    month: "numeric",
  });

  const parts = formatter.formatToParts(start);

  const hijriDay = Number(parts.find((part) => part.type === "day").value);

  start.setUTCDate(start.getUTCDate() - hijriDay + 1);
  const monthFormatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    timeZone: timezone || "UTC",
    day: "numeric",
    month: "numeric",
    year: "numeric",
  });

  for (let i = 0; i < Math.abs(monthOffset); i++) {
    if (monthOffset > 0) {
      const currentParts = monthFormatter.formatToParts(start);
      const currentMonth = currentParts.find(
        (part) => part.type === "month",
      ).value;
      const currentYear = currentParts.find(
        (part) => part.type === "year",
      ).value;

      do {
        start.setUTCDate(start.getUTCDate() + 1);
        const parts = monthFormatter.formatToParts(start);
        var newMonth = parts.find((part) => part.type === "month").value;
        var newYear = parts.find((part) => part.type === "year").value;
      } while (newMonth === currentMonth && newYear === currentYear);
    } else {
      start.setUTCDate(start.getUTCDate() - 1);

      while (
        Number(
          monthFormatter
            .formatToParts(start)
            .find((part) => part.type === "day").value,
        ) !== 1
      ) {
        start.setUTCDate(start.getUTCDate() - 1);
      }
    }
  }
  return start;
};

//get ramadan datelist
const getRamadanDateList = (startDate, timezone) => {
  if (!startDate) return [];

  const formatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    timeZone: timezone || "UTC",
    day: "numeric",
    month: "numeric",
  });

  const startParts = formatter.formatToParts(startDate);

  const startMonth = Number(
    startParts.find((part) => part.type === "month").value,
  );

  const dates = [];

  for (let i = 0; i < 30; i++) {
    const date = new Date(startDate);
    date.setUTCDate(startDate.getUTCDate() + i);

    const parts = formatter.formatToParts(date);

    const month = Number(parts.find((part) => part.type === "month").value);

    if (month !== startMonth) break;

    dates.push(date);
  }

  return dates;
};

const getDateLabels = (dateString) => {
  const [day, month, year] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12));

  // Islamic (Hijri) date
  const hijriParts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    day: "numeric",
    month: "numeric",
    timeZone: "UTC",
  }).formatToParts(date);

  const hijriDay = hijriParts.find((part) => part.type === "day").value;

  const hijriMonth = Number(
    hijriParts.find((part) => part.type === "month").value,
  );

  const hijriMonths = [
    "محرم",
    "صفر",
    "ربيع الأول",
    "ربيع الثاني",
    "جمادى الأول",
    "جمادى الآخر",
    "رجب",
    "شعبان",
    "رمضان المبارك",
    "شوال",
    "ذو القعدة",
    "ذو الحجة",
  ];

  // Afghan Shamsi date
  const shamsiParts = new Intl.DateTimeFormat("en-u-ca-persian", {
    day: "numeric",
    month: "numeric",
    timeZone: "UTC",
  }).formatToParts(date);

  const shamsiDay = shamsiParts.find((part) => part.type === "day").value;

  const shamsiMonth = Number(
    shamsiParts.find((part) => part.type === "month").value,
  );

  const shamsiMonths = [
    "حمل",
    "ثور",
    "جوزا",
    "سرطان",
    "اسد",
    "سنبله",
    "میزان",
    "عقرب",
    "قوس",
    "جدی",
    "دلو",
    "حوت",
  ];

  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "UTC",
  }).format(date);

  // Gregorian date in English
  const miladiDay = String(day).padStart(2, "0");

  const miladiMonth = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(date);

  return {
    weekday,
    hijri: `${hijriDay} ${hijriMonths[hijriMonth - 1]}`,
    shamsi: `${shamsiDay} ${shamsiMonths[shamsiMonth - 1]}`,
    miladi: `${miladiMonth}-${miladiDay}`,
  };
};

const formatPrayerTime = (time) => {
  if (!time) return "";

  const [hour, minute] = time.split(" ")[0].split(":").map(Number);

  const period = hour >= 12 ? "PM" : "AM";
  const formattedHour = hour % 12 || 12;

  return `${formattedHour}:${String(minute).padStart(2, "0")} ${period}`;
};

// A true lunar-phase graphic: illumination follows the selected Qamari day.

const MoonPhase = ({ day = 1, latitude = 40 }) => {
  const maskId = useId().replace(/:/g, "");

  const cycle = 29.53059;
  const radius = 20;

  // Normalize the selected Qamari day
  const lunarDay = Math.max(1, Math.min(30, Number(day) || 1));

  // Approximate lunar phase
  const phase = (lunarDay - 1) / cycle;

  // Percentage of illuminated moon
  const illumination = (1 - Math.cos(2 * Math.PI * phase)) / 2;

  // Shadow moves in opposite directions during waxing and waning
  const shadowOffset = (phase < 0.5 ? -1 : 1) * 2 * radius * illumination;

  return (
    <div className="flex items-center justify-center">
      <svg
        viewBox="0 0 48 48"
        className="h-15 w-15 sm:h-18 sm:w-18"
        role="img"
        aria-label={`Moon phase for Qamari day ${lunarDay}`}
        style={{
          filter:
            illumination > 0.9
              ? "drop-shadow(0 0 5px #fff4c5) drop-shadow(0 0 12px rgba(244,215,126,.85))"
              : "drop-shadow(0 0 7px rgba(244,215,126,.35))",
        }}
      >
        <defs>
          {/* Golden moon surface */}
          <radialGradient id={`moon-gradient-${maskId}`}>
            <stop offset="0%" stopColor="#fffdf0" />
            <stop offset="65%" stopColor="#f9edc7" />
            <stop offset="100%" stopColor="#e8ce89" />
          </radialGradient>

          {/* Dynamic shadow mask */}
          <mask
            id={`moon-mask-${maskId}`}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="48"
            height="48"
          >
            <rect x="0" y="0" width="48" height="48" fill="black" />

            {/* Complete moon disk */}
            <circle cx="24" cy="24" r={radius} fill="white" />

            {/* Moving dark side */}
            <circle cx={24 + shadowOffset} cy="24" r={radius} fill="black" />
          </mask>
        </defs>

        {/* Illuminated moon */}
        <g transform={latitude < 0 ? "translate(48 0) scale(-1 1)" : undefined}>
          <circle
            cx="24"
            cy="24"
            r={radius}
            fill={`url(#moon-gradient-${maskId})`}
            mask={`url(#moon-mask-${maskId})`}
          />
        </g>
      </svg>
    </div>
  );
};

const RamadanCalendar = ({
  onClose,
  coordinates,
  timezone,
  calculationMethod,
  asrMethod,
  currentCity,
}) => {
  const [selectedRamadanDay, setSelectedRamadanDay] = useState(1);
  const [selectedMonthOffset, setSelectedMonthOffset] = useState(0);
  const [ramadanSchedule, setRamadanSchedule] = useState([]);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarError, setCalendarError] = useState("");
  const [ramadanStartDate, setRamadanStartDate] = useState(null);
  const ramadanDates = getRamadanDateList(ramadanStartDate, timezone);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadRamadanSchedule = async () => {
      if (
        !coordinates?.latitude ||
        !coordinates?.longitude ||
        !ramadanStartDate
      ) {
        setRamadanSchedule([]);
        return;
      }

      try {
        setCalendarLoading(true);
        setCalendarError("");

        const dates = getRamadanDateList(ramadanStartDate, timezone);

        const months = [
          ...new Set(
            dates.map(
              (date) => `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}`,
            ),
          ),
        ];

        const results = await Promise.all(
          months.map(async (monthKey) => {
            const [year, month] = monthKey.split("-");

            const response = await fetch(
              `${import.meta.env.VITE_API_URL}/api/prayer-times/calendar?latitude=${coordinates.latitude}&longitude=${coordinates.longitude}&year=${year}&month=${month}&method=${calculationMethod}&school=${asrMethod}`,
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
              throw new Error(
                result.message || "Unable to load Ramadan times.",
              );
            }

            return result.data;
          }),
        );

        const allDays = results.flat();

        const schedule = dates.map((date, index) => {
          const day = String(date.getUTCDate()).padStart(2, "0");
          const month = String(date.getUTCMonth() + 1).padStart(2, "0");
          const year = date.getUTCFullYear();
          const dateKey = `${day}-${month}-${year}`;

          const prayerDay = allDays.find(
            (item) => item.date.gregorian.date === dateKey,
          );

          return {
            day: index + 1,
            date: dateKey,
            sehri: prayerDay?.timings?.Fajr,
            iftar: prayerDay?.timings?.Maghrib,
          };
        });

        setRamadanSchedule(schedule);
      } catch (error) {
        setCalendarError(error.message);
      } finally {
        setCalendarLoading(false);
      }
    };

    loadRamadanSchedule();
  }, [coordinates, ramadanStartDate, timezone, calculationMethod, asrMethod]);

  useEffect(() => {
    const startDate = getRamadanDates(timezone, selectedMonthOffset);
    setRamadanStartDate(startDate);
  }, [timezone, selectedMonthOffset]);

  useEffect(() => {
    if (!ramadanStartDate) return;

    const hijriFormatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
      timeZone: timezone || "UTC",
      day: "numeric",
      month: "numeric",
      year: "numeric",
    });

    const todayParts = hijriFormatter.formatToParts(new Date());
    const displayedMonthParts = hijriFormatter.formatToParts(ramadanStartDate);

    const getPart = (parts, type) =>
      Number(parts.find((part) => part.type === type).value);

    const todayMonth = getPart(todayParts, "month");
    const todayYear = getPart(todayParts, "year");
    const displayedMonth = getPart(displayedMonthParts, "month");
    const displayedYear = getPart(displayedMonthParts, "year");

    // On the current Hijri month, select today's Hijri day automatically.
    // For another month, start at day 1. Clicking a calendar row still changes it.
    if (todayMonth === displayedMonth && todayYear === displayedYear) {
      setSelectedRamadanDay(getPart(todayParts, "day"));
    } else {
      setSelectedRamadanDay(1);
    }
  }, [ramadanStartDate, timezone]);

  const hijriParts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  }).formatToParts(ramadanStartDate || new Date());
  const hijriYear = hijriParts.find((part) => part.type === "year").value;

  const hijriDay = Number(hijriParts.find((part) => part.type === "day").value);

  const hijriMonth = Number(
    hijriParts.find((part) => part.type === "month").value,
  );

  // Follow the selected calendar row. On the current Hijri month this is
  // initialized automatically to today's Hijri day by the effect above.
  const moonDay = Number(selectedRamadanDay);
  const hijriMonthNames = [
    "مُحَرَّم الحَرَام",
    "صَفَر المُظَفَّر",
    "رَبِيع الأَوَّل",
    "رَبِيع الآخِر",
    "جُمَادَى الأُولَى",
    "جُمَادَى الآخِرَة",
    "رَجَب المُرَجَّب",
    "شَعْبَان المُعَظَّم",
    "رَمَضَان المُبَارَك",
    "شَوَّال المُكَرَّم",
    "ذُو القَعْدَة",
    "ذُو الحِجَّة",
  ];

  const currentHijriMonthName = hijriMonthNames[hijriMonth - 1];
  const todayParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone || "UTC",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(new Date());

  const todayDateString = [
    todayParts.find((part) => part.type === "day").value,
    todayParts.find((part) => part.type === "month").value,
    todayParts.find((part) => part.type === "year").value,
  ].join("-");

  const todayLabels = getDateLabels(todayDateString);

  const hour = new Date().getHours();
  const isMorning = hour >= 5 && hour < 17;

  // Export the selected Hijri month as a one-page, traditional daily prayer timetable.
  const downloadCurrentMonthPdf = () => {
    const escapeHtml = (value) =>
      String(value ?? "").replace(
        /[&<>"']/g,
        (char) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[char],
      );

    if (!ramadanSchedule.length) return;

    const isRamadan = hijriMonth === 9;
    const title = `${currentHijriMonthName} ${hijriYear}`;
    const firstDate = ramadanSchedule[0]?.date;
    const lastDate = ramadanSchedule[ramadanSchedule.length - 1]?.date;
    const [firstDay, firstMonth, firstYear] = (firstDate || "")
      .split("-")
      .map(Number);
    const [lastDay, lastMonth, lastYear] = (lastDate || "")
      .split("-")
      .map(Number);
    const dateRange =
      firstDate && lastDate
        ? `${new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(firstYear, firstMonth - 1, firstDay, 12)))} – ${new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(lastYear, lastMonth - 1, lastDay, 12)))}`
        : "Monthly Fajr-Maghrib timetable";

    // Reserve enough vertical space for every day (including a 30-day month) on one A4 page.
    const rowHeightMm = Math.min(
      6.5,
      190 / Math.max(ramadanSchedule.length, 1),
    );
    const rows = ramadanSchedule
      .map((day, index) => {
        const labels = getDateLabels(day.date);
        const [d, m, y] = day.date.split("-").map(Number);

        const isFriday = new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay() === 5;
        const firstTimeLabel = isRamadan ? "Suhoor ends" : "Fajr";
        const secondTimeLabel = isRamadan ? "Iftar" : "Maghrib";
        return `<tr class="${isFriday ? "friday" : ""}" style="height:${rowHeightMm.toFixed(2)}mm">
        <td class="date-cell"><div class="date-stack"><strong class="date-qamari">${escapeHtml(labels.hijri)}</strong><div class="date-secondary"><span class="date-shamsi">${escapeHtml(labels.shamsi)}</span><span class="date-separator">·</span><span class="date-miladi">${escapeHtml(labels.miladi)}</span></div></div></td>
        <td class="weekday-cell">${escapeHtml(labels.weekday)}</td>
        <td class="time-cell first-time"><strong>${escapeHtml(day.sehri ? formatPrayerTime(day.sehri) : "—")}</strong></td>
        <td class="time-cell second-time"><strong>${escapeHtml(day.iftar ? formatPrayerTime(day.iftar) : "—")}</strong></td>
      </tr>`;
      })
      .join("");

    const printWindow = window.open("", "_blank", "width=1200,height=850");
    if (!printWindow) {
      setCalendarError("Please allow pop-ups to download the PDF calendar.");
      return;
    }

    printWindow.document.open();
    printWindow.document
      .write(`<!doctype html><html lang="en"><head><meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>${escapeHtml(title)} - Prayer Timetable</title>
     
<style>
  @page {
    size: A4 portrait;
    margin: 8mm;
  }

  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  html, body {
    margin: 0;
    padding: 0;
    background: #fff;
    font-family: Arial, Helvetica, sans-serif;
    color: #173553;
  }

  .sheet {
    width: 194mm;
    height: 281mm;
    max-height: 281mm;
    margin: 0 auto;
    overflow: hidden;
    border: 1mm solid #b99b5c;
    border-radius: 3mm;
    background: #fbfaf5;
    display: flex;
    flex-direction: column;
    position: relative;
  }

  /* MOSQUE PHOTO HEADER */
  .hero {
    height:  34mm;
    flex: 0 0 34mm;
    position: relative;
    isolation: isolate;
    overflow: hidden;
    text-align: center;
    padding: 3mm 10mm 3mm;
    color: #f7edcf;

    background-color: #071a35;
    background-image:
  linear-gradient(
    90deg,
    rgba(5, 19, 42, 0.42),
    rgba(8, 35, 68, 0.18),
    rgba(5, 19, 42, 0.42)
  ),
  url("/assets/mosque.png");

    background-size: cover;
    background-position: center 55%;
    background-repeat: no-repeat;

    border-bottom: 1mm double #c6aa6b;

    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .hero:before {
    content: "";
    position: absolute;
    inset: 2mm;
    border: 1px solid rgba(226, 202, 145, .58);
    border-radius: 2mm;
    pointer-events: none;
    z-index: 2;
  }

  .hero:after {
    content: "✧   ❖   ✧   ❖   ✧";
    position: absolute;
    left: 0;
    right: 0;
    bottom: 1.5mm;
    color: #e5ca83;
    font-size: 7pt;
    letter-spacing: 4px;
    opacity: .95;
    z-index: 2;
  }

  .brand-logo {
    position: absolute;
    right: 6mm;
    top: 8mm;
    width: 18mm;
    height: 15mm;
    object-fit: contain;
    background: transparent;
    border: 0;
    border-radius: 0;
    padding: 0;
    mix-blend-mode: normal;
    z-index: 3;
  }

  .crescent {
    font-size: 15pt;
    line-height: 1;
    color: #f4df9c;
    text-shadow: 0 0 12px rgba(255, 224, 142, .8);
  }

  .eyebrow {
    margin: .5mm 0;
    font-size: 6pt;
    font-weight: 700;
    letter-spacing: 2.5px;
    text-transform: uppercase;
    color: #f0dfb5;
  }

  h1 {
    margin: 0;
    color: #fff0c5;
    font-family: Georgia, "Times New Roman", serif;
    font-size: 19pt;
    font-weight: 600;
    line-height: 1.05;
    text-shadow: 0 2px 5px #020b18;
  }

  .year {
  display: block;
  width: 100%;
  margin: 1mm auto 0;
  text-align: center;
  font-family: Georgia, serif;
  font-size: 7pt;
  letter-spacing: 1px;
  color: #f2e5c6;
  line-height: 1.3;
  position: relative;
  z-index: 3;
}

  /* LOCATION AND DATE */
  .meta {
    height: 10mm;
    flex: 0 0 10mm;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1mm 5mm;
    color: #526a86;
  }

  .location {
    font-size: 8pt;
    font-weight: 700;
    color: #24486e;
  }

  .range {
    text-align: center;
    color: #8b744a;
    font-family: Georgia, serif;
    font-size: 7pt;
    line-height: 1.4;
  }

  .range strong {
    display: block;
    color: #274d73;
    font-size: 8pt;
    letter-spacing: .4px;
  }

  .legend {
    display: flex;
    flex-direction: column;
    gap: 1mm;
    font-size: 6pt;
    font-weight: 700;
    text-align: right;
  }

  .legend .first {
    color: #285b88;
  }

  .legend .second {
    color: #9a7135;
  }

  /* CALENDAR TABLE */
  .table-wrap {
    flex: 1;
    min-height: 0;
    padding: 0 3mm 2mm;
    overflow: hidden;
  }

  table {
    width: 100%;
    height: 100%;
    border-collapse: separate;
    border-spacing: 0;
    table-layout: fixed;
    border: 1px solid #c6b27e;
    border-radius: 2mm;
    overflow: hidden;
    background: #fffdf8;
  }

  thead {
    height: 7mm;
  }

 thead th {
  padding: 1.2mm 1mm;
  background: linear-gradient(180deg, #204f7d, #0b2546);
  color: #f5e8c5;
  border-right: 1px solid rgba(226, 202, 145, .35);
  font-size: 6.5pt;
  letter-spacing: .15px;
  text-transform: uppercase;
  text-align: center;
  vertical-align: middle;
  line-height: 1.25;
  white-space: normal;
  overflow-wrap: normal;
}

  thead th:first-child {
    border-radius: 1.5mm 0 0 0;
  }

  thead th:last-child {
    border-radius: 0 1.5mm 0 0;
    border-right: 0;
  }

  tbody tr {
    height: 5.8mm;
  }

  tbody td {
    padding: .25mm .8mm;
    border-bottom: .2mm solid #e2d8c0;
    border-right: .2mm solid #eee7d8;
    text-align: center;
    vertical-align: middle;
    font-size: 8pt;
    color: #294765;
    white-space: nowrap;
    line-height: 1.05;
  }

  tbody tr:nth-child(even) {
    background: #edf2f7;
  }

  tbody tr:nth-child(odd) {
    background: #fffdf7;
  }

  tbody tr:last-child td {
    border-bottom: 0;
  }

  /* DATE COLUMNS */
  td.date-cell {
    padding: .2mm .8mm;
  }

  .date-stack {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: .35mm;
    padding: .2mm .6mm;
  }

  .date-qamari {
    font-family: Georgia, serif;
    font-size: 8pt;
    line-height: 1.1;
    color: #173e68;
  }

  .date-secondary {
    display: flex;
    align-items: center;
    gap: 1.5mm;
    font-size: 5.5pt;
    line-height: 1;
    color: #6d8198;
  }

  .date-shamsi {
    color: #477ba8;
  }

  .date-separator {
    color: #b59b63;
  }

  .date-miladi {
    color: #98733d;
  }

  td.weekday-cell {
    color: #8c7957;
    font-size: 8pt;
    font-weight: 700;
  }

  td.time-cell strong {
    font-size: 8pt;
    font-weight: 700;
    letter-spacing: .2px;
  }

  .first-time {
    color: #225b89 !important;
  }

  .second-time {
    color: #966d32 !important;
  }

  /* NO TODAY HIGHLIGHT IN PDF */
  tr.friday:not(.today) td:first-child {
    border-left: 1mm solid #9bb1c8;
  }

  /* FOOTER */
  .footer {
    height: 6mm;
    flex: 0 0 6mm;
    display: flex;
    align-items: center;
    justify-content: center;
    border-top: 1px solid #d1bd8b;
    background: linear-gradient(90deg, #f6f1e5, #fffdf7, #f6f1e5);
    color: #927747;
    font-family: Georgia, serif;
    font-size: 6.5pt;
    font-style: italic;
    letter-spacing: .7px;
  }

  /* SCREEN PREVIEW */
  @media screen {
    body {
      padding: 8px;
      background: #e9edf2;
    }

    .sheet {
      box-shadow: 0 8px 28px rgba(5, 24, 48, .2);
    }
  }

  /* PDF PRINT */
  @media print {
    html, body {
      width: 194mm;
      height: 281mm;
      min-height: 281mm;
      max-height: 281mm;
      overflow: hidden;
    }

    .sheet {
      width: 194mm;
      height: 281mm;
      min-height: 281mm;
      max-height: 281mm;
      margin: 0;
      box-shadow: none;
      break-after: avoid;
      page-break-after: avoid;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .table-wrap {
      min-height: 0;
      overflow: hidden;
    }

    table {
      height: 100%;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    thead {
      display: table-header-group;
    }

    tbody tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
  }
</style>

      </head><body>
      <main class="sheet">
       

<header class="hero">
  <div class="hero-overlay"></div>

  <img
    class="brand-logo"
    src="/assets/logo.png"
    alt="Yadgar logo"
    onerror="this.style.display='none'"
  />

  <div class="hero-content">
    <div class="crescent">☾</div>

   
    <h1>${escapeHtml(currentHijriMonthName)}</h1>

    <div class="year">
  ${escapeHtml(hijriYear)} هجری قمری
</div>
 
    <p class="hero-subtitle">
      SUHOOR · IFTAR · TIME-TABLE
    </p>
  </div>
</header>


        <section class="meta"><div class="location">${escapeHtml(currentCity || "Prayer timetable")}</div><div class="range"><strong>${escapeHtml(title)}</strong>${escapeHtml(dateRange)}</div><div class="legend"><span class="second">${isRamadan ? "IFTAR" : "MAGHRIB"}</span></div></section>
        <section class="table-wrap"><table><colgroup><col style="width:69mm"/><col style="width:22mm"/><col style="width:45mm"/><col style="width:45mm"/></colgroup>
          <thead>
            <tr>
              <th>QAMARI · SHAMSI · GREGORIAN</th>
              <th>WEEKDAY</th>
              <th>${isRamadan ? "SUHOOR ENDS · FAJR" : "FAJR"}</th>
              <th>${isRamadan ? "IFTAR" : "MAGHRIB"}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody></table></section>
        <footer class="footer">www.yadgar.net</footer>
      </main>
      <script>window.onload=()=>{window.focus();setTimeout(()=>window.print(),400)};window.onafterprint=()=>window.close();</script>
      </body></html>`);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020907]/80 p-2 backdrop-blur-md sm:p-5">
      <div className="relative flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-[24px] border border-[#d9bd78]/80 bg-[#edf2f8] shadow-[0_28px_100px_rgba(0,0,0,0.65)] ring-1 ring-white/10 sm:rounded-[32px]">
        {/* Emerald palace header */}

        <header
          className="relative isolate shrink-0 overflow-hidden border-b border-[#c9aa67]/60 px-4 pb-7 pt-5 text-center sm:px-8 sm:pb-9 sm:pt-7 lg:px-12"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at 50% 15%, rgba(205,169,91,.18), transparent 45%), radial-gradient(ellipse at 10% 100%, rgba(39,91,151,.32), transparent 42%), linear-gradient(135deg,#061329 0%,#102d52 52%,#07182f 100%)",
          }}
        >
          {/* Subtle geometric texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg,transparent 0 24px,rgba(226,196,126,.5) 25px,transparent 26px 50px)",
            }}
          />

          {/* Elegant double frame */}
          <div className="pointer-events-none absolute inset-[7px] rounded-[18px] border border-[#d8bd78]/35 sm:inset-[12px] sm:rounded-[24px]" />
          <div className="pointer-events-none absolute inset-[12px] rounded-[14px] border border-white/[0.07] sm:inset-[18px] sm:rounded-[19px]" />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Ramadan calendar"
            className="absolute right-4 top-4 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-[#d8bd78]/60 bg-[#061329]/70 text-[#f4dfaa] shadow-lg transition hover:rotate-90 hover:bg-[#d8bd78]/15 sm:right-7 sm:top-6 sm:h-10 sm:w-10"
          >
            <X size={19} />
          </button>

          {/* Brand */}
          <div className="absolute left-4 top-4 z-20 flex h-10 w-[100px] items-center sm:left-8 sm:top-5 sm:h-[55px] sm:w-[150px] lg:left-12 lg:h-[65px] lg:w-[185px]">
            <img
              src="/assets/logo.png"
              alt="Yadgar"
              className="h-full w-full object-contain"
              onError={(event) => {
                event.currentTarget.style.visibility = "hidden";
              }}
            />
          </div>

          {/* Top greeting */}
          <div className="relative z-10 mx-auto mt-8 max-w-3xl sm:mt-7">
            <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#e6ce96] sm:text-[18px] sm:tracking-[0.48em]">
              {isMorning
                ? "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ"
                : "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ"}
            </p>
          </div>

          {/* Main month area */}
          <div className="relative z-10 mx-auto mt-5 flex max-w-4xl items-center justify-center gap-2 sm:mt-7 sm:gap-7 lg:gap-12">
            {/* Previous */}
            <button
              type="button"
              onClick={() => {
                setSelectedRamadanDay(1);
                setSelectedMonthOffset((prev) => prev - 1);
              }}
              className="z-20 shrink-0 rounded-full border border-[#c9aa67]/55 bg-white/[0.045] px-3 py-2 text-[10px] font-semibold text-[#f1e5c8] shadow-lg transition hover:border-[#e9cf8c] hover:bg-[#c9aa67]/15 sm:px-5 sm:py-2.5 sm:text-xs"
            >
              <span className="sm:hidden">←</span>
              <span className="hidden sm:inline">← Previous</span>
            </button>

            {/* Complete arch with title */}
            <div className="relative flex min-h-[125px] min-w-0 flex-1 max-w-[510px] items-center justify-center sm:min-h-[165px]">
              {/* Arch */}
              <div className="pointer-events-none absolute inset-x-[3%] bottom-0 top-0 rounded-t-[180px] border border-b-0 border-[#d2b36f]/55 bg-gradient-to-b from-[#d2b36f]/[0.10] via-[#ffffff]/[0.025] to-transparent shadow-[inset_0_0_35px_rgba(218,183,99,.07)]" />

              <div className="pointer-events-none absolute inset-x-[6%] bottom-0 top-[8px] rounded-t-[170px] border border-b-0 border-white/[0.10]" />

              <div className="relative z-10 flex min-w-0 items-center justify-center gap-3 px-2 sm:gap-5">
                {/* Moon */}
                <div className="shrink-0">
                  <MoonPhase day={moonDay} />
                  <h1 className="break-words font-serif text-[23px] font-bold leading-tight text-[#f6e5b5] drop-shadow-[0_3px_10px_rgba(0,0,0,.5)] sm:text-4xl lg:text-[43px]">
                    <span dir="rtl" className="inline-flex items-center gap-1">
                      <span>{selectedRamadanDay}</span>
                      <span className="text-[18px] mx-2 "> - </span>
                      <span>{currentHijriMonthName}</span>
                    </span>
                  </h1>
                </div>

                {/* Month and year */}
                <div className="min-w-0"></div>
              </div>
            </div>

            {/* Next */}
            <button
              type="button"
              onClick={() => {
                setSelectedRamadanDay(1);
                setSelectedMonthOffset((prev) => prev + 1);
              }}
              className="z-20 shrink-0 rounded-full border border-[#c9aa67]/55 bg-white/[0.045] px-3 py-2 text-[10px] font-semibold text-[#f1e5c8] shadow-lg transition hover:border-[#e9cf8c] hover:bg-[#c9aa67]/15 sm:px-5 sm:py-2.5 sm:text-xs"
            >
              <span className="sm:hidden">→</span>
              <span className="hidden sm:inline">Next →</span>
            </button>
          </div>

          {/* Bottom ornament */}

          <div className="relative z-10 mx-auto mt-4 flex justify-center items-center gap-3 sm:mt-9">
            <span className="text-[10px] text-[#a78743] mt-3">✦✦✦</span>

            <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-[#e6eaf0] sm:text-sm">
              <span>هجری قمری</span>
              <span className="tracking-[0.18em]">{hijriYear}</span>
            </div>

            <span className="text-[10px] text-[#a78743] mt-3">✦✦✦</span>
          </div>

          {hijriMonth === 9 && (
            <p className="relative z-10 mt-3 px-2 text-[9px] font-medium tracking-[0.12em] text-[#e5edf7] sm:text-xs sm:tracking-[0.24em]">
              May this holy month bring peace and blessings
            </p>
          )}
        </header>

        {/* Calendar body */}
        <main
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#edf2f8] p-3 sm:p-6"
          style={{
            backgroundImage:
              "radial-gradient(rgba(168,132,62,.10) .7px, transparent .7px)",
            backgroundSize: "13px 13px",
          }}
        >
          <section className="mx-auto mb-5 max-w-3xl text-center sm:mb-7">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#b9a16a]/55 bg-white/75 px-4 py-1.5 shadow-[0_3px_12px_rgba(31,61,94,.08)]">
                <span className="text-[10px] text-[#a78743]">✦</span>
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#526b89]">
                  Daily Iftar & Suhoor schedule
                </span>
                <span className="text-[10px] text-[#a78743]">✦</span>
              </div>
              <button
                type="button"
                onClick={downloadCurrentMonthPdf}
                disabled={calendarLoading || ramadanSchedule.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#b9a16a] bg-gradient-to-r from-[#102f57] via-[#1d4d7e] to-[#0b2446] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#f5e6bd] shadow-[inset_0_1px_0_rgba(255,255,255,.22),0_5px_14px_rgba(10,35,67,.22)] transition hover:-translate-y-0.5 hover:border-[#e3ce96] hover:shadow-[0_0_16px_rgba(185,161,106,.35)] disabled:cursor-not-allowed disabled:opacity-45 sm:text-xs"
              >
                <Download size={14} /> Download PDF
              </button>
            </div>
            {currentCity && (
              <p className="mt-3 text-sm font-semibold tracking-wide text-[#3d5878] sm:text-base">
                {currentCity}
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              <span className="rounded-full border border-[#294b68]/15 bg-white/75 px-3 py-1.5 text-xs font-bold text-[#24445d] shadow-sm">
                {todayLabels.hijri}
              </span>
              <span className="rounded-full border border-[#477ba8]/20 bg-white/75 px-3 py-1.5 text-xs font-bold text-[#356b9a] shadow-sm">
                {todayLabels.shamsi}
              </span>
              <span className="rounded-full border border-[#98733d]/20 bg-white/75 px-3 py-1.5 text-xs font-bold text-[#8b7046] shadow-sm">
                {todayLabels.miladi}
              </span>
            </div>
          </section>

          {calendarError && (
            <div className="mx-auto mb-4 max-w-3xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700">
              {calendarError}
            </div>
          )}
          {calendarLoading && (
            <div className="mx-auto mb-4 flex max-w-3xl items-center justify-center gap-3 rounded-xl border border-[#c2d1e3] bg-white/70 px-4 py-4 text-sm text-[#45617f]">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#b9a16a] border-t-transparent" />
              Loading prayer times…
            </div>
          )}

          <section className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-[#b9a16a] bg-[#fffefa]/90 shadow-[0_12px_32px_rgba(58,45,20,.12)] ring-1 ring-white/70">
            <div className="grid grid-cols-[1.55fr_1fr_1fr] items-center bg-gradient-to-r from-[#071a35] via-[#153f75] to-[#0b2850] px-2 py-3 text-center text-[10px] font-bold uppercase tracking-[0.08em] text-[#f1dda0] sm:px-5 sm:py-4 sm:text-sm sm:tracking-[0.13em]">
              <div className="text-left pl-1 sm:pl-3">
                <div className="font-serif text-xs sm:text-base">
                  {currentHijriMonthName}
                </div>
                <div className="mt-1 text-[8px] font-medium normal-case tracking-normal text-[#d8c99f]/80 sm:text-[10px]">
                  Hijri · Shamsi · Miladi
                </div>
              </div>
              <div className="flex flex-col items-center justify-center gap-1">
                <Sun size={15} className="text-[#e7c879]" />
                <span>{hijriMonth === 9 ? "سحور" : "فجر"}</span>
                <span className="text-[8px] font-medium normal-case tracking-normal text-[#d8c99f]/75 sm:text-[10px]">
                  Suhoor
                </span>
              </div>
              <div className="flex flex-col items-center justify-center gap-1">
                <Moon size={15} className="text-[#e7c879]" />
                <span>{hijriMonth === 9 ? "افطار" : "مغرب"}</span>
                <span className="text-[8px] font-medium normal-case tracking-normal text-[#d8c99f]/75 sm:text-[10px]">
                  Iftar
                </span>
              </div>
            </div>

            <div className="divide-y divide-[#c2d1e3]/65">
              {ramadanSchedule.map((ramadanDay, index) => {
                const labels = getDateLabels(ramadanDay.date);
                const isToday = ramadanDay.date === todayDateString;
                const isSelected = selectedRamadanDay === index + 1;
                return (
                  <button
                    type="button"
                    key={ramadanDay.date}
                    onClick={() => setSelectedRamadanDay(index + 1)}
                    aria-pressed={isSelected}
                    className={`grid w-full grid-cols-[1.55fr_1fr_1fr] items-center px-2 py-3 text-center transition-all duration-200 sm:px-5 sm:py-4 ${
                      isToday
                        ? "bg-gradient-to-r from-[#e1eaf6] via-[#fffdf5] to-[#e1eaf6] shadow-[inset_0_0_0_2px_rgba(184,146,67,.55)]"
                        : isSelected
                          ? "bg-[#eaf0f8]"
                          : index % 2 === 0
                            ? "bg-[#fffefa] hover:bg-[#f1f5fb]"
                            : "bg-[#e8eef6] hover:bg-[#dce7f3]"
                    }`}
                  >
                    <div className="min-w-0 px-1 text-left">
                      <div className="flex items-center gap-2 sm:gap-2.5">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-bold sm:h-7 sm:w-7 sm:text-[10px] ${isToday ? "bg-[#173f70] text-[#f2dfaa]" : "bg-[#dce5f0] text-[#38516d]"}`}
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-[10px] font-extrabold leading-tight text-[#173f70] sm:text-[12px]">
                            {labels.weekday} · {labels.hijri}
                          </div>
                          <div className="mt-1 flex items-center gap-2 pl-0.5 text-[8px] font-semibold leading-tight sm:text-[9px]">
                            <span className="text-[#477ba8]">
                              {labels.shamsi}
                            </span>
                            <span className="text-[#b59b63]">·</span>
                            <span className="text-[#98733d]">
                              {labels.miladi}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="whitespace-nowrap font-semibold tabular-nums text-[11px] text-[#173f70] sm:text-sm">
                      {ramadanDay.sehri
                        ? formatPrayerTime(ramadanDay.sehri)
                        : "--:--"}
                    </div>
                    <div className="whitespace-nowrap font-semibold tabular-nums text-[11px] text-[#98733d] sm:text-sm">
                      {ramadanDay.iftar
                        ? formatPrayerTime(ramadanDay.iftar)
                        : "--:--"}
                    </div>
                  </button>
                );
              })}
              {!calendarLoading &&
                !calendarError &&
                ramadanSchedule.length === 0 && (
                  <div className="px-4 py-10 text-center text-sm text-[#81704d]">
                    Prayer schedule will appear here when location is available.
                  </div>
                )}
            </div>
          </section>

          {hijriMonth === 9 && (
            <p className="mx-auto mt-6 max-w-3xl text-center font-serif text-sm italic text-[#365a83]">
              ✧ May Allah accept your fasting and prayers ✧
            </p>
          )}
          <div className="mx-auto mt-5 flex max-w-xs items-center justify-center gap-3 text-[9px] uppercase tracking-[0.2em] text-[#7187a3]/80">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#b9a16a]" />
            <span>Ramadan Kareem</span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#b9a16a]" />
          </div>
        </main>
      </div>
    </div>
  );
};

export default RamadanCalendar;
