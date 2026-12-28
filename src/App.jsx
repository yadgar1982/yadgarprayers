import { useEffect, useState, useRef } from "react";

import {
  Settings,
  Trash2,
  Play,
  Square,
  MapPin,
  CalendarDays,
  BookOpenText,
  BookMarked,
  Compass,
  Navigation,
  Moon,
  Sunrise,
  Sun,
  Sunset,
  CloudSun,
} from "lucide-react";
import QiblaCompass from "./components/QiblaCompass";
import RamadanCalendar from "./components/RamadanCalender";
import PreAdhanScreen from "./components/PreAdhanScreen";
import Duas from "./components/Duas";
import IslamicLibrary from "./components/IslamicLibrary";

const APIURL = import.meta.env.VITE_API_URL;

// Calendar date helper using Afghan Dari month names

const getCalendarDates = (selectedTimezone) => {
  const today = new Date();

  // Afghan Dari Solar Hijri month names
  const solarMonths = [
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

  // Islamic Lunar Hijri month names

  const lunarMonths = [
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

  const solarParts = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", {
    timeZone: selectedTimezone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(today);

  const lunarParts = new Intl.DateTimeFormat(
    "en-u-ca-islamic-umalqura-nu-latn",
    {
      timeZone: selectedTimezone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
    },
  ).formatToParts(today);

  const getPart = (parts, type) =>
    Number(parts.find((part) => part.type === type).value);

  const solarDay = getPart(solarParts, "day");
  const solarMonth = getPart(solarParts, "month");
  const solarYear = getPart(solarParts, "year");

  const lunarDay = getPart(lunarParts, "day");
  const lunarMonth = getPart(lunarParts, "month");
  const lunarYear = getPart(lunarParts, "year");

  // const gregorianDate = new Intl.DateTimeFormat("en-GB", {
  //   day: "numeric",
  //   month: "long",
  //   year: "numeric",
  // }).format(today);

  return {
    solar: {
      day: solarDay,
      month: solarMonths[solarMonth - 1],
      year: solarYear,
    },
    lunar: {
      day: String(lunarDay).padStart(2, "0"),
      month: lunarMonths[lunarMonth - 1],
      year: lunarYear,
    },
    gregorian: new Intl.DateTimeFormat("en-GB", {
      timeZone: selectedTimezone,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
      .format(today)
      .replaceAll("/", "-"),
  };
};

const getQamariMonthCalendar = (currentTime, selectedTimezone) => {
  const islamicFormatter = new Intl.DateTimeFormat(
    "en-u-ca-islamic-umalqura-nu-latn",
    {
      timeZone: selectedTimezone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
    },
  );
  const gregorianFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: selectedTimezone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
  const solarFormatter = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", {
    timeZone: selectedTimezone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
  const parts = (formatter, date) =>
    Object.fromEntries(
      formatter
        .formatToParts(date)
        .filter((p) => p.type !== "literal")
        .map((p) => [p.type, Number(p.value)]),
    );
  const todayParts = parts(gregorianFormatter, currentTime);
  const todayKey = `${todayParts.year}-${todayParts.month}-${todayParts.day}`;
  const todayUtc = new Date(
    Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day, 12),
  );
  const target = parts(islamicFormatter, todayUtc);
  const first = new Date(todayUtc);
  first.setUTCDate(first.getUTCDate() - (target.day - 1));
  const solarMonths = [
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
  const lunarMonths = [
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
  const days = [];
  for (let i = 0; i < 30; i++) {
    const date = new Date(first);
    date.setUTCDate(first.getUTCDate() + i);
    const hijri = parts(islamicFormatter, date);
    if (hijri.month !== target.month || hijri.year !== target.year) break;
    const solar = parts(solarFormatter, date);
    const gregorian = parts(gregorianFormatter, date);
    const gregorianMonth = new Intl.DateTimeFormat("en-US", {
      timeZone: selectedTimezone,
      month: "short",
    }).format(date);
    const key = `${gregorian.year}-${gregorian.month}-${gregorian.day}`;
    days.push({
      hijriDay: hijri.day,
      solarDay: solar.day,
      solarMonth: solarMonths[solar.month - 1],
      gregorianDay: gregorian.day,
      gregorianMonth,
      weekday: date.getUTCDay(),
      isToday: key === todayKey,
    });
  }
  return {
    month: lunarMonths[target.month - 1],
    year: target.year,
    days,
    offset: first.getUTCDay(),
  };
};

const App = () => {
  const [locations, setLocations] = useState([]);
  const [showSavedCities, setShowSavedCities] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [deviceHeading, setDeviceHeading] = useState(null);
  const [showRamadanCalendar, setShowRamadanCalendar] = useState(
    () => localStorage.getItem("showRamadanCalendar") === "true",
  );
  const [activeTooltip, setActiveTooltip] = useState("");
  const tooltipTimerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("showRamadanCalendar", String(showRamadanCalendar));
  }, [showRamadanCalendar]);

  // Prevent background scrolling while a modal is open
  useEffect(() => {
    const shouldLockBody =
      showRamadanCalendar ||
      activeSection === "duas" ||
      activeSection === "books";

    if (shouldLockBody) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }

    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [showRamadanCalendar, activeSection]);

  const [notification, setNotification] = useState({
    message: "",
    type: "success",
  });
  const [deleteConfirmation, setDeleteConfirmation] = useState({
    isOpen: false,
    cityId: "",
    cityName: "",
  });
  const [citySearch, setCitySearch] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchingCities, setSearchingCities] = useState(false);
  const [showLocationForm, setShowLocationForm] = useState(false);

  const [newLocation, setNewLocation] = useState({
    city: "",
    country: "",
    latitude: "",
    longitude: "",
    timezone: "",
  });
  const [selectedLocation, setSelectedLocation] = useState(
    () => localStorage.getItem("selectedLocation") || "",
  );
  const [prayerTimes, setPrayerTimes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [prayerLoading, setPrayerLoading] = useState(false);
  const [currentCity, setCurrentCity] = useState("");
  const [selectedTimezone, setSelectedTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone,
  );
  const [locationMessage, setLocationMessage] = useState("");
  const [calculationMethod, setCalculationMethod] = useState(
    () => localStorage.getItem("calculationMethod") || "2",
  );
  useEffect(() => {
    localStorage.setItem("calculationMethod", calculationMethod);
  }, [calculationMethod]);

  // compass states
  const [isSmallCompassActive, setIsSmallCompassActive] = useState(false);
  const smallCompassListenerRef = useRef(null);
  const smallCompassEventRef = useRef(null);

  const enableSmallCompass = async () => {
    try {
      if (!window.DeviceOrientationEvent) {
        throw new Error("Compass sensor is unavailable.");
      }

      if (typeof DeviceOrientationEvent.requestPermission === "function") {
        const permission = await DeviceOrientationEvent.requestPermission();

        if (permission !== "granted") {
          throw new Error("Motion permission was denied.");
        }
      }

      if (smallCompassListenerRef.current) return;

      const eventName =
        "ondeviceorientationabsolute" in window
          ? "deviceorientationabsolute"
          : "deviceorientation";

      const handleOrientation = (event) => {
        let heading = null;

        if (typeof event.webkitCompassHeading === "number") {
          heading = event.webkitCompassHeading;
        } else if (typeof event.alpha === "number") {
          heading = 360 - event.alpha;
        }

        if (heading !== null && Number.isFinite(heading)) {
          setDeviceHeading(((heading % 360) + 360) % 360);
        }
      };

      smallCompassListenerRef.current = handleOrientation;
      smallCompassEventRef.current = eventName;

      window.addEventListener(eventName, handleOrientation, true);
      setIsSmallCompassActive(true);
    } catch (error) {
      console.error("Compass activation error:", error);
      setDeviceHeading(null);
    }
  };

  // greetings
  const currentHour = new Date().getHours();

  const skyPhase =
    currentHour >= 5 && currentHour < 7
      ? "sunrise"
      : currentHour >= 7 && currentHour < 12
        ? "morning"
        : currentHour === 12
          ? "noon"
          : currentHour >= 13 && currentHour < 17
            ? "afternoon"
            : currentHour >= 17 && currentHour < 20
              ? "sunset"
              : "night";

  const greeting =
    currentHour >= 5 && currentHour < 12
      ? "Good Morning"
      : currentHour === 12
        ? "Good Noon"
        : currentHour >= 13 && currentHour < 17
          ? "Good Afternoon"
          : currentHour >= 17 && currentHour < 21
            ? "Good Evening"
            : "Good Night";

  const greetingMessage = {
    sunrise: "May your day begin with the remembrance of Allah.",
    morning: "May Allah bless your day with peace and happiness.",
    noon: "May Allah guide your steps throughout the day.",
    afternoon: "May your afternoon be filled with blessings.",
    sunset: "May Allah accept your prayers and good deeds.",
    night: "May Allah grant you a peaceful and blessed night.",
  };

  const [asrMethod, setAsrMethod] = useState(
    () => localStorage.getItem("asrMethod") || "1",
  );
  useEffect(() => {
    localStorage.setItem("asrMethod", asrMethod);
  }, [asrMethod]);
  const [activeCoordinates, setActiveCoordinates] = useState(null);

  // One live compass heading shared by the small arrow and full Qibla compass.
  const normalizeDegrees = (value) => ((value % 360) + 360) % 360;

  // ============================================================
  // LIVE COMPASS SENSOR
  // Automatically starts listening when the app has coordinates.
  // The same heading is shared by the small Qibla arrow and
  // the full Qibla compass.
  // ============================================================

  useEffect(() => {
    // Coordinates are required to calculate the Qibla direction.
    if (!activeCoordinates || typeof window === "undefined") return;

    // Check which orientation event the device supports.
    const eventName =
      "ondeviceorientationabsolute" in window
        ? "deviceorientationabsolute"
        : "deviceorientation";

    // Receive the phone's orientation and calculate its heading.
    const handleOrientation = (event) => {
      let heading = null;

      // iOS Safari provides a compass heading directly.
      if (typeof event.webkitCompassHeading === "number") {
        heading = event.webkitCompassHeading;
      }
      // Other supported devices provide the alpha orientation value.
      else if (typeof event.alpha === "number") {
        heading = 360 - event.alpha;
      }

      // Normalize heading to a value between 0 and 359 degrees.
      if (heading !== null && Number.isFinite(heading)) {
        setDeviceHeading(normalizeDegrees(heading));
      }
    };

    // Register the live orientation listener.
    window.addEventListener(eventName, handleOrientation, true);

    // Remove the listener when coordinates change or App unmounts.
    return () => {
      window.removeEventListener(eventName, handleOrientation, true);
    };
  }, [activeCoordinates]);
  // Initial bearing from the selected location to the Kaaba.
  const getQiblaBearing = () => {
    if (!activeCoordinates) return null;

    const KAABA = {
      lat: 21.4225,
      lon: 39.8262,
    };

    const rad = (value) => (value * Math.PI) / 180;
    const normalize = (value) => ((value % 360) + 360) % 360;

    const latitude = rad(Number(activeCoordinates.latitude));
    const longitude = rad(Number(activeCoordinates.longitude));
    const kaabaLatitude = rad(KAABA.lat);
    const deltaLongitude = rad(KAABA.lon - Number(activeCoordinates.longitude));

    const y = Math.sin(deltaLongitude) * Math.cos(kaabaLatitude);

    const x =
      Math.cos(latitude) * Math.sin(kaabaLatitude) -
      Math.sin(latitude) * Math.cos(kaabaLatitude) * Math.cos(deltaLongitude);

    return normalize((Math.atan2(y, x) * 180) / Math.PI);
  };

  // Rotate the arrow by the Qibla bearing relative to the phone's live heading.
  const getCompassNeedleRotation = () => {
    const bearing = getQiblaBearing();

    if (bearing === null || deviceHeading === null) return 0;

    return (((bearing - deviceHeading) % 360) + 360) % 360;
  };

  const openQiblaCompass = async () => {
    // iOS requires permission to be requested directly from a user gesture.
    if (
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof DeviceOrientationEvent.requestPermission === "function"
    ) {
      try {
        const permission = await DeviceOrientationEvent.requestPermission();
        if (permission !== "granted") setDeviceHeading(null);
      } catch {
        setDeviceHeading(null);
      }
    }
    setActiveSection("qibla");
  };

  const [currentTime, setCurrentTime] = useState(new Date());
  // Prayer Alert Settings
  const [notificationPermission, setNotificationPermission] =
    useState("default");
  const [prayerAlertsEnabled, setPrayerAlertsEnabled] = useState(false);
  const lastAlertKey = useRef("");
  // Holds the Adhan audio player
  const adhanAudioRef = useRef(null);
  // Separate audio player for Fajr Adhan
  const fajrAdhanAudioRef = useRef(null);

  // Maghrib pre-Adhan screen
  const [showPreAdhanScreen, setShowPreAdhanScreen] = useState(false);
  const preAdhanTriggeredKey = useRef("");

  // Check prayer alerts using a short grace window rather than requiring
  // the browser clock to land on the exact prayer minute.
  const checkPrayerAlerts = () => {
    if (!prayerTimes || !selectedTimezone) return;

    const timeParts = new Intl.DateTimeFormat("en-GB", {
      timeZone: selectedTimezone,
      hour: "2-digit",
      minute: "2-digit",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hourCycle: "h23",
    }).formatToParts(currentTime);

    const getPart = (type) => timeParts.find((part) => part.type === type)?.value;
    const currentHour = Number(getPart("hour"));
    const currentMinute = Number(getPart("minute"));
    const currentDate = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
    const currentMinuteOfDay = currentHour * 60 + currentMinute;

    ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].forEach((prayerName) => {
      const rawPrayerTime = prayerTimes[prayerName];
      if (!rawPrayerTime) return;

      const timeMatch = String(rawPrayerTime).trim().match(/^(\d{1,2}):(\d{2})/);
      if (!timeMatch) {
        console.warn(`Invalid ${prayerName} prayer time:`, rawPrayerTime);
        return;
      }

      const prayerMinuteOfDay = Number(timeMatch[1]) * 60 + Number(timeMatch[2]);
      const minutesSincePrayer = currentMinuteOfDay - prayerMinuteOfDay;
      const alertKey = `${currentDate}-${prayerName}`;

      // The 3-minute grace window catches delayed browser ticks or a brief
      // background-tab pause, while the daily key prevents duplicate playback.
      if (minutesSincePrayer >= 0 && minutesSincePrayer <= 3 && lastAlertKey.current !== alertKey) {
        lastAlertKey.current = alertKey;
        sendPrayerNotification(prayerName);
        playAdhan(prayerName);
      }
    });
  };

  useEffect(() => {
    checkPrayerAlerts();
  }, [currentTime, prayerTimes, selectedTimezone]);

  // Open the pre-Adhan screen one minute before Maghrib only
  useEffect(() => {
    if (!prayerTimes?.Maghrib || !selectedTimezone) return;

    const now = new Date();

    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: selectedTimezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });

    const getLocalParts = (date) => {
      const parts = formatter.formatToParts(date);

      return Object.fromEntries(
        parts
          .filter((part) => part.type !== "literal")
          .map((part) => [part.type, Number(part.value)]),
      );
    };

    const localNow = getLocalParts(now);
    const [maghribHour, maghribMinute] = prayerTimes.Maghrib.split(" ")[0]
      .split(":")
      .map(Number);

    const getZonedDate = (year, month, day, hour, minute) => {
      const targetUTC = Date.UTC(year, month - 1, day, hour, minute);
      let guess = targetUTC;

      for (let i = 0; i < 3; i++) {
        const local = getLocalParts(new Date(guess));

        const representedUTC = Date.UTC(
          local.year,
          local.month - 1,
          local.day,
          local.hour,
          local.minute,
          local.second,
        );

        guess += targetUTC - representedUTC;
      }

      return new Date(guess);
    };

    const maghribDate = getZonedDate(
      localNow.year,
      localNow.month,
      localNow.day,
      maghribHour,
      maghribMinute,
    );

    const secondsUntilMaghrib = Math.floor((maghribDate - now) / 1000);

    const todayKey = `${localNow.year}-${localNow.month}-${localNow.day}-Maghrib`;

    if (
      secondsUntilMaghrib >= 0 &&
      secondsUntilMaghrib <= 60 &&
      preAdhanTriggeredKey.current !== todayKey
    ) {
      preAdhanTriggeredKey.current = todayKey;
      setShowPreAdhanScreen(true);
    }
  }, [currentTime, prayerTimes, selectedTimezone]);

  // Separate controls for Fajr and regular Adhan
  const [fajrAdhanEnabled, setFajrAdhanEnabled] = useState(true);
  const [regularAdhanEnabled, setRegularAdhanEnabled] = useState(true);

  // Cloud recordings loaded from the backend
  const [regularAdhanSrc, setRegularAdhanSrc] = useState("");
  const [fajrAdhanSrc, setFajrAdhanSrc] = useState("");

  const [regularAdhanOptions, setRegularAdhanOptions] = useState([]);
  const [fajrAdhanOptions, setFajrAdhanOptions] = useState([]);
  const [showRegularAdhanManager, setShowRegularAdhanManager] = useState(false);

  const [showFajrAdhanManager, setShowFajrAdhanManager] = useState(false);

  // Per-prayer Adhan preferences (used by the mobile prayer timetable).
  // Each prayer can be enabled/disabled and can use its own recording.
  const [perPrayerAdhanSettings, setPerPrayerAdhanSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("perPrayerAdhanSettings");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        "perPrayerAdhanSettings",
        JSON.stringify(perPrayerAdhanSettings),
      );
    } catch (error) {
      console.warn("Could not save per-prayer Adhan preferences:", error);
    }
  }, [perPrayerAdhanSettings]);

  const updatePerPrayerAdhanSetting = (prayerName, updates) => {
    setPerPrayerAdhanSettings((current) => ({
      ...current,
      [prayerName]: {
        enabled: current[prayerName]?.enabled ?? true,
        src: current[prayerName]?.src ?? "",
        ...updates,
      },
    }));
  };

  // Browsers require a user gesture before they allow audible autoplay.
  // The first interaction with the page primes the selected Adhan players.
  const adhanAudioUnlockedRef = useRef(false);
  useEffect(() => {
    const unlockAdhanAudio = async () => {
      if (adhanAudioUnlockedRef.current) return;
      const players = [adhanAudioRef.current, fajrAdhanAudioRef.current].filter(Boolean);
      if (!players.length) return;

      try {
        for (const player of players) {
          if (!player.src) continue;
          const previousMuted = player.muted;
          player.muted = true;
          await player.play();
          player.pause();
          player.currentTime = 0;
          player.muted = previousMuted;
        }
        adhanAudioUnlockedRef.current = true;
      } catch (error) {
        console.warn("Adhan audio could not be unlocked yet. Use Preview once to allow playback.", error);
      }
    };

    document.addEventListener("pointerdown", unlockAdhanAudio, { once: true, capture: true });
    document.addEventListener("keydown", unlockAdhanAudio, { once: true, capture: true });
    return () => {
      document.removeEventListener("pointerdown", unlockAdhanAudio, true);
      document.removeEventListener("keydown", unlockAdhanAudio, true);
    };
  }, [regularAdhanSrc, fajrAdhanSrc]);
  // Load Adhan recordings from MongoDB and AWS S3
  useEffect(() => {
    const loadAdhanRecordings = async () => {
      try {
        const response = await fetch(`${APIURL}/api/adhan/recordings`);

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load Adhan recordings.");
        }

        const regularRecordings = data.recordings
          .filter((recording) => recording.type === "regular")
          .map((recording) => ({
            id: recording._id,
            name: recording.name,
            src: recording.audioUrl,
          }));

        const fajrRecordings = data.recordings
          .filter((recording) => recording.type === "fajr")
          .map((recording) => ({
            id: recording._id,
            name: recording.name,
            src: recording.audioUrl,
          }));

        setRegularAdhanOptions(regularRecordings);
        setFajrAdhanOptions(fajrRecordings);

        setRegularAdhanSrc(regularRecordings[0]?.src || "");
        setFajrAdhanSrc(fajrRecordings[0]?.src || "");
      } catch (error) {
        console.error("Error loading Adhan recordings:", error);
      }
    };

    loadAdhanRecordings();
  }, []);
  // Get today's date
  const getTodayDate = (timezone) => {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
      .format(new Date())
      .replaceAll("/", "-");
  };

  // Get prayer times
  const getPrayerTimes = async (
    latitude,
    longitude,
    method = calculationMethod,
    school = asrMethod,
    timezone = selectedTimezone,
  ) => {
    try {
      setPrayerLoading(true);
      setPrayerTimes(null);

      setActiveCoordinates({ latitude, longitude });

      const date = getTodayDate(timezone);

      const url = `${APIURL}/api/prayer-times?latitude=${latitude}&longitude=${longitude}&date=${date}&method=${method}&school=${school}`;
      const response = await fetch(url);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to get prayer times");
      }
      console.log("Prayer Times:", result.data.timings);
      console.log("API Location Details:", result.data.meta);
      setPrayerTimes(result.data.timings);
      setLocationMessage("");
    } catch (error) {
      console.error("Error fetching prayer times:", error);
      setLocationMessage("Unable to load prayer times. Please try again.");
    } finally {
      setPrayerLoading(false);
    }
  };

  // Get saved locations
  const getLocations = async () => {
    try {
      const response = await fetch(`${APIURL}/api/locations`);
      const result = await response.json();

      if (result.success) {
        setLocations(result.data);
        return result.data;
      }

      return [];
    } catch (error) {
      console.error("Error fetching locations:", error);
    } finally {
      setLoading(false);
    }
  };

  // Search for cities using Open-Meteo
  const searchCities = async () => {
    if (!citySearch.trim()) {
      setNotification({
        message: "Please enter a city name to search.",
        type: "error",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 4000);
      return;
    }

    try {
      setSearchingCities(true);

      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(citySearch)}&count=10&language=en&format=json`,
      );

      const result = await response.json();

      setSearchResults(result.results || []);

      if (!result.results || result.results.length === 0) {
        setNotification({
          message: "No matching cities found",
          type: "error",
        });

        setTimeout(() => {
          setNotification({ message: "", type: "success" });
        }, 4000);
      }
    } catch (error) {
      console.error("City search error:", error);
      setNotification({
        message: "Unable to search for cities. Please try again.",
        type: "error",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 4000);
    } finally {
      setSearchingCities(false);
    }
  };

  // Save a selected city
  const handleSaveCity = async (city) => {
    try {
      const response = await fetch(`${APIURL}/api/locations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          city: city.name,
          country: city.country,
          latitude: city.latitude,
          longitude: city.longitude,
          timezone: city.timezone,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save city");
      }

      await getLocations();

      // Clear the search after saving
      setCitySearch("");
      setSearchResults([]);

      setNotification({
        message: `${city.name} has been added to your saved cities!`,
        type: "success",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 3000);
    } catch (error) {
      console.error("Error saving city:", error);
      setNotification({
        message: error.message || "Unable to save city. Please try again.",
        type: "error",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 4000);
    }
  };

  // Delete a saved city
  const handleDeleteCity = async (id, cityName) => {
    try {
      const response = await fetch(`${APIURL}/api/locations/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete city");
      }

      await getLocations();
      // Clear the selected city if it was deleted
      if (selectedLocation === id) {
        setSelectedLocation("");
        setCurrentCity("");
        setPrayerTimes(null);
        setActiveCoordinates(null);
      }

      setDeleteConfirmation({
        isOpen: false,
        cityId: "",
        cityName: "",
      });

      setNotification({
        message: `${cityName} has been removed from your saved cities.`,
        type: "success",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 3000);
    } catch (error) {
      console.error("Error deleting city:", error);

      setNotification({
        message: error.message || "Unable to delete city.",
        type: "error",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 4000);
    }
  };
  // Add a new saved location
  const handleAddLocation = async (event) => {
    event.preventDefault();

    try {
      const response = await fetch(`${APIURL}/api/locations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...newLocation,
          latitude: Number(newLocation.latitude),
          longitude: Number(newLocation.longitude),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to add location");
      }

      setNewLocation({
        city: "",
        country: "",
        latitude: "",
        longitude: "",
        timezone: "",
      });

      setShowLocationForm(false);

      await getLocations();

      setNotification({
        message: "Location added successfully!",
        type: "success",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 3000);
    } catch (error) {
      console.error("Error adding location:", error);
      setNotification({
        message: error.message || "Unable to save city. Please try again.",
        type: "error",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 4000);
    }
  };

  // Detect current browser location, with saved-city fallback
  const detectLocation = (savedLocations = [], savedLocationId = "") => {
    setLocationMessage("Detecting your location...");

    const useSavedLocation = () => {
      const savedCity = savedLocations.find(
        (location) => location._id === savedLocationId,
      );

      if (!savedCity) {
        setLocationMessage(
          "Unable to detect your location. Please select a saved city.",
        );
        return;
      }

      const timezone =
        savedCity.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;

      setSelectedLocation(savedCity._id);
      setCurrentCity(`${savedCity.city}, ${savedCity.country}`);
      setSelectedTimezone(timezone);
      setLocationMessage("");

      getPrayerTimes(
        savedCity.latitude,
        savedCity.longitude,
        calculationMethod,
        asrMethod,
        timezone,
      );
    };

    if (!navigator.geolocation) {
      useSavedLocation();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

        setSelectedLocation("");
        setSelectedTimezone(timezone);
        setLocationMessage("");

        try {
          const locationResponse = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
          );

          if (!locationResponse.ok) {
            throw new Error("Reverse geocoding request failed");
          }

          const locationData = await locationResponse.json();
          const cityName =
            locationData.city ||
            locationData.locality ||
            locationData.principalSubdivision;

          setCurrentCity(cityName || "Your Current Location");
        } catch (error) {
          console.warn("Reverse geocoding unavailable:", error);
          setCurrentCity("Your Current Location");
        }

        await getPrayerTimes(
          latitude,
          longitude,
          calculationMethod,
          asrMethod,
          timezone,
        );
      },
      (error) => {
        console.warn("Browser location detection failed:", error.message);
        useSavedLocation();
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      },
    );
  };

  // Load saved locations, then request browser location exactly once.
  useEffect(() => {
    let isMounted = true;

    const initializeLocation = async () => {
      const savedLocationId = localStorage.getItem("selectedLocation") || "";
      const loadedLocations = (await getLocations()) || [];

      if (!isMounted) return;

      detectLocation(loadedLocations, savedLocationId);
    };

    initializeLocation();

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, []);
  // Handle saved city selection
  const handleLocationChange = (event) => {
    const locationId = event.target.value;

    setSelectedLocation(locationId);
    localStorage.setItem("selectedLocation", locationId);
    setLocationMessage("");

    const location = locations.find((item) => item._id === locationId);

    if (location) {
      setCurrentCity(`${location.city}, ${location.country}`);
      setSelectedTimezone(
        location.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      );
      getPrayerTimes(
        location.latitude,
        location.longitude,
        calculationMethod,
        asrMethod,
        location.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      );
    } else {
      setPrayerTimes(null);
      setActiveCoordinates(null);
      setCurrentCity("");

      setSelectedTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    }
  };

  // Handle calculation method change
  const handleCalculationMethodChange = (event) => {
    const method = event.target.value;

    setCalculationMethod(method);

    if (activeCoordinates) {
      getPrayerTimes(
        activeCoordinates.latitude,
        activeCoordinates.longitude,
        method,
      );
    }
  };

  // Get next prayer time

  const getNextPrayer = () => {
    if (!prayerTimes || !selectedTimezone) return null;

    const prayerNames = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
    const now = currentTime;

    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: selectedTimezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });

    const getLocalParts = (date) => {
      const parts = formatter.formatToParts(date);
      return Object.fromEntries(
        parts
          .filter((part) => part.type !== "literal")
          .map((part) => [part.type, Number(part.value)]),
      );
    };

    const getZonedDate = (year, month, day, hours, minutes) => {
      const targetUTC = Date.UTC(year, month - 1, day, hours, minutes);

      let guess = targetUTC;

      for (let i = 0; i < 3; i++) {
        const local = getLocalParts(new Date(guess));

        const representedUTC = Date.UTC(
          local.year,
          local.month - 1,
          local.day,
          local.hour,
          local.minute,
          local.second,
        );

        guess += targetUTC - representedUTC;
      }

      return new Date(guess);
    };

    const today = getLocalParts(now);

    for (const name of prayerNames) {
      const [hours, minutes] = prayerTimes[name].split(":").map(Number);

      const prayerDate = getZonedDate(
        today.year,
        today.month,
        today.day,
        hours,
        minutes,
      );

      if (prayerDate > now) {
        return { name, time: prayerDate };
      }
    }

    const tomorrow = new Date(
      Date.UTC(today.year, today.month - 1, today.day + 1),
    );

    const [hours, minutes] = prayerTimes.Fajr.split(":").map(Number);

    return {
      name: "Fajr",
      time: getZonedDate(
        tomorrow.getUTCFullYear(),
        tomorrow.getUTCMonth() + 1,
        tomorrow.getUTCDate(),
        hours,
        minutes,
      ),
    };
  };

  const nextPrayer = getNextPrayer();

  // get current prayer
  const getCurrentPrayer = () => {
    if (!prayerTimes || !selectedTimezone) return null;

    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: selectedTimezone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(currentTime);

    const hour = Number(parts.find((p) => p.type === "hour").value);
    const minute = Number(parts.find((p) => p.type === "minute").value);

    const nowMinutes = hour * 60 + minute;

    const prayerNames = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

    let activePrayer = "Isha";

    for (const name of prayerNames) {
      if (!prayerTimes[name]) continue;

      const [h, m] = prayerTimes[name].split(":").map(Number);

      if (nowMinutes >= h * 60 + m) {
        activePrayer = name;
      }
    }

    return { name: activePrayer };
  };

  const currentPrayer = getCurrentPrayer();

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      setNotificationPermission("unsupported");
      return;
    }

    const permission = await Notification.requestPermission();

    setNotificationPermission(permission);

    if (permission === "granted") {
      setPrayerAlertsEnabled(true);

      new Notification("Global Adhan", {
        body: "Prayer notifications are enabled.",
      });
    }
  };

  // send prayer notification
  const sendPrayerNotification = (prayerName) => {
    if (!("Notification" in window)) return;

    if (Notification.permission !== "granted") return;

    new Notification(`${prayerName} Prayer Time`, {
      body: `It is time for ${prayerName} prayer.`,
      icon: "/favicon.ico",
    });
  };

  //Delete adhan recording

  const deleteAdhanRecording = async (recordingId) => {
    try {
      const regularRecording = regularAdhanOptions.find(
        (option) => option.id === recordingId,
      );

      const fajrRecording = fajrAdhanOptions.find(
        (option) => option.id === recordingId,
      );

      const response = await fetch(
        `${APIURL}/api/adhan/recordings/${recordingId}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete recording.");
      }

      setRegularAdhanOptions((current) =>
        current.filter((option) => option.id !== recordingId),
      );

      setFajrAdhanOptions((current) =>
        current.filter((option) => option.id !== recordingId),
      );

      if (regularRecording && regularRecording.src === regularAdhanSrc) {
        setRegularAdhanSrc("");
      }

      if (fajrRecording && fajrRecording.src === fajrAdhanSrc) {
        setFajrAdhanSrc("");
      }

      setNotification({
        message: "Adhan recording deleted successfully.",
        type: "success",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 3000);
    } catch (error) {
      setNotification({
        message: error.message,
        type: "error",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 4000);
    }
  };

  // Plays the recording selected specifically for this prayer.
  const playAdhan = (prayerName) => {
    const isFajr = prayerName === "Fajr";
    const prayerSetting = perPrayerAdhanSettings[prayerName];

    if (prayerSetting?.enabled === false) return;
    if (isFajr && !fajrAdhanEnabled) return;
    if (!isFajr && !regularAdhanEnabled) return;

    const audioRef = isFajr ? fajrAdhanAudioRef : adhanAudioRef;
    const audio = audioRef.current;
    const selectedSrc = prayerSetting?.src || (isFajr ? fajrAdhanSrc : regularAdhanSrc);

    if (!audio || !selectedSrc) {
      console.error(`${prayerName} Adhan cannot play: no recording is selected or loaded.`);
      return;
    }

    // Reuse the existing audio element, swapping its source for this prayer.
    if (audio.src !== new URL(selectedSrc, window.location.href).href) {
      audio.src = selectedSrc;
      audio.load();
    }

    audio.currentTime = 0;
    audio.play().then(() => {
      console.info(`${prayerName} Adhan playback started.`);
    }).catch((error) => {
      console.error(`${prayerName} Adhan playback was blocked or failed:`, error);
      setNotification({
        message: `The ${prayerName} Adhan could not autoplay. Press Preview once to allow audio, then it can play automatically while the page is open.`,
        type: "error",
      });
    });
  };

  // Preview the selected Regular Adhan
  const previewRegularAdhan = () => {
    if (!adhanAudioRef.current) return;

    adhanAudioRef.current.currentTime = 0;

    adhanAudioRef.current.play().catch((error) => {
      console.error("Regular Adhan preview failed:", error);
    });
  };

  // Upload a Regular Adhan recording to the backend and S3
  const handleRegularAdhanUpload = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (file.type !== "audio/mpeg") {
      setNotification({
        message: "Please select an MP3 audio file.",
        type: "error",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 4000);
      return;
    }

    try {
      const formData = new FormData();

      formData.append("audio", file);
      formData.append("name", file.name);
      formData.append("type", "regular");

      const response = await fetch(`${APIURL}/api/adhan/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Upload failed.");
      }

      const recordingsResponse = await fetch(`${APIURL}/api/adhan/recordings`);

      const recordingsData = await recordingsResponse.json();

      const uploadedRecording = recordingsData.recordings.find(
        (recording) => recording._id === data.recording._id,
      );

      if (!uploadedRecording) {
        throw new Error("Playback link was not found.");
      }

      setRegularAdhanSrc(uploadedRecording.audioUrl);
      setRegularAdhanOptions(
        recordingsData.recordings
          .filter((recording) => recording.type === "regular")
          .map((recording) => ({
            id: recording._id,
            name: recording.name,
            src: recording.audioUrl,
          })),
      );

      setNotification({
        message: "Regular Adhan uploaded successfully!",
        type: "success",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 3000);
    } catch (error) {
      console.error("Regular Adhan upload error:", error);
      setNotification({
        message: error.message || "Regular Adhan upload failed.",
        type: "error",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 4000);
    } finally {
      event.target.value = "";
    }
  };

  // Upload a Fajr Adhan recording to the backend and S3
  const handleFajrAdhanUpload = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (file.type !== "audio/mpeg") {
      setNotification({
        message: "Please select an MP3 audio file.",
        type: "error",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 4000);
      return;
    }

    try {
      const formData = new FormData();

      formData.append("audio", file);
      formData.append("name", file.name);
      formData.append("type", "fajr");

      const response = await fetch(`${APIURL}/api/adhan/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Upload failed.");
      }

      const recordingsResponse = await fetch(`${APIURL}/api/adhan/recordings`);

      const recordingsData = await recordingsResponse.json();

      const uploadedRecording = recordingsData.recordings.find(
        (recording) => recording._id === data.recording._id,
      );

      if (!uploadedRecording) {
        throw new Error("Playback link was not found.");
      }

      setFajrAdhanSrc(uploadedRecording.audioUrl);

      setFajrAdhanOptions(
        recordingsData.recordings
          .filter((recording) => recording.type === "fajr")
          .map((recording) => ({
            id: recording._id,
            name: recording.name,
            src: recording.audioUrl,
          })),
      );

      setNotification({
        message: "Fajr Adhan uploaded successfully!",
        type: "success",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 3000);
    } catch (error) {
      console.error("Fajr Adhan upload error:", error);
      setNotification({
        message: error.message || "Fajr Adhan upload failed.",
        type: "error",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "success" });
      }, 4000);
    } finally {
      event.target.value = "";
    }
  };
  // Preview the selected Fajr Adhan
  const previewFajrAdhan = () => {
    if (!fajrAdhanAudioRef.current) return;

    fajrAdhanAudioRef.current.currentTime = 0;

    fajrAdhanAudioRef.current.play().catch((error) => {
      console.error("Fajr Adhan preview failed:", error);
    });
  };
  // Stop an Adhan recording
  const stopAdhan = (audioRef) => {
    if (!audioRef.current) return;

    audioRef.current.pause();
    audioRef.current.currentTime = 0;
  };

  const getCountdown = () => {
    if (!nextPrayer) return "";

    const difference = nextPrayer.time - currentTime;

    const hours = Math.floor(difference / 3600000);
    const minutes = Math.floor((difference % 3600000) / 60000);
    const seconds = Math.floor((difference % 60000) / 1000);

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  // Convert 24-hour time to 12-hour time
  const formatTime = (time) => {
    if (!time) return "--:--";

    const [hours, minutes] = time.split(":").map(Number);

    const period = hours >= 12 ? "PM" : "AM";
    const formattedHours = hours % 12 || 12;

    return `${formattedHours}:${String(minutes).padStart(2, "0")} ${period}`;
  };
  const prayers = [
    { name: "Fajr", time: prayerTimes?.Fajr, icon: Moon },
    { name: "Sunrise", time: prayerTimes?.Sunrise, icon: Sunrise },
    { name: "Dhuhr", time: prayerTimes?.Dhuhr, icon: Sun },
    { name: "Asr", time: prayerTimes?.Asr, icon: CloudSun },
    { name: "Maghrib", time: prayerTimes?.Maghrib, icon: Sunset },
    { name: "Isha", time: prayerTimes?.Isha, icon: Moon },
  ];
  const calendarDates = getCalendarDates(selectedTimezone);
  const qamariCalendar = getQamariMonthCalendar(currentTime, selectedTimezone);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#071226] via-[#10264a] to-[#050d1c] px-3 py-5 text-[#f5f7fc] sm:px-5 sm:py-7">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(38,103,190,0.24),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(184,145,67,0.08),_transparent_45%)]" />

      {/* Success Notification */}
      <div className="fixed right-5 top-5 z-50">
        {notification.message && (
          <div
            className={`flex items-center gap-3 rounded-xl border px-5 py-4 shadow-xl ${
              notification.type === "success"
                ? "border-blue-200 bg-white text-blue-800"
                : "border-red-200 bg-white text-red-800"
            }`}
          >
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full ${
                notification.type === "success" ? "bg-blue-100" : "bg-red-100"
              }`}
            >
              {notification.type === "success" ? "✓" : "!"}
            </div>

            <div>
              <p className="font-semibold">
                {notification.type === "success"
                  ? "Success!"
                  : "Something went wrong"}
              </p>
              <p className="text-sm text-gray-600">{notification.message}</p>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {deleteConfirmation.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-slate-800">
              Delete Saved City?
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              Are you sure you want to remove{" "}
              <strong>{deleteConfirmation.cityName}</strong> from your saved
              cities? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() =>
                  setDeleteConfirmation({
                    isOpen: false,
                    cityId: "",
                    cityName: "",
                  })
                }
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() =>
                  handleDeleteCity(
                    deleteConfirmation.cityId,
                    deleteConfirmation.cityName,
                  )
                }
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete City
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Header */}

      {/* GLOBAL ADHAN BRAND & CALENDAR CARD */}
      <div className="mx-auto mt-3 w-full max-w-5xl overflow-hidden  border border-[#d8bd78]/75 bg-[#fbfdff] shadow-[0_24px_65px_rgba(2,10,28,0.34)] rounded-xl">
        {/* UNIFIED BLUE ARCH BRAND & GREETING */}
        <div
          className={`sky-banner sky-${skyPhase} relative isolate overflow-hidden max-w-6xl px-5 `}
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, rgba(80,133,205,.42), transparent 48%), linear-gradient(135deg, #091a38 0%, #163d75 52%, #0a1b39 100%)",
            minHeight: "286px",
          }}
        >
          {/* Decorative Islamic arch frame */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 flex justify-center"
            aria-hidden="true"
          >
            <div className="mt-3 h-[245px] w-[min(76%,560px)] rounded-t-[50%] border-x border-t border-[#e3c982]/55 bg-gradient-to-b from-[#ffffff]/[0.07] to-transparent shadow-[0_-8px_45px_rgba(130,174,230,0.10)] sm:h-[265px]" />
          </div>
          <div
            className="pointer-events-none absolute left-1/2 top-5 z-[1] h-2 w-2 -translate-x-1/2 rotate-45 border border-[#e8c879] bg-[#1d4f91]"
            aria-hidden="true"
          />

          {/* Background pattern */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.10]"
            style={{
              backgroundImage:
                "radial-gradient(circle at center, #e8c879 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />

          {/* Stars */}
          <div className="sky-stars">
            {Array.from({ length: 18 }).map((_, i) => (
              <span key={i} className={`sky-star star-${i + 1}`}>
                ✦
              </span>
            ))}
          </div>

          {/* Sun and moon */}
          <div className="sky-sun">
            <div className="sun-glow" />
          </div>

          <div className="sky-moon">☾</div>

          {/* Clouds */}
          <div className="sky-cloud cloud-one" />
          <div className="sky-cloud cloud-two" />

          {/* Greeting content */}

          <div className=" relative z-10 flex min-h-[220px] w-full  flex-col items-center justify-center px-3 py-8 text-center sm:min-h-[260px] sm:px-5 sm:py-10 md:min-h-[286px] md:px-8 md:py-12">
            <p className="mb-2 text-[10px] font-semibold tracking-[0.25em] text-[#e8c879] sm:mb-3 sm:text-sm sm:tracking-[0.35em] md:text-lg md:tracking-[0.4em]">
              ۞ Y A D G A R ۞
            </p>

            <h1 className="mb-4 max-w-full font-serif text-lg font-bold uppercase leading-tight tracking-[0.08em] text-[#f4dfa9] sm:mb-5 sm:text-2xl sm:tracking-[0.10em] md:mb-6 md:text-4xl">
              ISLAMIC APP
            </h1>

            <h2 className="max-w-full break-words font-serif text-2xl font-bold leading-tight text-[#fff4d7] drop-shadow-lg sm:text-4xl md:text-5xl">
              {greeting}
            </h2>

            <p className="mt-2 max-w-[95%] text-balance font-serif text-[11px] italic leading-relaxed text-[#f4e7c6] sm:mt-3 sm:text-sm md:text-base">
              {greetingMessage[skyPhase]}
            </p>
          </div>
        </div>

        {/* CALENDAR SECTION */}
        <div className="bg-gradient-to-b from-[#fbfdff] to-[#f1f6fc] px-4 py-6 sm:px-9 sm:py-7">
          <div className="mb-4 flex items-center justify-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#c5a45e]" />
            <span className="text-lg text-[#b18b45]">۞</span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#c5a45e]" />
          </div>

          <div className="grid grid-cols-3 divide-x divide-[#d8c69d]">
            {/* SOLAR HIJRI */}
            <div className="min-w-0 px-1.5 text-center sm:px-4">
              <p
                dir="rtl"
                className="text-xs font-semibold text-[#8a7045] sm:text-sm"
              >
                هجری شمسی
              </p>

              <p
                dir="rtl"
                className="mt-2 break-words font-serif text-sm font-bold leading-relaxed text-[#173d72] sm:text-lg"
              >
                {calendarDates.solar.day} - {calendarDates.solar.month} -{" "}
                {calendarDates.solar.year}
              </p>
            </div>

            {/* LUNAR HIJRI */}
            <div className="min-w-0 px-1.5 text-center sm:px-4">
              <p
                dir="rtl"
                className="text-xs font-semibold text-[#8a7045] sm:text-sm"
              >
                هجری قمری
              </p>

              <p
                dir="rtl"
                className="mt-2 break-words font-serif text-sm font-bold leading-relaxed text-[#173d72] sm:text-lg"
              >
                {calendarDates.lunar.day} - {calendarDates.lunar.month} -{" "}
                {calendarDates.lunar.year}
              </p>
            </div>

            {/* GREGORIAN */}
            <div className="min-w-0 px-1.5 text-center sm:px-4">
              <p className="text-xs font-semibold text-[#8a7045] sm:text-sm">
                میلادی
              </p>

              <p
                dir="ltr"
                className="mt-2 font-serif text-sm font-bold leading-relaxed text-[#173d72] sm:text-lg"
              >
                {calendarDates.gregorian}
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#c5a45e]" />
            <span className="text-sm text-[#b18b45]">✧ ۞ ✧</span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#c5a45e]" />
          </div>
        </div>
      </div>

      {/* Main Navigation Buttons */}
      <div className="mx-auto mt-3 flex w-full max-w-4xl flex-nowrap items-center justify-center gap-2 px-2 sm:mt-5 sm:gap-4 sm:px-3">
        {/* Calendar */}
        <button
          type="button"
          aria-label="Calendar"
          onTouchStart={() => {
            setActiveTooltip("Calendar");
            clearTimeout(tooltipTimerRef.current);
            tooltipTimerRef.current = setTimeout(() => setActiveTooltip(""), 1800);
          }}
          onClick={() => {
            setActiveSection("calendar");
            setShowRamadanCalendar(true);
          }}
          className={[
            "group relative z-10 flex h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-full border px-1 text-[#fff4d7] transition-all duration-300 sm:h-11 sm:flex-none sm:px-6",
            "bg-gradient-to-br from-[#527db5] via-[#173e73] to-[#071a38]",
            "shadow-[inset_2px_2px_5px_rgba(255,255,255,0.4),inset_-3px_-4px_8px_rgba(0,0,0,0.55),0_3px_8px_rgba(0,0,0,0.4)]",
            "hover:-translate-y-1 hover:border-[#ffe6a5] hover:shadow-[0_0_15px_rgba(232,200,121,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c879] active:scale-95",
            calendarDates.lunar.month === "رمضان"
              ? "ramadan-glow border-[#f4d27c] ring-1 ring-[#f4d27c]/50"
              : "border-[#d9bd79]/70",
          ].join(" ")}
        >
          <span className="pointer-events-none absolute left-[18%] top-0.5 h-2 w-8 rounded-full bg-white/30 blur-md" />
          <span className="pointer-events-none absolute inset-[1px] rounded-full border border-white/15" />
          <CalendarDays size={17} strokeWidth={1.8} className="relative z-10 shrink-0 text-[#ffe39b] transition-transform group-hover:scale-110" />
          <span className="relative z-10 hidden whitespace-nowrap font-serif text-sm font-semibold sm:inline">Calendar</span>
          <span
            className={[
              "pointer-events-none absolute bottom-full left-1/2 z-[100] mb-3 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[#d9bd79] bg-gradient-to-br from-[#173e73] to-[#071a38] px-3 py-1.5 text-xs font-serif font-semibold text-[#fff4d7] shadow-[0_0_14px_rgba(232,200,121,0.45)] transition-all duration-200",
              activeTooltip === "Calendar" ? "translate-y-0 scale-100 opacity-100" : "translate-y-1 scale-95 opacity-0",
              "sm:group-hover:translate-y-0 sm:group-hover:scale-100 sm:group-hover:opacity-100",
            ].join(" ")}
          >
            Calendar
            <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-[#d9bd79] bg-[#102b57]" />
          </span>
        </button>

        {/* Duas */}
        <button
          type="button"
          aria-label="Duas"
          onTouchStart={() => {
            setActiveTooltip("Duas");
            clearTimeout(tooltipTimerRef.current);
            tooltipTimerRef.current = setTimeout(() => setActiveTooltip(""), 1800);
          }}
          onClick={() => {
            setShowRamadanCalendar(false);
            setActiveSection("duas");
          }}
          className="group relative z-10 flex h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-full border border-[#d9bd79]/70 bg-gradient-to-br from-[#527db5] via-[#173e73] to-[#071a38] px-1 text-[#fff4d7] shadow-[inset_2px_2px_5px_rgba(255,255,255,0.4),inset_-3px_-4px_8px_rgba(0,0,0,0.55),0_3px_8px_rgba(0,0,0,0.4)] transition-all duration-300 hover:-translate-y-1 hover:border-[#ffe6a5] hover:shadow-[0_0_15px_rgba(142,216,192,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c879] active:scale-95 sm:h-11 sm:flex-none sm:px-6"
        >
          <span className="pointer-events-none absolute left-[18%] top-0.5 h-2 w-8 rounded-full bg-white/30 blur-md" />
          <span className="pointer-events-none absolute inset-[1px] rounded-full border border-white/15" />
          <BookOpenText size={17} strokeWidth={1.8} className="relative z-10 shrink-0 text-[#a4f1d7] transition-transform group-hover:scale-110" />
          <span className="relative z-10 hidden whitespace-nowrap font-serif text-sm font-semibold sm:inline">Duas</span>
          <span
            className={[
              "pointer-events-none absolute bottom-full left-1/2 z-[100] mb-3 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[#d9bd79] bg-gradient-to-br from-[#173e73] to-[#071a38] px-3 py-1.5 text-xs font-serif font-semibold text-[#fff4d7] shadow-[0_0_14px_rgba(142,216,192,0.45)] transition-all duration-200",
              activeTooltip === "Duas" ? "translate-y-0 scale-100 opacity-100" : "translate-y-1 scale-95 opacity-0",
              "sm:group-hover:translate-y-0 sm:group-hover:scale-100 sm:group-hover:opacity-100",
            ].join(" ")}
          >
            Duas
            <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-[#d9bd79] bg-[#102b57]" />
          </span>
        </button>

        {/* Books */}
        <button
          type="button"
          aria-label="Books"
          onTouchStart={() => {
            setActiveTooltip("Books");
            clearTimeout(tooltipTimerRef.current);
            tooltipTimerRef.current = setTimeout(() => setActiveTooltip(""), 1800);
          }}
          onClick={() => {
            setShowRamadanCalendar(false);
            setActiveSection("books");
          }}
          className="group relative z-10 flex h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-full border border-[#d9bd79]/70 bg-gradient-to-br from-[#527db5] via-[#173e73] to-[#071a38] px-1 text-[#fff4d7] shadow-[inset_2px_2px_5px_rgba(255,255,255,0.4),inset_-3px_-4px_8px_rgba(0,0,0,0.55),0_3px_8px_rgba(0,0,0,0.4)] transition-all duration-300 hover:-translate-y-1 hover:border-[#ffe6a5] hover:shadow-[0_0_15px_rgba(232,166,107,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c879] active:scale-95 sm:h-11 sm:flex-none sm:px-6"
        >
          <span className="pointer-events-none absolute left-[18%] top-0.5 h-2 w-8 rounded-full bg-white/30 blur-md" />
          <span className="pointer-events-none absolute inset-[1px] rounded-full border border-white/15" />
          <BookMarked size={17} strokeWidth={1.8} className="relative z-10 shrink-0 text-[#ffc18c] transition-transform group-hover:scale-110" />
          <span className="relative z-10 hidden whitespace-nowrap font-serif text-sm font-semibold sm:inline">Books</span>
          <span
            className={[
              "pointer-events-none absolute bottom-full left-1/2 z-[100] mb-3 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[#d9bd79] bg-gradient-to-br from-[#173e73] to-[#071a38] px-3 py-1.5 text-xs font-serif font-semibold text-[#fff4d7] shadow-[0_0_14px_rgba(232,166,107,0.45)] transition-all duration-200",
              activeTooltip === "Books" ? "translate-y-0 scale-100 opacity-100" : "translate-y-1 scale-95 opacity-0",
              "sm:group-hover:translate-y-0 sm:group-hover:scale-100 sm:group-hover:opacity-100",
            ].join(" ")}
          >
            Books
            <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-[#d9bd79] bg-[#102b57]" />
          </span>
        </button>

        {/* Settings */}
        <button
          type="button"
          aria-label="Settings"
          onTouchStart={() => {
            setActiveTooltip("Settings");
            clearTimeout(tooltipTimerRef.current);
            tooltipTimerRef.current = setTimeout(() => setActiveTooltip(""), 1800);
          }}
          onClick={() => {
            setShowRamadanCalendar(false);
            const isOpening = activeSection !== "settings";
            setActiveSection(isOpening ? "settings" : "");

            if (isOpening) {
              setNotification({ message: "Scroll down to manage your app", type: "success" });
              setTimeout(() => setNotification({ message: "", type: "success" }), 5000);
              setTimeout(() => {
                window.scrollTo({
                  top: document.documentElement.scrollHeight * 0.5,
                  behavior: "smooth",
                });
              }, 150);
            } else {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="group relative z-10 flex h-10 min-w-0 flex-1 items-center justify-center gap-2 rounded-full border border-[#d9bd79]/70 bg-gradient-to-br from-[#527db5] via-[#173e73] to-[#071a38] px-1 text-[#fff4d7] shadow-[inset_2px_2px_5px_rgba(255,255,255,0.4),inset_-3px_-4px_8px_rgba(0,0,0,0.55),0_3px_8px_rgba(0,0,0,0.4)] transition-all duration-300 hover:-translate-y-1 hover:border-[#ffe6a5] hover:shadow-[0_0_15px_rgba(214,181,239,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c879] active:scale-95 sm:h-11 sm:flex-none sm:px-6"
        >
          <span className="pointer-events-none absolute left-[18%] top-0.5 h-2 w-8 rounded-full bg-white/30 blur-md" />
          <span className="pointer-events-none absolute inset-[1px] rounded-full border border-white/15" />
          <Settings size={17} strokeWidth={1.8} className="relative z-10 shrink-0 text-[#e7c8ff] transition-transform duration-500 group-hover:rotate-45" />
          <span className="relative z-10 hidden whitespace-nowrap font-serif text-sm font-semibold sm:inline">Settings</span>
          <span
            className={[
              "pointer-events-none absolute bottom-full left-1/2 z-[100] mb-3 -translate-x-1/2 whitespace-nowrap rounded-lg border border-[#d9bd79] bg-gradient-to-br from-[#173e73] to-[#071a38] px-3 py-1.5 text-xs font-serif font-semibold text-[#fff4d7] shadow-[0_0_14px_rgba(214,181,239,0.45)] transition-all duration-200",
              activeTooltip === "Settings" ? "translate-y-0 scale-100 opacity-100" : "translate-y-1 scale-95 opacity-0",
              "sm:group-hover:translate-y-0 sm:group-hover:scale-100 sm:group-hover:opacity-100",
            ].join(" ")}
          >
            Settings
            <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-[#d9bd79] bg-[#102b57]" />
          </span>
        </button>
      </div>


      {/* Qibla Compass Modal */}
      {activeSection === "qibla" && (
        <div
          className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-black/60 px-3 py-3 backdrop-blur-sm"
          onClick={() => setActiveSection("")}
        >
          <div
            className="relative my-auto min-h-[500px] w-full max-w-md shrink-0 overflow-y-auto rounded-2xl bg-gradient-to-b from-[#fffdf6] to-[#f5efdf] p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveSection("")}
              className="absolute right-7 top-7 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-[#c5a45e]/50 text-lg text-white transition bg-red-500 hover:bg-red-300"
              aria-label="Close Qibla"
            >
              ×
            </button>

            <QiblaCompass
              coordinates={activeCoordinates}
              cityName={currentCity}
              sharedHeading={deviceHeading}
              sharedQiblaBearing={getQiblaBearing()}
            />
          </div>
        </div>
      )}

      {/* Prayer time */}
      <main className="mx-auto w-full max-w-5xl px-0 py-10">
        {/* Prayer Times */}
        <section className="relative mx-auto mb-8 w-full max-w-5xl rounded-[28px] border-[3px] border-double border-[#c5a45e] bg-[#fdfbf5]/60 px-3 py-5 shadow-[0_8px_28px_rgba(139,107,50,0.10)] sm:px-6 sm:py-7">
          {/* Delicate certificate-style ornamental frame */}
          <div className="pointer-events-none absolute inset-2 rounded-[22px] border border-[#c5a45e]/50" />

          {/* Elegant Section Heading */}
          <div className="relative mb-6 hidden overflow-hidden rounded-2xl border border-[#c5a45e]/50 bg-gradient-to-b from-[#fffdf8] to-[#f6efdf] px-5 py-6 text-center shadow-[0_5px_18px_rgba(139,107,50,0.10)] md:block">
            <div className="mb-3 flex items-center justify-center gap-3 text-xs font-medium tracking-[0.3em] text-[#a47c37]">
              <span className="h-px w-10 bg-[#c5a45e]/70" />
              <span>۞ YOUR DAILY WORSHIP ۞</span>
              <span className="h-px w-10 bg-[#c5a45e]/70" />
            </div>

            <h2 className="font-serif text-2xl font-bold tracking-wide text-[#173d72] sm:text-3xl">
              Today's Prayer Times
            </h2>

            <button
              type="button"
              onClick={openQiblaCompass}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#c5a45e]/60 bg-[#173d72] px-5 py-2 text-sm text-[#f4dfa9] shadow-sm transition-all duration-200 hover:border-[#e5c77f] hover:bg-[#245ca3]"
            >
              <Compass size={16} strokeWidth={1.6} />
              <span className="font-serif tracking-wide">Find Qibla</span>
            </button>
          </div>

          {/* Loading State */}
          {prayerLoading && (
            <div className="rounded-2xl border border-[#cbd9ec] bg-[#fffdf7] px-5 py-10 text-center shadow-sm">
              <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#cbd9ec] border-t-[#173d72]" />
              <p className="text-sm font-medium text-[#8b7040]">
                Loading prayer times...
              </p>
            </div>
          )}

          {/* Empty State */}
          {!prayerLoading && !prayerTimes && (
            <div className="rounded-2xl border border-[#cbd9ec] bg-[#fffdf7] px-5 py-10 text-center shadow-sm">
              <div className="mb-3 text-3xl text-[#b18b45]">✧</div>
              <p className="font-serif text-lg text-[#173d72]">
                Your Prayer Schedule
              </p>
              <p className="mt-2 text-sm text-[#667995]">
                Select or detect a location to see prayer times.
              </p>
            </div>
          )}

          {/* Prayer Cards */}

          {prayerTimes && (
            <>
              {/* MOBILE PRAYER TIMETABLE */}
              <div className="md:hidden relative isolate overflow-hidden rounded-[26px] border border-[#c5a45e] bg-[#f3eee3] p-4 text-[#674b31] shadow-xl">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10 opacity-[0.12]"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at center, #a88a60 1px, transparent 1px)",
                    backgroundSize: "18px 18px",
                  }}
                />

                {/* Minimal live Qibla arrow — tap to open the full compass. */}
                <button
                  type="button"
                  onClick={openQiblaCompass}
                  aria-label="Open full Qibla compass"
                  title="Live Qibla direction — tap to open the full compass"
                  className="absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a66e28]"
                >
                  <div className="relative flex items-center justify-center">
                    {/* Rotating arrow and Kaaba together */}

                    <div className="relative flex items-center justify-center">
                      {/* Rotate the Kaaba and arrow together */}
                      <div
                        className="relative flex items-center justify-center"
                        style={{
                          transform: `rotate(${getCompassNeedleRotation()}deg)`,
                          transformOrigin: "center center",
                          transition: "transform 0.15s ease-out",
                        }}
                      >
                        {/* Arrow */}
                        {/* <Navigation
                            className="YOUR_EXISTING_NAVIGATION_CLASSES"
                          /> */}

                        {/* Single rotating Qibla arrow + Kaaba */}
                        <div
                          className="flex items-center justify-center"
                          style={{
                            transform: `rotate(${getCompassNeedleRotation() + 30}deg)`,
                            transformOrigin: "center center",
                            transition: "transform 0.15s ease-out",
                          }}
                        >
                          <svg
                            viewBox="0 0 100 145"
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-10 w-8"
                            style={{
                              transform: `rotate(${getCompassNeedleRotation()}deg)`,
                              transformOrigin: "center center",
                              transition: "transform 0.15s ease-out",
                            }}
                          >
                            <path
                              d="M50 4 L88 65 L50 48 L12 65 Z"
                              fill="#171717"
                              stroke="#B58A36"
                              strokeWidth="2"
                              strokeLinejoin="round"
                            />

                            <path
                              d="M8 76 L50 53 L92 76 L92 119 L50 143 L8 119 Z"
                              fill="#171717"
                              stroke="#B58A36"
                              strokeWidth="2"
                              strokeLinejoin="round"
                            />

                            <path
                              d="M9 88 L50 111 L91 88"
                              fill="none"
                              stroke="#E5B83B"
                              strokeWidth="6"
                            />

                            <rect
                              x="64"
                              y="105"
                              width="10"
                              height="13"
                              fill="#D6AD50"
                              stroke="#A87922"
                              strokeWidth="1"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>

                {/* Day and Hijri date */}
                <div className="text-center">
                  <p className="font-serif text-xl text-[#75583a]">
                    {currentTime.toLocaleDateString("en-US", {
                      weekday: "long",
                      timeZone: selectedTimezone,
                    })}
                  </p>
                  <p className="mt-1 font-serif text-sm text-[#8b704d]">
                    {calendarDates.lunar.day} {calendarDates.lunar.month}{" "}
                    {calendarDates.lunar.year}
                  </p>
                  <div className="mx-auto mt-3 h-px w-32 bg-[#c5a45e]/70" />
                </div>

                {/* Next prayer and live clock */}
                <div className="mt-5 grid grid-cols-2 items-center gap-3">
                  <div className="text-center">
                    <p className="text-xs font-medium text-[#687d98]">
                      Next Prayer
                    </p>
                    <p className="mt-1 font-serif text-2xl font-bold text-[#81552c]">
                      {nextPrayer?.time.toLocaleTimeString("en-US", {
                        timeZone: selectedTimezone,
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#876440]">
                      {nextPrayer?.name}
                    </p>
                  </div>

                  <div className="text-center">
                    <p className="text-xs font-medium text-[#687d98]">
                      Current Time
                    </p>
                    <p
                      className="mt-1 text-3xl font-bold tabular-nums tracking-wider text-[#49301e]"
                      style={{ fontFamily: "'Orbitron', sans-serif" }}
                    >
                      {currentTime
                        .toLocaleTimeString("en-US", {
                          timeZone: selectedTimezone,
                          hour: "numeric",
                          minute: "2-digit",
                        })
                        .replace(/\s?(AM|PM)/, "")}
                    </p>
                    <p className="text-xs font-semibold text-[#687d98]">
                      {currentTime
                        .toLocaleTimeString("en-US", {
                          timeZone: selectedTimezone,
                          hour: "2-digit",
                          hour12: true,
                        })
                        .slice(-2)}
                    </p>
                  </div>
                </div>

                {/* Countdown */}
                {nextPrayer && (
                  <div className="mt-4 rounded-xl border border-[#c5a45e]/50 bg-[#e9dfce] px-3 py-3 text-center">
                    <p className="text-[10px] font-semibold tracking-[0.25em] text-[#687d98]">
                      TIME REMAINING
                    </p>
                    <p
                      className="mt-1 text-4xl font-bold tabular-nums tracking-[0.12em] text-[#50351f]"
                      style={{ fontFamily: "'Orbitron', sans-serif" }}
                    >
                      {getCountdown()}
                    </p>
                  </div>
                )}

                {/* Decorative divider */}
                <div className="my-5 flex items-center gap-3">
                  <span className="h-px flex-1 bg-[#c5a45e]/70" />
                  <span className="text-lg text-[#a17b46]">۞</span>
                  <span className="h-px flex-1 bg-[#c5a45e]/70" />
                </div>

                {/* Prayer times with mobile-only per-prayer Adhan controls */}
                <div className="space-y-1">
                  {prayers.map((prayer) => {
                    const PrayerIcon = prayer.icon;
                    const supportsAdhan = prayer.name !== "Sunrise";
                    const isFajrPrayer = prayer.name === "Fajr";
                    const availableRecordings = isFajrPrayer
                      ? fajrAdhanOptions
                      : regularAdhanOptions;
                    const prayerSetting = perPrayerAdhanSettings[prayer.name] || {};
                    const defaultRecording = isFajrPrayer ? fajrAdhanSrc : regularAdhanSrc;
                    const selectedRecording = prayerSetting.src || defaultRecording;
                    const prayerEnabled = prayerSetting.enabled !== false;

                    return (
                      <div
                        key={prayer.name}
                        className={`rounded-lg px-3 py-2 ${
                          currentPrayer?.name === prayer.name
                            ? "border border-[#c5a45e]/60 bg-[#e8dcc5]"
                            : "border-b border-[#c5a45e]/20"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <PrayerIcon className="h-5 w-5 shrink-0 text-[#b58a43]" />
                            <span className="font-serif text-base font-medium text-[#795738]">
                              {prayer.name}
                            </span>
                          </div>

                          <span
                            className="text-lg font-bold tabular-nums tracking-wider text-[#49301e]"
                            style={{ fontFamily: "'Orbitron', sans-serif" }}
                          >
                            {formatTime(prayer.time)}
                          </span>
                        </div>

                        {supportsAdhan && (
                          <div className="mt-2 flex items-center gap-2 border-t border-[#c5a45e]/20 pt-2">
                            <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#795738]">
                              <input
                                type="checkbox"
                                checked={prayerEnabled}
                                onChange={(event) =>
                                  updatePerPrayerAdhanSetting(prayer.name, {
                                    enabled: event.target.checked,
                                  })
                                }
                                className="h-3.5 w-3.5 accent-[#174b3a]"
                                aria-label={`Enable Adhan for ${prayer.name}`}
                              />
                              Adhan
                            </label>

                            <select
                              value={selectedRecording}
                              onChange={(event) =>
                                updatePerPrayerAdhanSetting(prayer.name, {
                                  src: event.target.value,
                                })
                              }
                              disabled={!prayerEnabled || availableRecordings.length === 0}
                              aria-label={`Select Adhan recording for ${prayer.name}`}
                              className="min-w-0 flex-1 rounded-md border border-[#c5a45e]/50 bg-[#fffdf7]/90 px-2 py-1.5 text-[11px] text-[#674b31] outline-none focus:border-[#a47c37] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {availableRecordings.length === 0 ? (
                                <option value="">No recordings available</option>
                              ) : (
                                <>
                                  <option value={defaultRecording}>
                                    {isFajrPrayer ? "Default Fajr Adhan" : "Default Adhan"}
                                  </option>
                                  {availableRecordings.map((option) => (
                                    <option key={option.id} value={option.src}>
                                      {option.name}
                                    </option>
                                  ))}
                                </>
                              )}
                            </select>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {/* Footer */}
                <div className="mt-5 text-center">
                  <p className="font-serif text-lg !text-blue-700">
                    ﴾ إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا
                    مَوْقُوتًا ﴿
                  </p>
                </div>
              </div>

              {/* DESKTOP PRAYER CARDS - ORIGINAL DESIGN */}
              <div className="hidden md:grid grid-cols-2 gap-2 sm:gap-5 lg:grid-cols-3">
                {prayers.map((prayer) => {
                  const scenes = {
                    Fajr: {
                      sky: "from-[#101b3d] via-[#394d78] to-[#d18b82]",
                      caption: "First Light",
                      celestial: "☾",
                      celestialStyle:
                        "text-[#fff1c5] shadow-[0_0_35px_12px_rgba(255,235,180,0.18)]",
                      stars: true,
                      sun: false,
                      glow: "bg-[#e4a58a]/30",
                      horizon: "from-[#273b59] to-[#6c647d]",
                    },
                    Sunrise: {
                      sky: "from-[#667b9d] via-[#e7a16d] to-[#ffe0a3]",
                      caption: "A New Beginning",
                      celestial: "☀",
                      celestialStyle:
                        "text-[#fff2b0] shadow-[0_0_55px_22px_rgba(255,207,117,0.5)]",
                      stars: false,
                      sun: true,
                      glow: "bg-[#ffcf85]/40",
                      horizon: "from-[#8b665a] to-[#e4a66e]",
                    },
                    Dhuhr: {
                      sky: "from-[#2775ae] via-[#75b9df] to-[#d8e9e9]",
                      caption: "Radiance of Day",
                      celestial: "☀",
                      celestialStyle:
                        "text-[#fff4c4] shadow-[0_0_55px_24px_rgba(255,235,160,0.45)]",
                      stars: false,
                      sun: true,
                      glow: "bg-[#fff1b5]/40",
                      horizon: "from-[#527c78] to-[#8ba88a]",
                    },
                    Asr: {
                      sky: "from-[#617a9c] via-[#d99a69] to-[#f4d1a0]",
                      caption: "Afternoon Serenity",
                      celestial: "☀",
                      celestialStyle:
                        "text-[#fff0bf] shadow-[0_0_45px_18px_rgba(255,213,145,0.4)]",
                      stars: false,
                      sun: true,
                      glow: "bg-[#f5c48b]/40",
                      horizon: "from-[#655b4c] to-[#c18a61]",
                    },
                    Maghrib: {
                      sky: "from-[#34385d] via-[#bd665b] to-[#f2a45e]",
                      caption: "Golden Sunset",
                      celestial: "☼",
                      celestialStyle:
                        "text-[#ffe0a0] shadow-[0_0_45px_20px_rgba(255,166,91,0.4)]",
                      stars: false,
                      sun: true,
                      glow: "bg-[#ffb66e]/40",
                      horizon: "from-[#47394a] to-[#a45c4c]",
                    },
                    Isha: {
                      sky: "from-[#071329] via-[#142b50] to-[#34476b]",
                      caption: "Under the Stars",
                      celestial: "☾",
                      celestialStyle:
                        "text-[#fff1c5] shadow-[0_0_35px_12px_rgba(255,235,180,0.18)]",
                      stars: true,
                      sun: false,
                      glow: "bg-[#526a91]/20",
                      horizon: "from-[#101e35] to-[#263c50]",
                    },
                  };

                  const scene = scenes[prayer.name] || scenes.Dhuhr;

                  return (
                    <div
                      key={prayer.name}
                      className="group relative overflow-hidden rounded-t-[125px] rounded-b-2xl border-2 border-[#c5a45e] bg-[#173d72] p-2 shadow-[0_7px_22px_rgba(13,42,83,0.20)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(155,125,65,0.25)]"
                    >
                      <div
                        className={`relative min-h-[230px] sm:min-h-[275px] overflow-hidden rounded-t-[90px] sm:rounded-t-[115px] rounded-b-xl bg-gradient-to-b ${scene.sky}`}
                      >
                        {/* Atmospheric glow */}
                        <div
                          className={`absolute left-1/2 top-[24%] h-32 w-32 -translate-x-1/2 rounded-full blur-3xl ${scene.glow}`}
                        />

                        {/* Stars */}
                        {scene.stars && (
                          <div className="absolute inset-0 text-[#fff3d0]">
                            {[
                              ["15%", "17%"],
                              ["28%", "30%"],
                              ["72%", "16%"],
                              ["83%", "35%"],
                              ["42%", "12%"],
                              ["64%", "43%"],
                              ["20%", "47%"],
                              ["91%", "12%"],
                            ].map(([left, top], i) => (
                              <span
                                key={i}
                                className="absolute text-xs opacity-80"
                                style={{ left, top }}
                              >
                                ✦
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Sun or crescent */}
                        <div className="absolute left-1/2 top-[8%] -translate-x-1/2">
                          <div
                            className={`flex h-16 w-16 items-center justify-center bg-transparent rounded-full `}
                          >
                            <span className="text-5xl">{scene.celestial}</span>
                          </div>
                        </div>

                        {/* Soft clouds */}
                        <div className="absolute left-[8%] top-[42%] h-4 w-20 rounded-full bg-white/20 blur-md" />
                        <div className="absolute right-[8%] top-[48%] h-3 w-16 rounded-full bg-white/20 blur-md" />

                        {/* Distant mountains */}
                        <div
                          className={`absolute bottom-[24%] h-20 w-full bg-gradient-to-t ${scene.horizon}`}
                          style={{
                            clipPath:
                              "polygon(0 75%, 18% 30%, 32% 65%, 52% 12%, 70% 62%, 86% 25%, 100% 70%, 100% 100%, 0 100%)",
                          }}
                        />

                        {/* Mosque silhouette */}
                        <div className="absolute bottom-[15%] left-0 right-0 z-[2] flex items-end justify-center text-[#102b57]">
                          <svg
                            viewBox="0 0 300 150"
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-full max-w-[280px] translate-y-3 drop-shadow-lg opacity-70"
                            fill="currentColor"
                          >
                            <defs>
                              <linearGradient
                                id="mosqueBody"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                              >
                                <stop offset="0%" stopColor="#245ca3" />
                                <stop offset="100%" stopColor="#102b57" />
                              </linearGradient>

                              <linearGradient
                                id="mosqueDome"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                              >
                                <stop offset="0%" stopColor="#d8bd78" />
                                <stop offset="100%" stopColor="#8e713e" />
                              </linearGradient>

                              <linearGradient
                                id="mosqueGold"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1"
                              >
                                <stop offset="0%" stopColor="#f2d995" />
                                <stop offset="100%" stopColor="#b18b45" />
                              </linearGradient>
                            </defs>

                            {/* Main mosque building */}
                            <path
                              d="M35 150V85H265V150Z"
                              fill="url(#mosqueBody)"
                            />

                            {/* Main dome */}
                            <path
                              d="M105 85C105 45 125 20 150 20C175 20 195 45 195 85Z"
                              fill="url(#mosqueDome)"
                              stroke="#b18b45"
                              strokeWidth="2"
                            />

                            {/* Main dome crescent */}
                            <path
                              d="M150 20V12"
                              stroke="#e5ca83"
                              strokeWidth="2"
                            />
                            <path
                              d="M150 1C140 1 137 12 144 18C141 10 148 5 156 9C155 4 153 1 150 1Z"
                              fill="#f2d995"
                            />

                            {/* Side domes */}
                            <path
                              d="M45 85C45 62 57 48 70 48C83 48 95 62 95 85Z"
                              fill="url(#mosqueDome)"
                            />
                            <path
                              d="M205 85C205 62 217 48 230 48C243 48 255 62 255 85Z"
                              fill="url(#mosqueDome)"
                            />

                            {/* Left minaret */}
                            <path
                              d="M15 150V40H30V150Z"
                              fill="url(#mosqueBody)"
                            />
                            <path
                              d="M10 40H35L22.5 18Z"
                              fill="url(#mosqueDome)"
                            />
                            <path
                              d="M22.5 18V10"
                              stroke="#e5ca83"
                              strokeWidth="2"
                            />
                            <path
                              d="M22.5 2C16 2 13 10 17 15C15 8 21 4 27 7C26 4 24 2 22.5 2Z"
                              fill="#f2d995"
                            />
                            <path
                              d="M8 65H37M8 72H37"
                              stroke="#d8bd78"
                              strokeWidth="2"
                            />

                            {/* Right minaret */}
                            <path
                              d="M270 150V40H285V150Z"
                              fill="url(#mosqueBody)"
                            />
                            <path
                              d="M265 40H290L277.5 18Z"
                              fill="url(#mosqueDome)"
                            />
                            <path
                              d="M277.5 18V10"
                              stroke="#e5ca83"
                              strokeWidth="2"
                            />
                            <path
                              d="M277.5 2C271 2 268 10 272 15C270 8 276 4 282 7C281 4 279 2 277.5 2Z"
                              fill="#f2d995"
                            />
                            <path
                              d="M263 65H292M263 72H292"
                              stroke="#d8bd78"
                              strokeWidth="2"
                            />

                            {/* Main entrance arch */}
                            <path
                              d="M125 150V112C125 94 137 82 150 82C163 82 175 94 175 112V150Z"
                              fill="#091a38"
                              stroke="#d8bd78"
                              strokeWidth="2"
                            />

                            {/* Windows */}
                            <path
                              d="M55 110V98C55 89 62 83 69 83C76 83 83 89 83 98V110Z"
                              fill="#d8bd78"
                              opacity=".8"
                            />
                            <path
                              d="M217 110V98C217 89 224 83 231 83C238 83 245 89 245 98V110Z"
                              fill="#d8bd78"
                              opacity=".8"
                            />
                            <path
                              d="M90 110V100C90 92 96 87 102 87C108 87 114 92 114 100V110Z"
                              fill="#d8bd78"
                              opacity=".7"
                            />
                            <path
                              d="M186 110V100C186 92 192 87 198 87C204 87 210 92 210 100V110Z"
                              fill="#d8bd78"
                              opacity=".7"
                            />

                            {/* Gold architectural details */}
                            <path
                              d="M35 85H265"
                              stroke="url(#mosqueGold)"
                              strokeWidth="3"
                            />
                            <path
                              d="M35 115H125M175 115H265"
                              stroke="#d8bd78"
                              strokeWidth="1.5"
                            />
                            <path
                              d="M105 85H195"
                              stroke="#f2d995"
                              strokeWidth="2"
                            />
                          </svg>
                        </div>

                        {/* Foreground landscape */}
                        <div className="absolute bottom-0 h-[25%] w-full bg-gradient-to-t from-[#091a38] via-[#173d72] to-[#173d72]/80" />

                        {/* Prayer information */}
                        <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#091a38] via-[#173d72]/90 to-transparent px-3 pb-6 pt-12 text-center">
                          <h3 className="font-serif text-2xl font-semibold tracking-wide text-[#fff4d7]">
                            {prayer.name}
                          </h3>

                          <div className="my-2 flex items-center justify-center gap-2">
                            <div className="h-px w-8 bg-[#d8bd78]" />
                            <span className="text-xs text-[#e6ce91]">✧</span>
                            <div className="h-px w-8 bg-[#d8bd78]" />
                          </div>

                          <p
                            className="text-1xl sm:text-3xl font-bold tabular-nums tracking-wider text-[#fff1c9]"
                            style={{ fontFamily: "'Orbitron', sans-serif" }}
                          >
                            {formatTime(prayer.time)}
                          </p>
                        </div>

                        {/* Delicate inner gold arch */}
                        <div className="pointer-events-none absolute inset-2 rounded-t-[105px] rounded-b-lg border border-[#e5ca83]/60" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Next Prayer Time - DESKTOP ONLY (mobile has its own countdown above) */}
              {nextPrayer && (
                <div className="hidden md:block relative mb-8 mt-4 overflow-hidden rounded-[2rem] border border-[#c5a45e]/70 bg-gradient-to-br from-[#102b57] via-[#1d4f91] to-[#0b2348] px-6 py-9 text-center text-[#fff7e5] shadow-[0_12px_35px_rgba(8,27,57,0.25)] sm:px-10">
                  {/* Decorative background details */}
                  <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full border border-[#d8bd7b]/15" />
                  <div className="pointer-events-none absolute -right-16 -bottom-16 h-56 w-56 rounded-full border border-[#d8bd7b]/15" />

                  <div className="relative mx-auto max-w-xl">
                    {/* Gold ornament */}
                    <div className="mb-4 flex items-center justify-center gap-3 text-[#d9bd79]">
                      <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#d9bd79]" />
                      <span className="text-xl">✧</span>
                      <span className="text-xs tracking-[0.35em]">
                        NEXT PRAYER
                      </span>
                      <span className="text-xl">✧</span>
                      <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#d9bd79]" />
                    </div>

                    {/* Prayer name */}
                    <h3 className="font-serif text-3xl font-semibold tracking-wide text-[#fff3d4] sm:text-5xl">
                      {nextPrayer.name}
                    </h3>

                    {/* Prayer time */}
                    <p className="mt-3 text-base tracking-[0.15em] text-[#e5d5a9]">
                      {nextPrayer.time.toLocaleTimeString([], {
                        timeZone: selectedTimezone,
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>

                    {/* Countdown */}
                    <div className="rounded-2xl mt-4 border border-[#d9bd79]/35 bg-black/15 px-5 py-5 shadow-inner">
                      <p className="mb-2 text-[10px] font-medium tracking-[0.35em] text-[#d9bd79]">
                        TIME REMAINING
                      </p>

                      <p
                        className="text-4xl font-semibold tabular-nums tracking-[0.12em] text-white sm:text-5xl"
                        style={{ fontFamily: "'Orbitron', sans-serif" }}
                      >
                        {getCountdown()}
                      </p>
                    </div>

                    <div className="mt-4 text-lg text-[#d9bd79]">☾ ✧ ☽</div>
                  </div>
                </div>
              )}

              {/* MONTHLY QAMARI CALENDAR - RESPONSIVE */}
              <section className=" overflow-hidden rounded-2xl mt-4 border border-[#c5a45e]/70 bg-[#fffaf0] text-[#34445e] shadow-[0_8px_25px_rgba(13,42,83,0.14)]">
                <div className="bg-gradient-to-r from-[#173d72] to-[#245ca3] px-4 py-2 text-center text-[#fff4d7]">
                  <p className="text-[15px] font-semibold tracking-[0.28em] text-[#e3ca8d]">
                  {qamariCalendar.year}  تقويم
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-semibold">
                    {qamariCalendar.month} 
                  </h2>
                </div>
                <div className="p-2 sm:p-4">
                  <div className="grid grid-cols-7 gap-1 text-center">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                      (day) => (
                        <div
                          key={day}
                          className="py-2 text-[10px] font-bold uppercase tracking-wide text-[#687d98] sm:text-xs"
                        >
                          {day}
                        </div>
                      ),
                    )}
                    {Array.from({ length: qamariCalendar.offset }, (_, i) => (
                      <div
                        key={`empty-${i}`}
                        aria-hidden="true"
                        className="min-h-[66px] sm:min-h-[82px]"
                      />
                    ))}
                    {qamariCalendar.days.map((day) => (
                      <div
                        key={day.hijriDay}
                        className={`flex min-h-[66px] flex-col items-center justify-center rounded-lg border px-0.5 py-1 sm:min-h-[82px] sm:rounded-xl sm:py-2 ${day.isToday ? "border-[#b18b45] bg-[#173d72] text-white shadow-md ring-2 ring-[#d8bd78]/60" : "border-[#dce5f0] bg-[#edf3fb] text-[#34445e]"}`}
                        aria-current={day.isToday ? "date" : undefined}
                      >
                        <span
                          className={`text-lg font-bold leading-tight tabular-nums sm:text-2xl ${day.isToday ? "text-[#fff1c9]" : "text-[#173d72]"}`}
                        >
                          {day.hijriDay}
                        </span>
                        <span
                          className={`mt-1 text-[9px] leading-tight sm:text-[11px] ${day.isToday ? "text-[#ead9ad]" : "text-[#6b7e99]"}`}
                        >
                          {day.solarDay} {day.solarMonth}
                        </span>
                        <span
                          className={`text-[9px] leading-tight sm:text-[11px] ${day.isToday ? "text-white/75" : "text-[#8290a5]"}`}
                        >
                          {day.gregorianMonth} {day.gregorianDay}
                        </span>
                        {day.isToday && (
                          <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wider text-[#f1d58e]">
                            Today
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-[#d6e1ef] pt-3 text-[10px] text-[#8a7657] sm:text-xs">
                    <span>
                      <strong className="text-[#173d72]">Large:</strong> Qamari
                    </span>
                    <span>
                      <strong className="text-[#6b7e99]">Small:</strong> Shamsi
                    </span>
                    <span>
                      <strong className="text-[#8290a5]">Small:</strong> Miladi
                    </span>
                  </div>
                </div>
              </section>
            </>
          )}
        </section>

        {activeSection === "settings" && (
          <>
            {/* Location and Settings */}

            <section className="mb-6 mx-auto max-w-5xl rounded-2xl border border-[#cbd9ec] bg-[#fffdf8] p-4 shadow-[0_4px_18px_rgba(155,125,65,0.10)] sm:p-5">
              {/* Section Heading */}
              <div className="mb-5 text-center">
                <div className="mb-1 text-xs font-medium tracking-[0.25em] text-[#b18b45]">
                  ✧ GLOBAL ADHAN ✧
                </div>
                <h2 className="text-xl font-semibold tracking-wide text-[#173d72]">
                  Location & Settings
                </h2>
                <p className="mt-1 text-xs text-[#667995]">
                  Choose your location and prayer calculation method
                </p>
                <div className="mx-auto mt-3 h-px w-20 bg-gradient-to-r from-transparent via-[#c5a45e] to-transparent" />
              </div>

              {/* Calculation Settings */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
                {/* Calculation Method */}
                <div>
                  <label
                    htmlFor="calculationMethod"
                    className="mb-1.5 block text-xs font-semibold tracking-wide text-[#526985]"
                  >
                    Calculation Method
                  </label>

                  <select
                    id="calculationMethod"
                    value={calculationMethod}
                    onChange={handleCalculationMethodChange}
                    className="w-full max-w-sm rounded-lg border border-[#d2ddec] bg-white px-3 py-2 text-sm text-[#334765] shadow-sm outline-none transition focus:border-[#b89550] focus:ring-2 focus:ring-[#eadbb8]"
                  >
                    <option value="2">ISNA (North America)</option>
                    <option value="1">
                      University of Islamic Sciences, Karachi
                    </option>
                    <option value="3">Muslim World League</option>
                    <option value="4">Umm Al-Qura University, Makkah</option>
                    <option value="5">Egyptian General Authority</option>
                  </select>
                </div>

                {/* Asr Method */}
                <div>
                  <label
                    htmlFor="asrMethod"
                    className="mb-1.5 block text-xs font-semibold tracking-wide text-[#526985]"
                  >
                    Asr Calculation
                  </label>

                  <select
                    id="asrMethod"
                    value={asrMethod}
                    onChange={(event) => {
                      const method = event.target.value;
                      setAsrMethod(method);

                      if (activeCoordinates) {
                        getPrayerTimes(
                          activeCoordinates.latitude,
                          activeCoordinates.longitude,
                          calculationMethod,
                          method,
                        );
                      }
                    }}
                    className="w-full max-w-sm rounded-lg border border-[#d2ddec] bg-white px-3 py-2 text-sm text-[#334765] shadow-sm outline-none transition focus:border-[#b89550] focus:ring-2 focus:ring-[#eadbb8]"
                  >
                    <option value="0">
                      Standard (Shafi'i, Maliki, Hanbali)
                    </option>
                    <option value="1">Hanafi</option>
                  </select>
                </div>

                {/* Location */}
                <div className="md:col-span-2 border-t border-[#eee4d0] pt-4">
                  <label className="mb-2 block text-xs font-semibold tracking-wide text-[#526985]">
                    Your Location
                  </label>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={detectLocation}
                      className="rounded-lg border border-[#a88a4b] bg-[#173d72] px-4 py-2 text-xs font-semibold text-[#fffaf0] shadow-sm transition hover:bg-[#245ca3] focus:outline-none focus:ring-2 focus:ring-[#d9c28d]"
                    >
                      ✧ Use My Current Location
                    </button>

                    <select
                      value={selectedLocation}
                      onChange={handleLocationChange}
                      disabled={loading}
                      className="w-full rounded-lg border border-[#d2ddec] bg-white px-3 py-2 text-sm text-[#334765] outline-none transition focus:border-[#b89550] focus:ring-2 focus:ring-[#eadbb8] disabled:opacity-60 sm:max-w-xs"
                    >
                      <option value="">Choose a saved city</option>

                      {locations.map((location) => (
                        <option key={location._id} value={location._id}>
                          {location.city}, {location.country}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Manage Saved Cities */}
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setShowSavedCities(!showSavedCities)}
                      className="flex items-center justify-between rounded-lg border border-[#d6e1ef] bg-[#f1f5fb] px-3 py-2 text-xs font-semibold text-[#526985] transition hover:bg-[#f5ecd9]"
                    >
                      <span>Manage Saved Cities ({locations.length})</span>
                      <span className="ml-5 text-[#b18b45]">
                        {showSavedCities ? "▲" : "▼"}
                      </span>
                    </button>

                    {showSavedCities && (
                      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {locations.map((location) => (
                          <div
                            key={location._id}
                            className="flex items-center justify-between rounded-lg border border-[#dce5f0] bg-white px-3 py-2"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#294a75]">
                                {location.city}
                              </p>
                              <p className="text-xs text-[#71819a]">
                                {location.country}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setDeleteConfirmation({
                                  isOpen: true,
                                  cityId: location._id,
                                  cityName: location.city,
                                })
                              }
                              className="ml-2 rounded-md border border-red-100 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100"
                            >
                              Delete
                            </button>
                          </div>
                        ))}

                        {locations.length === 0 && (
                          <p className="rounded-lg bg-[#f1f5fb] p-3 text-xs text-[#667995]">
                            No saved cities yet.
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Add New City Form */}
                  {showLocationForm && (
                    <form
                      onSubmit={handleAddLocation}
                      className="mt-3 rounded-xl border border-[#cbd9ec] bg-[#fffdf8] p-3"
                    >
                      <h3 className="mb-3 text-sm font-semibold text-[#294a75]">
                        Add New City
                      </h3>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          placeholder="City"
                          value={newLocation.city}
                          onChange={(event) =>
                            setNewLocation({
                              ...newLocation,
                              city: event.target.value,
                            })
                          }
                          required
                          className="w-full rounded-lg border border-[#d2ddec] bg-white px-3 py-2 text-sm outline-none focus:border-[#b89550] focus:ring-2 focus:ring-[#eadbb8]"
                        />

                        <input
                          type="text"
                          placeholder="Country"
                          value={newLocation.country}
                          onChange={(event) =>
                            setNewLocation({
                              ...newLocation,
                              country: event.target.value,
                            })
                          }
                          required
                          className="w-full rounded-lg border border-[#d2ddec] bg-white px-3 py-2 text-sm outline-none focus:border-[#b89550] focus:ring-2 focus:ring-[#eadbb8]"
                        />

                        <input
                          type="number"
                          step="any"
                          placeholder="Latitude"
                          value={newLocation.latitude}
                          onChange={(event) =>
                            setNewLocation({
                              ...newLocation,
                              latitude: event.target.value,
                            })
                          }
                          required
                          className="w-full rounded-lg border border-[#d2ddec] bg-white px-3 py-2 text-sm outline-none focus:border-[#b89550] focus:ring-2 focus:ring-[#eadbb8]"
                        />

                        <input
                          type="number"
                          step="any"
                          placeholder="Longitude"
                          value={newLocation.longitude}
                          onChange={(event) =>
                            setNewLocation({
                              ...newLocation,
                              longitude: event.target.value,
                            })
                          }
                          required
                          className="w-full rounded-lg border border-[#d2ddec] bg-white px-3 py-2 text-sm outline-none focus:border-[#b89550] focus:ring-2 focus:ring-[#eadbb8]"
                        />

                        <input
                          type="text"
                          placeholder="Timezone (e.g. America/New_York)"
                          value={newLocation.timezone}
                          onChange={(event) =>
                            setNewLocation({
                              ...newLocation,
                              timezone: event.target.value,
                            })
                          }
                          required
                          className="w-full rounded-lg border border-[#d2ddec] bg-white px-3 py-2 text-sm outline-none focus:border-[#b89550] focus:ring-2 focus:ring-[#eadbb8] sm:col-span-2"
                        />
                      </div>

                      <button
                        type="submit"
                        className="mt-3 rounded-lg border border-[#a88a4b] bg-[#173d72] px-4 py-2 text-xs font-semibold text-[#fffaf0] shadow-sm transition hover:bg-[#245ca3]"
                      >
                        Save City
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {/* Location Status */}
              {locationMessage && (
                <p className="mt-4 rounded-lg border border-[#eadbb8] bg-[#fff9e9] px-3 py-2 text-center text-xs text-[#8b6b30]">
                  {locationMessage}
                </p>
              )}

              {/* Current Selection */}
              {currentCity && (
                <div className="mt-3 rounded-lg border border-[#d9e8dc] bg-[#f2f8f1] px-3 py-2 flex justify-center text-center">
                  <p className="flex items-center gap-1.5 text-xs text-[#294a75]">
                    <MapPin size={16} className="text-blue-500" />
                    <span className="font-semibold">{currentCity}</span>
                  </p>
                </div>
              )}
            </section>

            {/* CITY & ADHAN CONTROL CENTER */}
            <section className="mx-auto mt-6 max-w-5xl overflow-hidden rounded-[2rem] border border-[#d8c28b] bg-gradient-to-br from-[#fffdf7] via-[#f1f5fb] to-[#eaf1fa] shadow-[0_12px_35px_rgba(13,42,83,0.14)]">
              {/* Elegant Header */}
              <div className="relative overflow-hidden bg-gradient-to-r from-[#102b57] via-[#173d72] to-[#102b57] px-5 py-7 text-center sm:px-8">
                <div className="pointer-events-none absolute -left-12 -top-16 h-40 w-40 rounded-full border border-[#d8bd78]/20" />
                <div className="pointer-events-none absolute -bottom-20 -right-10 h-48 w-48 rounded-full border border-[#d8bd78]/20" />

                <div className="relative">
                  <div className="mb-2 text-xs tracking-[0.35em] text-[#dfc68e]">
                    ✧ YOUR PERSONAL WORSHIP ✧
                  </div>

                  <h2 className="font-serif text-2xl font-semibold tracking-wide text-[#fff4d7] sm:text-3xl">
                    City & Adhan Settings
                  </h2>

                  <p className="mt-2 text-xs text-[#e5d5ac] sm:text-sm">
                    Customize your location and beautiful prayer call
                  </p>

                  <div className="mx-auto mt-4 h-px w-28 bg-gradient-to-r from-transparent via-[#d8bd78] to-transparent" />
                </div>
              </div>

              <div className="space-y-6 p-4 sm:p-7">
                {/* CITY SEARCH */}
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d8bd78]/60 bg-[#e8eff9] text-lg text-[#173d72]">
                      <icon name="map-pin" size="lg" />
                    </span>

                    <div>
                      <h3 className="font-serif text-lg font-semibold text-[#173d72]">
                        Add a New City
                      </h3>
                      <p className="text-xs text-[#667995]">
                        Find and save another prayer location
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter city name (e.g. Kabul)"
                      value={citySearch}
                      onChange={(event) => setCitySearch(event.target.value)}
                      className="min-w-0 flex-1 rounded-xl border border-[#d2ddec] bg-white/80 px-3 py-2.5 text-sm text-[#173d72] outline-none transition placeholder:text-[#8494aa] focus:border-[#a98a4e] focus:ring-2 focus:ring-[#c5a45e]/20"
                    />

                    <button
                      type="button"
                      onClick={searchCities}
                      disabled={searchingCities}
                      className="shrink-0 rounded-xl bg-gradient-to-r from-[#173d72] to-[#245ca3] px-4 py-2.5 text-sm font-semibold text-[#fff4d7] shadow-sm transition hover:brightness-110 disabled:opacity-50"
                    >
                      {searchingCities ? "Searching..." : "Search"}
                    </button>
                  </div>

                  {/* CITY SEARCH RESULTS */}
                  {searchResults.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {searchResults.map((city, index) => (
                        <div
                          key={`${city.id}-${index}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#d6e1ef] bg-white/80 p-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#173d72]">
                              {city.name}
                            </p>

                            <p className="text-xs text-[#667995]">
                              {[city.admin1, city.country]
                                .filter(Boolean)
                                .join(", ")}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSaveCity(city)}
                            className="shrink-0 rounded-lg bg-[#173d72] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#245ca3]"
                          >
                            Save City
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* GOLD DIVIDER */}
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#d2ddec]" />
                  <span className="text-sm text-[#b18b45]">✧ ۞ ✧</span>
                  <div className="h-px flex-1 bg-[#d2ddec]" />
                </div>

                {/* ADHAN SETTINGS */}
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d8bd78]/60 bg-[#e8eff9] text-[#173d72]">
                      <icon name="volume-2" size="lg" />
                    </span>

                    <div>
                      <h3 className="font-serif text-lg font-semibold text-[#173d72]">
                        Adhan Preferences
                      </h3>
                      <p className="text-xs text-[#667995]">
                        Choose your prayer call recordings
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {/* REGULAR ADHAN */}
                    <div className="rounded-2xl border border-[#d2ddec] bg-white/70 p-4 shadow-sm">
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <h4 className="font-serif text-base font-semibold text-[#173d72]">
                            Regular Adhan
                          </h4>
                          <p className="text-[11px] text-[#667995]">
                            Daily prayer recording
                          </p>
                        </div>

                        <span className="text-xl text-[#b18b45]">☾</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={regularAdhanSrc}
                          onChange={(e) => setRegularAdhanSrc(e.target.value)}
                          className="min-w-0 flex-1 rounded-lg border border-[#d2ddec] bg-[#f5f8fd] p-2.5 text-xs text-[#173d72] outline-none focus:border-[#a98a4e]"
                        >
                          {regularAdhanOptions.map((option) => (
                            <option key={option.id} value={option.src}>
                              {option.name}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            setShowRegularAdhanManager(!showRegularAdhanManager)
                          }
                          title="Manage Regular Adhan recordings"
                          aria-label="Manage Regular Adhan recordings"
                          className="rounded-lg border border-[#d2ddec] p-2.5 text-[#173d72] transition hover:bg-[#e8eff9]"
                        >
                          <Settings size={18} strokeWidth={1.6} />
                        </button>
                      </div>

                      {/* REGULAR RECORDING MANAGER */}
                      {showRegularAdhanManager && (
                        <div className="mt-3 rounded-xl border border-[#d6e1ef] bg-[#f5f8fd] p-3">
                          <p className="mb-2 text-xs font-semibold text-[#173d72]">
                            Manage Regular Recordings
                          </p>

                          {regularAdhanOptions.length === 0 ? (
                            <p className="text-xs text-[#667995]">
                              No recordings available.
                            </p>
                          ) : (
                            regularAdhanOptions.map((option) => (
                              <div
                                key={option.id}
                                className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-[#d6e1ef] bg-white p-2"
                              >
                                <span className="truncate text-xs text-[#173d72]">
                                  {option.name}
                                </span>

                                <button
                                  type="button"
                                  onClick={() =>
                                    deleteAdhanRecording(option.id)
                                  }
                                  disabled={option.src === regularAdhanSrc}
                                  title="Delete recording"
                                  aria-label={`Delete ${option.name}`}
                                  className="ml-2 rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                  <Trash2 size={17} strokeWidth={1.7} />
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {/* REGULAR AUDIO CONTROLS */}
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={previewRegularAdhan}
                          title="Preview Regular Adhan"
                          aria-label="Preview Regular Adhan"
                          className="flex items-center gap-2 rounded-lg bg-[#173d72] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#245ca3]"
                        >
                          <Play
                            size={16}
                            fill="currentColor"
                            strokeWidth={1.7}
                          />
                          Preview
                        </button>

                        <button
                          type="button"
                          onClick={() => stopAdhan(adhanAudioRef)}
                          title="Stop Regular Adhan"
                          aria-label="Stop Regular Adhan"
                          className="rounded-lg border border-[#d2ddec] p-2 text-[#173d72] transition hover:bg-[#e8eff9]"
                        >
                          <Square
                            size={16}
                            fill="currentColor"
                            strokeWidth={1.7}
                          />
                        </button>
                      </div>

                      {/* REGULAR UPLOAD */}
                      <div className="mt-4 border-t border-[#d6e1ef] pt-3">
                        <label className="mb-2 block text-xs font-semibold text-[#173d72]">
                          Upload Regular Adhan (MP3)
                        </label>

                        <input
                          type="file"
                          accept="audio/mpeg,.mp3"
                          onChange={handleRegularAdhanUpload}
                          className="w-full min-w-0 rounded-lg border border-[#d2ddec] bg-[#f5f8fd] p-2 text-xs text-[#667995] file:mr-2 file:rounded-md file:border-0 file:bg-[#173d72] file:px-2 file:py-1.5 file:text-xs file:font-medium file:text-white"
                        />
                      </div>
                    </div>

                    {/* FAJR ADHAN */}
                    <div className="rounded-2xl border border-[#d2ddec] bg-white/70 p-4 shadow-sm">
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <h4 className="font-serif text-base font-semibold text-[#173d72]">
                            Fajr Adhan
                          </h4>
                          <p className="text-[11px] text-[#667995]">
                            Special dawn recording
                          </p>
                        </div>

                        <span className="text-xl text-[#b18b45]">✧</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={fajrAdhanSrc}
                          onChange={(e) => setFajrAdhanSrc(e.target.value)}
                          className="min-w-0 flex-1 rounded-lg border border-[#d2ddec] bg-[#f5f8fd] p-2.5 text-xs text-[#173d72] outline-none focus:border-[#a98a4e]"
                        >
                          {fajrAdhanOptions.map((option) => (
                            <option key={option.id} value={option.src}>
                              {option.name}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() =>
                            setShowFajrAdhanManager(!showFajrAdhanManager)
                          }
                          title="Manage Fajr Adhan recordings"
                          aria-label="Manage Fajr Adhan recordings"
                          className="rounded-lg border border-[#d2ddec] p-2.5 text-[#173d72] transition hover:bg-[#e8eff9]"
                        >
                          <Settings size={18} strokeWidth={1.6} />
                        </button>
                      </div>

                      {/* FAJR RECORDING MANAGER */}
                      {showFajrAdhanManager && (
                        <div className="mt-3 rounded-xl border border-[#d6e1ef] bg-[#f5f8fd] p-3">
                          <p className="mb-2 text-xs font-semibold text-[#173d72]">
                            Manage Fajr Recordings
                          </p>

                          {fajrAdhanOptions.length === 0 ? (
                            <p className="text-xs text-[#667995]">
                              No recordings available.
                            </p>
                          ) : (
                            fajrAdhanOptions.map((option) => (
                              <div
                                key={option.id}
                                className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-[#d6e1ef] bg-white p-2"
                              >
                                <span className="truncate text-xs text-[#173d72]">
                                  {option.name}
                                </span>

                                <button
                                  type="button"
                                  onClick={() =>
                                    deleteAdhanRecording(option.id)
                                  }
                                  disabled={option.src === fajrAdhanSrc}
                                  title="Delete recording"
                                  aria-label={`Delete ${option.name}`}
                                  className="ml-2 rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                  <Trash2 size={17} strokeWidth={1.7} />
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {/* FAJR AUDIO CONTROLS */}
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={previewFajrAdhan}
                          title="Preview Fajr Adhan"
                          aria-label="Preview Fajr Adhan"
                          className="flex items-center gap-2 rounded-lg bg-[#173d72] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#245ca3]"
                        >
                          <Play
                            size={16}
                            fill="currentColor"
                            strokeWidth={1.7}
                          />
                          Preview
                        </button>

                        <button
                          type="button"
                          onClick={() => stopAdhan(fajrAdhanAudioRef)}
                          title="Stop Fajr Adhan"
                          aria-label="Stop Fajr Adhan"
                          className="rounded-lg border border-[#d2ddec] p-2 text-[#173d72] transition hover:bg-[#e8eff9]"
                        >
                          <Square
                            size={16}
                            fill="currentColor"
                            strokeWidth={1.7}
                          />
                        </button>
                      </div>

                      {/* FAJR UPLOAD */}
                      <div className="mt-4 border-t border-[#d6e1ef] pt-3">
                        <label className="mb-2 block text-xs font-semibold text-[#173d72]">
                          Upload Fajr Adhan (MP3)
                        </label>

                        <input
                          type="file"
                          accept="audio/mpeg,.mp3"
                          onChange={handleFajrAdhanUpload}
                          className="w-full min-w-0 rounded-lg border border-[#d2ddec] bg-[#f5f8fd] p-2 text-xs text-[#667995] file:mr-2 file:rounded-md file:border-0 file:bg-[#173d72] file:px-2 file:py-1.5 file:text-xs file:font-medium file:text-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* ENABLE / DISABLE SETTINGS */}
                <div className="rounded-2xl border border-[#d2ddec] bg-[#edf3fb] p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Settings size={17} className="text-[#a98a4e]" />
                    <h4 className="font-serif text-sm font-semibold text-[#173d72]">
                      Prayer Alert Controls
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#d6e1ef] bg-white/80 p-3 text-sm text-[#173d72] transition hover:border-[#c5a45e]">
                      <input
                        type="checkbox"
                        checked={regularAdhanEnabled}
                        onChange={(e) =>
                          setRegularAdhanEnabled(e.target.checked)
                        }
                        className="h-4 w-4 accent-blue-700"
                      />
                      <span className="font-medium">Enable Regular Adhan</span>
                    </label>

                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#d6e1ef] bg-white/80 p-3 text-sm text-[#173d72] transition hover:border-[#c5a45e]">
                      <input
                        type="checkbox"
                        checked={fajrAdhanEnabled}
                        onChange={(e) => setFajrAdhanEnabled(e.target.checked)}
                        className="h-4 w-4 accent-blue-700"
                      />
                      <span className="font-medium">Enable Fajr Adhan</span>
                    </label>
                  </div>
                </div>

                <div className="pb-1 text-center text-xs tracking-[0.2em] text-[#b18b45]">
                  ✧ ۞ ✧
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* DUAS MODAL */}
      {activeSection === "duas" && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative mx-auto my-6 w-full max-w-5xl">
            <button
              onClick={() => setActiveSection("")}
              className="absolute right-3 top-3 z-50 flex h-9 w-9 items-center justify-center rounded-full border border-[#c5a45e] bg-[#173d72] text-xl text-[#fff4d7] shadow-lg hover:bg-[#245ca3]"
              aria-label="Close Duas"
            >
              ×
            </button>
            <Duas />
          </div>
        </div>
      )}

      {/* ISLAMIC LIBRARY MODAL */}
      {activeSection === "books" && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative mx-auto my-6 w-full max-w-5xl">
            <button
              onClick={() => setActiveSection("")}
              className="absolute right-3 top-3 z-50 flex h-9 w-9 items-center justify-center rounded-full border border-[#c5a45e] bg-[#173d72] text-xl text-[#fff4d7] shadow-lg hover:bg-[#245ca3]"
              aria-label="Close Islamic Library"
            >
              ×
            </button>
            <IslamicLibrary />
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt- border-t border-slate-200 bg-white px-6 py-6 text-center text-sm text-slate-500">
        <p>For further connections, visit us at</p>

        <a
          href="https://www.yadgar.net"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-block font-semibold text-[#173d72] underline decoration-[#c5a45e] underline-offset-4 transition hover:text-[#b18b45]"
        >
          www.yadgar.net
        </a>
      </footer>

      {showRamadanCalendar && (
        <RamadanCalendar
          onClose={() => setShowRamadanCalendar(false)}
          coordinates={activeCoordinates}
          timezone={selectedTimezone}
          calculationMethod={calculationMethod}
          asrMethod={asrMethod}
          currentCity={currentCity}
        />
      )}

      {showPreAdhanScreen && (
        <PreAdhanScreen
          prayerName="Maghrib"
          prayerTime={prayerTimes?.Maghrib}
          timezone={selectedTimezone}
          city={currentCity}
          isRamadan={calendarDates.lunar.month === "رمضان"}
          onClose={() => setShowPreAdhanScreen(false)}
        />
      )}
      {/* Regular Adhan audio player */}
      {regularAdhanSrc && (
        <audio ref={adhanAudioRef} src={regularAdhanSrc} preload="auto" />
      )}

      {/* Fajr Adhan audio player */}
      {fajrAdhanSrc && (
        <audio ref={fajrAdhanAudioRef} src={fajrAdhanSrc} preload="auto" />
      )}
    </div>
  );
};

export default App;
