import { useState, useEffect, useMemo, useRef } from "react";
import {
  Star, Search, MapPin, Plus, ArrowLeft, Check, X, Trash2, Pencil,
  Copy, Download, Upload, Dumbbell, SlidersHorizontal, ImageOff, ClipboardList,
  Globe, Camera, Tag, Footprints, Bus, Route, ExternalLink, Navigation
} from "lucide-react";

const EQUIPMENT_LIST = [
  { key: "cableBack", label: "Cable machine (back / lat pulldown)" },
  { key: "handles", label: "Cable machine handles" },
  { key: "benchFlat", label: "Bench press — flat" },
  { key: "benchIncline", label: "Bench press — incline" },
  { key: "bicepCurl", label: "Bicep curl bar / preacher curl" },
  { key: "dumbbellsRange", label: "Wide range of dumbbells" },
  { key: "squatRack", label: "Squat rack" },
  { key: "mainLegs", label: "leg press, leg extension, leg curl machines" },
  { key: "barbellsPlates", label: "Barbells & plates" },
  { key: "cardioMachines", label: "Cardio machines" },
  { key: "pool", label: "Pools" },
  { key: "lockerShowers", label: "Locker rooms & showers" },
];

const PRICE_FIELDS = [
  { key: "monthly", label: "Monthly" },
  { key: "threeMonth", label: "3 Months" },
  { key: "sixMonth", label: "6 Months" },
  { key: "annual", label: "Annual" },
];

const LINK_FIELDS = [
  { key: "website", label: "Website", icon: Globe, placeholder: "https://gym-website.com" },
  { key: "instagram", label: "Instagram", icon: Camera, placeholder: "https://instagram.com/gymname" },
  { key: "pricing", label: "Pricing page", icon: Tag, placeholder: "https://gym-website.com/pricing" },
];

const COMMUTE_MODES = [
  { key: "foot", label: "On foot" },
  { key: "bus", label: "By bus" },
  { key: "combined", label: "Foot + bus" },
];

function emptyCommute() {
  // busTime: manual time-by-bus for "bus" mode.
  // totalTime: manual overall time (walk + bus combined) for "combined" mode.
  return { id: cuid(), from: "", mode: "foot", buses: "", walkTime: "", busTime: "", totalTime: "", notes: "", mapsLink: "" };
}

// Pulls the first number of minutes out of a free-typed time string like
// "12 min" or "about 20-25 minutes" — used only for sorting, never shown.
function parseMinutes(s) {
  if (!s) return null;
  const m = String(s).match(/(\d+(\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

// The single manually-entered time value that represents "how long to get
// there" for a commute, depending on its mode.
function commuteMinutes(c) {
  if (!c) return null;
  if (c.mode === "foot") return parseMinutes(c.walkTime);
  if (c.mode === "bus") return parseMinutes(c.busTime);
  return parseMinutes(c.totalTime);
}

function cuid() {
  return "cmt_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
}

const emptyGym = () => ({
  id: "",
  name: "",
  place: "",
  description: "",
  image: "",
  logo: "",
  prices: { monthly: "", threeMonth: "", sixMonth: "", annual: "" },
  specialOffer: "",
  equipment: EQUIPMENT_LIST.reduce((acc, e) => ({ ...acc, [e.key]: false }), {}),
  bookmarked: false,
  bookmarkLabel: "",
  links: {
    website: "",
    instagram: "",
    facebook: "",
    pricing: ""
  },
  commutes: [],
});

const seedGyms = () => [
  {
    id: "seed_1",
    name: "Iron & Anchor Gym",
    place: "St. Julian's, Malta",
    description: "Old-school strength gym with a full free-weight floor and a proper plate-loaded selection. Not much of a classes scene, mostly lifters.",
    image: "https://placehold.co/800x500/8f3a22/f7f2ea?text=Iron+%26+Anchor",
    logo: "https://placehold.co/120x120/2b2420/f7f2ea?text=I%26A",
    prices: { monthly: 45, threeMonth: 120, sixMonth: 220, annual: 400 },
    specialOffer: "10% off if you pay the annual plan upfront",
    equipment: {
      cableBack: true, benchFlat: true, benchIncline: true, bicepCurl: true,
      dumbbellsRange: true, squatRack: true, barbellsPlates: true,
      cardioMachines: false, groupClasses: false, lockerShowers: true,
      personalTraining: true, parking: true,
    },
    bookmarked: false,
    bookmarkLabel: "",
    links: {
      website: "https://ironandanchor.example.com",
      instagram: "https://instagram.com/ironandanchorgym",
      facebook: "",
      pricing: "https://ironandanchor.example.com/pricing",
    },
    commutes: [
      { id: cuid(), from: "Bugibba", mode: "bus", buses: "13, 45", walkTime: "", busTime: "18 min", totalTime: "", notes: "Bus stops right outside", mapsLink: "" },
      { id: cuid(), from: "St. Julian's", mode: "foot", buses: "", walkTime: "12 min", busTime: "", totalTime: "", notes: "", mapsLink: "" },
    ],
  },
  {
    id: "seed_2",
    name: "Bayview Fitness Club",
    place: "Sliema, Malta",
    description: "Bigger commercial club, more cardio and classes than heavy lifting, but the layout is clean and staff are helpful.",
    image: "https://placehold.co/800x500/6b7a4f/f7f2ea?text=Bayview+Fitness",
    logo: "https://placehold.co/120x120/2b2420/f7f2ea?text=BF",
    prices: { monthly: 38, threeMonth: 105, sixMonth: 190, annual: 340 },
    specialOffer: "Student discount available",
    equipment: {
      cableBack: true, benchFlat: true, benchIncline: false, bicepCurl: false,
      dumbbellsRange: true, squatRack: false, barbellsPlates: false,
      cardioMachines: true, groupClasses: true, lockerShowers: true,
      personalTraining: true, parking: false,
    },
    bookmarked: true,
    bookmarkLabel: "backup option",
    links: {
      website: "https://bayviewfitness.example.com",
      instagram: "https://instagram.com/bayviewfitness",
      facebook: "",
      pricing: "",
    },
    commutes: [
      { id: cuid(), from: "Bugibba", mode: "combined", buses: "12, 22", walkTime: "6 min", busTime: "", totalTime: "22 min", notes: "Walk to the main road, then any bus toward Sliema", mapsLink: "" },
    ],
  },
];

function uid() {
  return "gym_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
}

const LOCAL_STORAGE_KEY = "gymLedger.gyms.v1";

function hasCloudStorage() {
  return typeof window !== "undefined" && window.storage && typeof window.storage.get === "function" && typeof window.storage.set === "function";
}

function readLocalGyms() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function writeLocalGyms(gyms) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(gyms));
    }
  } catch (e) {
    // storage full/unavailable — nothing more we can do silently
  }
}

// Loads gyms from cloud storage when available, falling back to the
// browser's localStorage. Returns null only if there's truly nothing saved yet.
async function loadGyms() {
  if (hasCloudStorage()) {
    try {
      const res = await window.storage.get("gyms", false);
      if (res && res.value) {
        const parsed = JSON.parse(res.value);
        writeLocalGyms(parsed); // keep local backup in sync
        return parsed;
      }
    } catch (e) {
      // cloud storage failed — fall through to local
    }
  }
  return readLocalGyms();
}

// Saves gyms to cloud storage when available, and always mirrors to
// localStorage as a backup so nothing is lost if cloud storage is missing.
async function saveGyms(gyms) {
  writeLocalGyms(gyms);
  if (hasCloudStorage()) {
    try {
      await window.storage.set("gyms", JSON.stringify(gyms), false);
    } catch (e) {
      console.error("Cloud save failed, kept local backup instead", e);
    }
  }
}

function euro(n) {
  if (n === "" || n === null || n === undefined || isNaN(n)) return "—";
  return "€" + Number(n).toFixed(0);
}

function hasAnyLink(links) {
  return !!(links && (links.website || links.instagram || links.pricing || links.facebook));
}

export default function App() {
  const [view, setView] = useState("home");
  const [gyms, setGyms] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("none");
  const [onlyStarred, setOnlyStarred] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await loadGyms();
        if (data) {
          setGyms(data);
        } else {
          const seeded = seedGyms();
          setGyms(seeded);
          await saveGyms(seeded);
        }
      } catch (e) {
        setGyms(seedGyms());
      }
      setLoaded(true);
    })();
  }, []);

  async function persist(next) {
    setGyms(next);
    try {
      await saveGyms(next);
    } catch (e) {
      console.error("Could not save gyms", e);
    }
  }

  function upsertGym(gym) {
    const exists = gyms.some((g) => g.id === gym.id);
    const next = exists ? gyms.map((g) => (g.id === gym.id ? gym : g)) : [gym, ...gyms];
    persist(next);
  }

  function deleteGym(id) {
    persist(gyms.filter((g) => g.id !== id));
    setView("home");
  }

  function exportAllGyms() {
    const blob = new Blob([JSON.stringify(gyms, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gym-ledger-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importAllGyms(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed)) throw new Error("not an array");
        persist(parsed);
      } catch (e) {
        alert("That file doesn't look like a valid Gym Ledger backup (expected a JSON array).");
      }
    };
    reader.readAsText(file);
  }

  function toggleBookmark(id, label) {
    const next = gyms.map((g) =>
      g.id === id ? { ...g, bookmarked: !g.bookmarked, bookmarkLabel: !g.bookmarked ? (label || g.bookmarkLabel) : "" } : g
    );
    persist(next);
  }

  function setBookmarkLabel(id, label) {
    const next = gyms.map((g) => (g.id === id ? { ...g, bookmarkLabel: label } : g));
    persist(next);
  }

  const filtered = useMemo(() => {
    let list = gyms.filter((g) => {
      if (search.trim() && !g.name.toLowerCase().includes(search.trim().toLowerCase())) return false;
      if (onlyStarred && !g.bookmarked) return false;
      return true;
    });
    if (sortBy === "price-asc" || sortBy === "price-desc") {
      const dir = sortBy === "price-asc" ? 1 : -1;
      list = [...list].sort((a, b) => {
        const pa = Number(a.prices?.monthly);
        const pb = Number(b.prices?.monthly);
        const va = isNaN(pa) ? Infinity : pa;
        const vb = isNaN(pb) ? Infinity : pb;
        return (va - vb) * dir;
      });
    } else if (sortBy === "commute-asc") {
      // Fastest commute first, using the quickest of a gym's saved routes.
      // Gyms without any usable time fall to the end.
      const fastest = (g) => {
        const times = (g.commutes || []).map(commuteMinutes).filter((t) => t !== null);
        return times.length ? Math.min(...times) : Infinity;
      };
      list = [...list].sort((a, b) => fastest(a) - fastest(b));
    }
    return list;
  }, [gyms, search, onlyStarred, sortBy]);

  const selectedGym = gyms.find((g) => g.id === selectedId) || null;
  const editingGym = gyms.find((g) => g.id === editingId) || null;

  return (
    <div style={styles.appRoot}>
      <FontStyles />
      <TopNav
        view={view}
        onHome={() => { setView("home"); }}
        onAdd={() => { setEditingId(null); setView("generator"); }}
      />
      <div style={styles.container}>
        {!loaded ? (
          <p style={{ color: "var(--ink-soft)", fontFamily: "var(--font-body)" }}>Loading your gyms…</p>
        ) : view === "home" ? (
          <HomeView
            gyms={filtered}
            total={gyms.length}
            search={search} setSearch={setSearch}
            sortBy={sortBy} setSortBy={setSortBy}
            onlyStarred={onlyStarred} setOnlyStarred={setOnlyStarred}
            onOpen={(id) => { setSelectedId(id); setView("detail"); }}
            onToggleStar={toggleBookmark}
            onAdd={() => { setEditingId(null); setView("generator"); }}
            onExportAll={exportAllGyms}
            onImportAll={importAllGyms}
          />
        ) : view === "detail" && selectedGym ? (
          <DetailView
            gym={selectedGym}
            onBack={() => setView("home")}
            onEdit={() => { setEditingId(selectedGym.id); setView("generator"); }}
            onDelete={() => deleteGym(selectedGym.id)}
            onToggleStar={toggleBookmark}
            onLabelChange={setBookmarkLabel}
          />
        ) : view === "generator" ? (
          <GeneratorView
            existing={editingGym}
            onCancel={() => setView(editingGym ? "detail" : "home")}
            onSave={(gym) => {
              upsertGym(gym);
              setSelectedId(gym.id);
              setView("detail");
            }}
          />
        ) : (
          <p>Something went missing. <button onClick={() => setView("home")} style={styles.linkBtn}>Go home</button></p>
        )}
      </div>
    </div>
  );
}

function FontStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Source+Sans+3:wght@400;500;600;700&display=swap');
      :root {
        --bg: #EDE6DB;
        --card: #F7F2EA;
        --card-alt: #EFE6D6;
        --ink: #2B2420;
        --ink-soft: #6B5F52;
        --brick: #B5482A;
        --brick-dark: #8F3A22;
        --olive: #6B7A4F;
        --olive-soft: #E4E7DA;
        --brass: #A87B3F;
        --line: #D8CCB8;
        --font-display: 'Barlow Condensed', sans-serif;
        --font-body: 'Source Sans 3', sans-serif;
      }
      * { box-sizing: border-box; }
      input, select, textarea, button { font-family: var(--font-body); }
      ::placeholder { color: #A79A88; }
      input:focus, select:focus, textarea:focus, button:focus-visible {
        outline: 2px solid var(--brick); outline-offset: 2px;
      }
      .gymCard { transition: transform 0.15s ease, box-shadow 0.15s ease; }
      .gymCard:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(43,36,32,0.12); }
      .starBtn { transition: transform 0.12s ease; }
      .starBtn:hover { transform: scale(1.12); }
      .chip { transition: opacity 0.12s ease; }
      @media (max-width: 720px) {
        .grid-cols { grid-template-columns: 1fr !important; }
        .two-col { grid-template-columns: 1fr !important; }
      }
    `}</style>
  );
}

function TopNav({ view, onHome, onAdd }) {
  return (
    <div style={styles.nav}>
      <div style={styles.navInner}>
        <button onClick={onHome} style={styles.brand}>
          <Dumbbell size={22} color="var(--card)" />
          <span style={styles.brandText}>GYM LEDGER</span>
        </button>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={onHome}
            style={{ ...styles.navBtn, ...(view === "home" || view === "detail" ? styles.navBtnActive : {}) }}
          >
            My Gyms
          </button>
          <button
            onClick={onAdd}
            style={{ ...styles.navBtn, ...(view === "generator" ? styles.navBtnActive : {}) }}
          >
            <Plus size={15} style={{ marginRight: 4, verticalAlign: -3 }} />
            Add Gym
          </button>
        </div>
      </div>
    </div>
  );
}

function HomeView({ gyms, total, search, setSearch, sortBy, setSortBy, onlyStarred, setOnlyStarred, onOpen, onToggleStar, onAdd, onExportAll, onImportAll }) {
  const fileInputRef = useRef(null);
  return (
    <div>
      <div style={{ ...styles.pageHead, display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={styles.h1}>Your gym shortlist</h1>
          <p style={styles.sub}>
            {total === 0 ? "Nothing saved yet." : `${total} gym${total === 1 ? "" : "s"} logged. Compare, star, and narrow it down.`}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" onClick={onExportAll} style={styles.iconBtn} title="Download a backup of all your gyms as a JSON file">
            <Download size={14} />
          </button>
          <button type="button" onClick={() => fileInputRef.current?.click()} style={styles.iconBtn} title="Restore all gyms from a backup JSON file">
            <Upload size={14} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            style={{ display: "none" }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImportAll(file);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      <div style={styles.filterBar}>
        <div style={styles.searchWrap}>
          <Search size={16} color="var(--ink-soft)" />
          <input
            style={styles.searchInput}
            placeholder="Search by name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={styles.filterGroup}>
          <SlidersHorizontal size={15} color="var(--ink-soft)" />
          <select style={styles.select} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="none">Sort: default</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="commute-asc">Commute: fastest first</option>
          </select>
        </div>
        <button
          onClick={() => setOnlyStarred((v) => !v)}
          style={{ ...styles.starToggle, ...(onlyStarred ? styles.starToggleActive : {}) }}
        >
          <Star size={15} fill={onlyStarred ? "var(--brass)" : "none"} color={onlyStarred ? "var(--brass)" : "var(--ink-soft)"} />
          Starred only
        </button>
      </div>

      {gyms.length === 0 ? (
        <div style={styles.emptyState}>
          <ImageOff size={28} color="var(--ink-soft)" style={{ marginBottom: 10 }} />
          <p style={{ margin: 0, color: "var(--ink)", fontWeight: 600 }}>
            {total === 0 ? "No gyms logged yet." : "Nothing matches those filters."}
          </p>
          <p style={{ margin: "6px 0 16px", color: "var(--ink-soft)", fontSize: 14 }}>
            {total === 0
              ? "Add the first one to start comparing."
              : "Try clearing the search or the starred filter."}
          </p>
          {total === 0 && (
            <button onClick={onAdd} style={styles.primaryBtn}>
              <Plus size={16} style={{ marginRight: 6, verticalAlign: -3 }} />
              Add a gym
            </button>
          )}
        </div>
      ) : (
        <div className="grid-cols" style={styles.grid}>
          {gyms.map((g) => (
            <GymCard
              key={g.id}
              gym={g}
              onOpen={() => onOpen(g.id)}
              onToggleStar={() => onToggleStar(g.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function GymCard({ gym, onOpen, onToggleStar }) {
  const equipCount = EQUIPMENT_LIST.filter((e) => gym.equipment?.[e.key]).length;
  const commutes = gym.commutes || [];
  return (
    <div className="gymCard" style={styles.card}>
      <div style={styles.cardImageWrap} onClick={onOpen}>
        {gym.image ? (
          <img src={gym.image} alt={gym.name} style={styles.cardImage} onError={(e) => { e.target.style.display = "none"; }} />
        ) : (
          <div style={styles.cardImageFallback}><Dumbbell size={26} color="var(--ink-soft)" /></div>
        )}
        <button
          className="starBtn"
          onClick={(e) => { e.stopPropagation(); onToggleStar(); }}
          style={styles.cardStar}
          aria-label={gym.bookmarked ? "Remove star" : "Star this gym"}
        >
          <Star size={16} fill={gym.bookmarked ? "var(--brass)" : "none"} color={gym.bookmarked ? "var(--brass)" : "#fff"} />
        </button>
      </div>
      <div style={styles.cardBody} onClick={onOpen}>
        <h3 style={styles.cardTitle}>{gym.name || "Unnamed gym"}</h3>
        <div style={styles.cardMeta}>
          <MapPin size={13} color="var(--ink-soft)" />
          <span>{gym.place || "No location set"}</span>
        </div>
        {gym.bookmarked && gym.bookmarkLabel && (
          <div style={styles.labelPill}>★ {gym.bookmarkLabel}</div>
        )}
        {commutes.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 5, alignItems: "flex-start" }}>
            {commutes.map((c) => (
              <div key={c.id} style={styles.commuteMatchPill}>
                <CommuteModeIcon mode={c.mode} size={12} />
                <span>{commuteSummary(c)}</span>
              </div>
            ))}
          </div>
        )}
        <div style={styles.cardFooter}>
          <span style={styles.priceTag}>{euro(gym.prices?.monthly)}<span style={styles.priceTagSuffix}>/mo</span></span>
          <span style={styles.equipCount}>{equipCount}/{EQUIPMENT_LIST.length} equipment</span>
        </div>
      </div>
    </div>
  );
}

function CommuteModeIcon({ mode, size = 14, color }) {
  if (mode === "bus") return <Bus size={size} color={color || "var(--ink-soft)"} />;
  if (mode === "combined") return <Route size={size} color={color || "var(--ink-soft)"} />;
  return <Footprints size={size} color={color || "var(--ink-soft)"} />;
}

function commuteSummary(c) {
  let detail;
  if (c.mode === "foot") {
    detail = c.walkTime ? `${c.walkTime} on foot` : "On foot";
  } else if (c.mode === "bus") {
    const bits = [];
    if (c.busTime) bits.push(c.busTime);
    bits.push(c.buses ? `bus ${c.buses}` : "by bus");
    detail = bits.join(" · ");
  } else {
    const bits = [];
    if (c.totalTime) bits.push(`${c.totalTime} total`);
    const legs = [];
    if (c.walkTime) legs.push(`${c.walkTime} walk`);
    legs.push(c.buses ? `bus ${c.buses}` : "bus");
    bits.push(legs.join(" + "));
    detail = bits.join(" · ");
  }
  return `From ${c.from}: ${detail}`;
}

function DetailView({ gym, onBack, onEdit, onDelete, onToggleStar, onLabelChange }) {
  const [labelDraft, setLabelDraft] = useState(gym.bookmarkLabel || "");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => { setLabelDraft(gym.bookmarkLabel || ""); }, [gym.id]);

  return (
    <div>
      <button onClick={onBack} style={styles.backBtn}>
        <ArrowLeft size={16} /> Back to list
      </button>

      <div style={styles.detailHero}>
        {gym.image ? (
          <img src={gym.image} alt={gym.name} style={styles.detailImage} onError={(e) => { e.target.style.display = "none"; }} />
        ) : (
          <div style={{ ...styles.detailImage, ...styles.cardImageFallback }}><Dumbbell size={40} color="var(--ink-soft)" /></div>
        )}
        <div style={styles.detailHeroOverlay}>
          {gym.logo && <img src={gym.logo} alt="" style={styles.logo} onError={(e) => { e.target.style.display = "none"; }} />}
          <div>
            <h1 style={styles.detailTitle}>{gym.name}</h1>
            <div style={styles.cardMeta}>
              <MapPin size={14} color="#fff" />
              <span style={{ color: "#fff" }}>{gym.place}</span>
            </div>
          </div>
        </div>
      </div>

      {hasAnyLink(gym.links) && (
        <div style={styles.linkRow}>
          {LINK_FIELDS.map((f) => {
            const url = gym.links?.[f.key];
            if (!url) return null;
            const Icon = f.icon;
            return (
              <a key={f.key} href={url} target="_blank" rel="noopener noreferrer" style={styles.linkChip}>
                <Icon size={14} color="var(--brick)" />
                <span>{f.label}</span>
                <ExternalLink size={11} color="var(--ink-soft)" />
              </a>
            );
          })}
        </div>
      )}

      <div className="two-col" style={styles.twoCol}>
        <div>
          {gym.description && (
            <section style={styles.section}>
              <h2 style={styles.h2}>About</h2>
              <p style={styles.body}>{gym.description}</p>
            </section>
          )}

          <section style={styles.section}>
            <h2 style={styles.h2}>Equipment on the floor</h2>
            <div style={styles.equipGrid}>
              {EQUIPMENT_LIST.map((e) => {
                const has = !!gym.equipment?.[e.key];
                return (
                  <div key={e.key} className="chip" style={{ ...styles.equipChip, opacity: has ? 1 : 0.45 }}>
                    <span style={{ ...styles.equipDot, background: has ? "var(--olive)" : "var(--ink-soft)" }}>
                      {has ? <Check size={11} color="#fff" /> : <X size={11} color="#fff" />}
                    </span>
                    <span style={{ textDecoration: has ? "none" : "line-through" }}>{e.label}</span>
                  </div>
                );
              })}
            </div>
          </section>

          {gym.commutes && gym.commutes.length > 0 && (
            <section style={styles.section}>
              <h2 style={styles.h2}>Getting there</h2>
              <div style={styles.commuteList}>
                {gym.commutes.map((c) => {
                  const hasLink = !!(c.mapsLink && c.mapsLink.trim());
                  return (
                    <div
                      key={c.id}
                      style={{
                        ...styles.commuteCard,
                        ...(hasLink ? { cursor: "pointer" } : {}),
                      }}
                      onClick={hasLink ? () => window.open(c.mapsLink.trim(), "_blank", "noopener,noreferrer") : undefined}
                      title={hasLink ? "Open route in Google Maps" : undefined}
                    >
                      <div style={styles.commuteIconWrap}>
                        <CommuteModeIcon mode={c.mode} size={17} color="var(--brick-dark)" />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={styles.commuteFrom}>From {c.from || "—"}</div>
                        <div style={styles.commuteDetail}>
                          {c.mode === "foot" && (c.walkTime ? `${c.walkTime} on foot` : "On foot")}
                          {c.mode === "bus" &&
                            `${c.busTime ? c.busTime + " by bus" : "By bus"}${c.buses ? " — bus " + c.buses : ""}`}
                          {c.mode === "combined" &&
                            `${c.totalTime ? c.totalTime + " total" : "Total time not noted"} (${c.walkTime ? c.walkTime + " walk" : "walk"} + bus${c.buses ? " " + c.buses : ""})`}
                        </div>
                        {c.notes && <div style={styles.commuteNotes}>{c.notes}</div>}
                      </div>
                      {hasLink && (
                        <div style={{ display: "flex", alignItems: "center", color: "var(--brick)", flexShrink: 0 }}>
                          <ExternalLink size={14} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        <div>
          <section style={styles.priceCard}>
            <h2 style={{ ...styles.h2, marginTop: 0 }}>Membership pricing</h2>
            <table style={styles.priceTable}>
              <tbody>
                {PRICE_FIELDS.map((f) => (
                  <tr key={f.key} style={styles.priceRow}>
                    <td style={styles.priceLabel}>{f.label}</td>
                    <td style={styles.priceValue}>{euro(gym.prices?.[f.key])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {gym.specialOffer && (
              <div style={styles.offerBox}>
                <strong style={{ color: "var(--brick-dark)" }}>Special offer:</strong> {gym.specialOffer}
              </div>
            )}
          </section>

          <section style={styles.section}>
            <h2 style={styles.h2}>Bookmark</h2>
            <button
              onClick={() => onToggleStar(gym.id, labelDraft)}
              style={{ ...styles.starToggle, ...(gym.bookmarked ? styles.starToggleActive : {}), width: "100%", justifyContent: "center" }}
            >
              <Star size={16} fill={gym.bookmarked ? "var(--brass)" : "none"} color={gym.bookmarked ? "var(--brass)" : "var(--ink-soft)"} />
              {gym.bookmarked ? "Starred" : "Star this gym"}
            </button>
            {gym.bookmarked && (
              <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                <input
                  style={{ ...styles.searchInput, background: "var(--card)" }}
                  placeholder="Label, e.g. 'top pick'"
                  value={labelDraft}
                  onChange={(e) => setLabelDraft(e.target.value)}
                  onBlur={() => onLabelChange(gym.id, labelDraft)}
                />
              </div>
            )}
          </section>

          <section style={styles.section}>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={onEdit} style={styles.secondaryBtn}><Pencil size={14} style={{ marginRight: 6, verticalAlign: -2 }} />Edit</button>
              {!confirmDelete ? (
                <button onClick={() => setConfirmDelete(true)} style={styles.dangerBtn}>
                  <Trash2 size={14} style={{ marginRight: 6, verticalAlign: -2 }} />Delete
                </button>
              ) : (
                <button onClick={onDelete} style={{ ...styles.dangerBtn, background: "var(--brick-dark)", color: "#fff" }}>
                  Confirm delete?
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function GeneratorView({ existing, onCancel, onSave }) {
  const [gym, setGym] = useState(existing ? clone(existing) : emptyGym());
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");
  const [copied, setCopied] = useState(false);
  const [jsonExpanded, setJsonExpanded] = useState(false);

  function clone(g) { return JSON.parse(JSON.stringify(g)); }

  function update(field, value) {
    setGym((g) => ({ ...g, [field]: value }));
  }
  function updatePrice(key, value) {
    setGym((g) => ({ ...g, prices: { ...g.prices, [key]: value } }));
  }
  function updateEquipment(key) {
    setGym((g) => ({ ...g, equipment: { ...g.equipment, [key]: !g.equipment[key] } }));
  }
  function updateLink(key, value) {
    setGym((g) => ({ ...g, links: { ...g.links, [key]: value } }));
  }
  function addCommute() {
    setGym((g) => ({ ...g, commutes: [...(g.commutes || []), emptyCommute()] }));
  }
  function updateCommute(id, field, value) {
    setGym((g) => ({
      ...g,
      commutes: (g.commutes || []).map((c) => (c.id === id ? { ...c, [field]: value } : c)),
    }));
  }
  function removeCommute(id) {
    setGym((g) => ({ ...g, commutes: (g.commutes || []).filter((c) => c.id !== id) }));
  }

  const jsonPreview = useMemo(() => {
    const out = {
      ...gym,
      prices: Object.fromEntries(
        Object.entries(gym.prices).map(([k, v]) => [k, v === "" ? null : Number(v)])
      ),
    };
    return JSON.stringify(out, null, 2);
  }, [gym]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!gym.name.trim()) return;
    const finalGym = {
      ...gym,
      id: gym.id || uid(),
      prices: Object.fromEntries(
        Object.entries(gym.prices).map(([k, v]) => [k, v === "" ? "" : Number(v)])
      ),
    };
    onSave(finalGym);
  }

  function handleImport() {
    try {
      const parsed = JSON.parse(importText);
      setGym({
        ...emptyGym(),
        ...parsed,
        id: parsed.id || "",
        prices: { ...emptyGym().prices, ...(parsed.prices || {}) },
        equipment: { ...emptyGym().equipment, ...(parsed.equipment || {}) },
        links: { ...emptyGym().links, ...(parsed.links || {}) },
        commutes: Array.isArray(parsed.commutes)
          ? parsed.commutes.map((c) => ({ ...emptyCommute(), ...c }))
          : parsed.commute
          ? [{ ...emptyCommute(), ...parsed.commute }]
          : [],
      });
      setImportError("");
      setImportText("");
    } catch (err) {
      setImportError("That doesn't look like valid JSON — check for a stray comma or bracket.");
    }
  }

  async function copyJson() {
    try {
      await navigator.clipboard.writeText(jsonPreview);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) { }
  }

  function downloadJson() {
    const blob = new Blob([jsonPreview], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (gym.name ? gym.name.toLowerCase().replace(/\s+/g, "-") : "gym") + ".json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <button onClick={onCancel} style={styles.backBtn}>
        <ArrowLeft size={16} /> {existing ? "Back to gym" : "Back to list"}
      </button>
      <div style={styles.pageHead}>
        <h1 style={styles.h1}>{existing ? "Edit gym entry" : "Add a gym"}</h1>
        <p style={styles.sub}>Fill in what you know — the JSON on the right builds itself.</p>
      </div>

      <div style={styles.importBox}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <ClipboardList size={15} color="var(--ink-soft)" />
          <strong style={{ fontSize: 14, color: "var(--ink)" }}>Already have JSON for this gym? Paste it here.</strong>
        </div>
        <textarea
          style={styles.importArea}
          rows={3}
          placeholder='{"name": "...", "place": "...", ...}'
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
        />
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 8 }}>
          <button type="button" onClick={handleImport} style={styles.secondaryBtn}>
            <Upload size={14} style={{ marginRight: 6, verticalAlign: -2 }} />Load into form
          </button>
          {importError && <span style={{ color: "var(--brick-dark)", fontSize: 13 }}>{importError}</span>}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="two-col" style={styles.twoCol}>
        <div>
          <section style={styles.section}>
            <h2 style={styles.h2}>Basics</h2>
            <Field label="Gym name *">
              <input required style={styles.input} value={gym.name} onChange={(e) => update("name", e.target.value)} placeholder="Iron & Anchor Gym" />
            </Field>
            <Field label="Location">
              <input style={styles.input} value={gym.place} onChange={(e) => update("place", e.target.value)} placeholder="St. Julian's, Malta" />
            </Field>
            <Field label="Short description">
              <textarea style={styles.textarea} rows={3} value={gym.description} onChange={(e) => update("description", e.target.value)} placeholder="What's it actually like — lifting crowd or fitness classes, busy hours, vibe…" />
            </Field>
            <Field label="Image link">
              <input style={styles.input} value={gym.image} onChange={(e) => update("image", e.target.value)} placeholder="https://…" />
            </Field>
            <Field label="Logo link">
              <input style={styles.input} value={gym.logo} onChange={(e) => update("logo", e.target.value)} placeholder="https://…" />
            </Field>
          </section>

          <section style={styles.section}>
            <h2 style={styles.h2}>Links</h2>
            {LINK_FIELDS.map((f) => {
              const Icon = f.icon;
              return (
                <Field key={f.key} label={f.label}>
                  <div style={styles.linkInputWrap}>
                    <Icon size={15} color="var(--ink-soft)" style={styles.linkInputIcon} />
                    <input
                      style={{ ...styles.input, paddingLeft: 34 }}
                      value={gym.links?.[f.key] || ""}
                      onChange={(e) => updateLink(f.key, e.target.value)}
                      placeholder={f.placeholder}
                    />
                  </div>
                </Field>
              );
            })}
          </section>

          <section style={styles.section}>
            <h2 style={styles.h2}>Pricing</h2>
            <div style={styles.priceInputGrid}>
              {PRICE_FIELDS.map((f) => (
                <Field key={f.key} label={f.label}>
                  <div style={styles.priceInputWrap}>
                    <span style={styles.euroSign}>€</span>
                    <input
                      type="number" min="0" style={{ ...styles.input, paddingLeft: 24 }}
                      value={gym.prices[f.key]}
                      onChange={(e) => updatePrice(f.key, e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </Field>
              ))}
            </div>
            <Field label="Special offer">
              <input style={styles.input} value={gym.specialOffer} onChange={(e) => update("specialOffer", e.target.value)} placeholder="e.g. 15% off if paid annually, student rate available…" />
            </Field>
          </section>

          <section style={styles.section}>
            <h2 style={styles.h2}>Equipment on the floor</h2>
            <p style={{ ...styles.sub, marginTop: -6, marginBottom: 10 }}>Tick what's actually there.</p>
            <div style={styles.equipCheckGrid}>
              {EQUIPMENT_LIST.map((e) => (
                <label key={e.key} style={styles.checkRow}>
                  <input type="checkbox" checked={!!gym.equipment[e.key]} onChange={() => updateEquipment(e.key)} />
                  <span>{e.label}</span>
                </label>
              ))}
            </div>
          </section>

          <section style={styles.section}>
            <h2 style={styles.h2}>Getting there</h2>
            <p style={{ ...styles.sub, marginTop: -6, marginBottom: 10 }}>
              Add a route for each starting point you'd travel from — on foot, by bus, or both. All times are typed in by hand, nothing is calculated.
            </p>
            {(gym.commutes || []).map((c) => (
              <div key={c.id} style={styles.commuteEditRow}>
                <div style={styles.commuteEditTop}>
                  <input
                    style={{ ...styles.input, flex: 1 }}
                    value={c.from}
                    onChange={(e) => updateCommute(c.id, "from", e.target.value)}
                    placeholder="Starting point / address, e.g. Bugibba"
                  />
                  <select
                    style={{ ...styles.select, ...styles.commuteModeSelect }}
                    value={c.mode}
                    onChange={(e) => updateCommute(c.id, "mode", e.target.value)}
                  >
                    {COMMUTE_MODES.map((m) => (
                      <option key={m.key} value={m.key}>{m.label}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => removeCommute(c.id)}
                    style={styles.iconBtn}
                    aria-label="Remove route"
                  >
                    <Trash2 size={14} color="var(--brick-dark)" />
                  </button>
                </div>
                <div style={styles.commuteEditBottom}>
                  {c.mode === "foot" && (
                    <input
                      style={{ ...styles.input, flex: 1 }}
                      value={c.walkTime}
                      onChange={(e) => updateCommute(c.id, "walkTime", e.target.value)}
                      placeholder="Walk time, e.g. 10 min"
                    />
                  )}
                  {c.mode === "bus" && (
                    <>
                      <input
                        style={{ ...styles.input, flex: 1 }}
                        value={c.busTime}
                        onChange={(e) => updateCommute(c.id, "busTime", e.target.value)}
                        placeholder="Time by bus, e.g. 18 min"
                      />
                      <input
                        style={{ ...styles.input, flex: 1 }}
                        value={c.buses}
                        onChange={(e) => updateCommute(c.id, "buses", e.target.value)}
                        placeholder="Bus number(s), e.g. 13, 45"
                      />
                    </>
                  )}
                  {c.mode === "combined" && (
                    <>
                      <input
                        style={{ ...styles.input, flex: 1 }}
                        value={c.walkTime}
                        onChange={(e) => updateCommute(c.id, "walkTime", e.target.value)}
                        placeholder="Walk time, e.g. 6 min"
                      />
                      <input
                        style={{ ...styles.input, flex: 1 }}
                        value={c.buses}
                        onChange={(e) => updateCommute(c.id, "buses", e.target.value)}
                        placeholder="Bus number(s), e.g. 12, 22"
                      />
                      <input
                        style={{ ...styles.input, flex: 1 }}
                        value={c.totalTime}
                        onChange={(e) => updateCommute(c.id, "totalTime", e.target.value)}
                        placeholder="Total time (walk + bus), e.g. 22 min"
                      />
                    </>
                  )}
                </div>
                <div style={{ marginTop: 8 }}>
                  <input
                    style={styles.input}
                    value={c.notes}
                    onChange={(e) => updateCommute(c.id, "notes", e.target.value)}
                    placeholder="Notes (optional)"
                  />
                </div>
                <div style={{ marginTop: 8 }}>
                  <div style={styles.linkInputWrap}>
                    <Navigation size={14} color="var(--ink-soft)" style={styles.linkInputIcon} />
                    <input
                      style={{ ...styles.input, paddingLeft: 32 }}
                      value={c.mapsLink || ""}
                      onChange={(e) => updateCommute(c.id, "mapsLink", e.target.value)}
                      placeholder="Google Maps link (optional) — tapping this route will open it"
                    />
                  </div>
                </div>
              </div>
            ))}
            <button type="button" onClick={addCommute} style={styles.secondaryBtn}>
              <Plus size={14} style={{ marginRight: 6, verticalAlign: -2 }} />Add a route
            </button>
          </section>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" style={styles.primaryBtn}>
              {existing ? "Save changes" : "Add gym to my list"}
            </button>
            <button type="button" onClick={onCancel} style={styles.secondaryBtn}>Cancel</button>
          </div>
        </div>

        <div>
          <section style={{ ...styles.priceCard, position: "sticky", top: 82, maxWidth: "100%", overflow: "hidden" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: jsonExpanded ? 10 : 0, flexWrap: "wrap", gap: 8 }}>
              <button
                type="button"
                onClick={() => setJsonExpanded((v) => !v)}
                style={{ ...styles.h2, margin: 0, background: "none", border: "none", padding: 0, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, color: "var(--ink)" }}
                aria-expanded={jsonExpanded}
              >
                JSON preview
                <span style={{ fontSize: 12, fontFamily: "var(--font-body)", fontWeight: 600, color: "var(--ink-soft)" }}>
                  {jsonExpanded ? "▲ hide" : "▼ show"}
                </span>
              </button>
              <div style={{ display: "flex", gap: 6 }}>
                <button type="button" onClick={copyJson} style={styles.iconBtn} title="Copy JSON">
                  <Copy size={14} />
                </button>
                <button type="button" onClick={downloadJson} style={styles.iconBtn} title="Download JSON">
                  <Download size={14} />
                </button>
              </div>
            </div>
            {copied && <div style={{ fontSize: 12, color: "var(--olive)", marginTop: 6, marginBottom: 6 }}>Copied to clipboard</div>}
            {jsonExpanded ? (
              <pre style={styles.jsonPre}>{jsonPreview}</pre>
            ) : (
              <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "8px 0 0" }}>
                Hidden to keep the page tidy — click "show" to view or copy the raw JSON for this gym.
              </p>
            )}
          </section>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={styles.fieldLabel}>{label}</label>
      {children}
    </div>
  );
}

const styles = {
  appRoot: { minHeight: "100vh", background: "var(--bg)", fontFamily: "var(--font-body)", color: "var(--ink)" },
  container: { maxWidth: 1080, margin: "0 auto", padding: "28px 20px 60px" },
  nav: { background: "var(--ink)", position: "sticky", top: 0, zIndex: 10 },
  navInner: { maxWidth: 1080, margin: "0 auto", padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  brand: { display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer", padding: 0 },
  brandText: { fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 20, letterSpacing: 1, color: "var(--card)" },
  navBtn: { background: "transparent", border: "1px solid rgba(247,242,234,0.25)", color: "var(--card)", padding: "8px 14px", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer" },
  navBtnActive: { background: "var(--brick)", borderColor: "var(--brick)" },
  pageHead: { marginBottom: 18 },
  h1: { fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 36, margin: 0, letterSpacing: 0.3 },
  h2: { fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 21, margin: "0 0 10px", letterSpacing: 0.3 },
  sub: { color: "var(--ink-soft)", fontSize: 15, margin: "6px 0 0" },
  body: { color: "var(--ink)", fontSize: 15, lineHeight: 1.6, margin: 0 },
  filterBar: { display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 22, alignItems: "center" },
  searchWrap: { display: "flex", alignItems: "center", gap: 8, background: "var(--card)", border: "1px solid var(--line)", borderRadius: 10, padding: "10px 14px", flex: "1 1 220px" },
  searchInput: { border: "none", background: "transparent", outline: "none", fontSize: 14, width: "100%", color: "var(--ink)" },
  filterGroup: { display: "flex", alignItems: "center", gap: 8, background: "var(--card)", border: "1px solid var(--line)", borderRadius: 10, padding: "8px 12px" },
  select: { border: "none", background: "transparent", fontSize: 14, color: "var(--ink)", outline: "none", cursor: "pointer" },
  starToggle: { display: "flex", alignItems: "center", gap: 7, background: "var(--card)", border: "1px solid var(--line)", borderRadius: 10, padding: "10px 14px", fontSize: 14, fontWeight: 600, color: "var(--ink-soft)", cursor: "pointer" },
  starToggleActive: { background: "#F3E7CE", borderColor: "var(--brass)", color: "var(--brick-dark)" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 },
  card: { background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, overflow: "hidden", cursor: "pointer", display: "flex", flexDirection: "column" },
  cardImageWrap: { position: "relative", height: 150, background: "var(--card-alt)" },
  cardImage: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  cardImageFallback: { width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--card-alt)" },
  cardStar: { position: "absolute", top: 10, right: 10, background: "rgba(43,36,32,0.55)", border: "none", borderRadius: "50%", width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" },
  cardBody: { padding: "14px 16px 16px", display: "flex", flexDirection: "column", flex: 1 },
  cardTitle: { fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 20, margin: "0 0 4px" },
  cardMeta: { display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "var(--ink-soft)" },
  labelPill: { display: "inline-block", marginTop: 8, background: "#F3E7CE", color: "var(--brick-dark)", fontSize: 12, fontWeight: 600, padding: "3px 9px", borderRadius: 999 },
  cardFooter: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: 12 },
  priceTag: { fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 20, color: "var(--brick)" },
  priceTagSuffix: { fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, color: "var(--ink-soft)" },
  equipCount: { fontSize: 12, color: "var(--ink-soft)" },
  emptyState: { textAlign: "center", padding: "60px 20px", background: "var(--card)", border: "1px dashed var(--line)", borderRadius: 16 },
  primaryBtn: { background: "var(--brick)", color: "#fff", border: "none", borderRadius: 10, padding: "12px 20px", fontSize: 14, fontWeight: 700, cursor: "pointer" },
  secondaryBtn: { background: "var(--card)", color: "var(--ink)", border: "1px solid var(--line)", borderRadius: 10, padding: "12px 20px", fontSize: 14, fontWeight: 700, cursor: "pointer" },
  dangerBtn: { background: "var(--card)", color: "var(--brick-dark)", border: "1px solid var(--brick)", borderRadius: 10, padding: "12px 20px", fontSize: 14, fontWeight: 700, cursor: "pointer" },
  linkBtn: { background: "none", border: "none", color: "var(--brick)", textDecoration: "underline", cursor: "pointer", fontSize: 14 },
  backBtn: { display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: "var(--ink-soft)", fontSize: 14, fontWeight: 600, cursor: "pointer", marginBottom: 18, padding: 0 },
  detailHero: { position: "relative", height: 260, borderRadius: 16, overflow: "hidden", marginBottom: 22 },
  detailImage: { width: "100%", height: "100%", objectFit: "cover" },
  detailHeroOverlay: { position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(43,36,32,0) 40%, rgba(43,36,32,0.75) 100%)", display: "flex", alignItems: "flex-end", gap: 14, padding: 20 },
  logo: { width: 56, height: 56, borderRadius: 10, objectFit: "cover", border: "2px solid #fff", background: "#fff" },
  detailTitle: { fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 32, color: "#fff", margin: "0 0 4px" },
  twoCol: { display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 26, alignItems: "start" },
  section: { marginBottom: 24 },
  equipGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 },
  equipChip: { display: "flex", alignItems: "center", gap: 8, background: "var(--card)", border: "1px solid var(--line)", borderRadius: 10, padding: "9px 12px", fontSize: 13.5 },
  equipDot: { width: 18, height: 18, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  priceCard: { background: "var(--card)", border: "1px solid var(--line)", borderRadius: 16, padding: 20, marginBottom: 24 },
  priceTable: { width: "100%", borderCollapse: "collapse" },
  priceRow: { borderBottom: "1px solid var(--line)" },
  priceLabel: { padding: "10px 4px", fontSize: 14, color: "var(--ink-soft)", fontWeight: 600 },
  priceValue: { padding: "10px 4px", fontSize: 16, fontWeight: 700, textAlign: "right", fontFamily: "var(--font-display)", color: "var(--brick)" },
  offerBox: { marginTop: 14, background: "var(--olive-soft)", borderRadius: 10, padding: "10px 12px", fontSize: 13.5, color: "var(--ink)" },
  importBox: { background: "var(--card)", border: "1px dashed var(--line)", borderRadius: 14, padding: 16, marginBottom: 22 },
  importArea: { width: "100%", border: "1px solid var(--line)", borderRadius: 8, padding: 10, fontSize: 13, fontFamily: "monospace", background: "var(--bg)", color: "var(--ink)", resize: "vertical" },
  fieldLabel: { display: "block", fontSize: 13, fontWeight: 700, color: "var(--ink-soft)", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 },
  input: { width: "100%", border: "1px solid var(--line)", borderRadius: 9, padding: "10px 12px", fontSize: 14.5, background: "var(--card)", color: "var(--ink)" },
  textarea: { width: "100%", border: "1px solid var(--line)", borderRadius: 9, padding: "10px 12px", fontSize: 14.5, background: "var(--card)", color: "var(--ink)", resize: "vertical" },
  priceInputGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12, marginBottom: 6 },
  priceInputWrap: { position: "relative" },
  euroSign: { position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--ink-soft)", fontSize: 14 },
  equipCheckGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 4 },
  checkRow: { display: "flex", alignItems: "center", gap: 9, fontSize: 14, padding: "7px 4px", cursor: "pointer" },
  jsonPre: { background: "var(--ink)", color: "#E8E0D2", borderRadius: 10, padding: 14, fontSize: 12, lineHeight: 1.5, maxHeight: 420, overflowY: "auto", overflowX: "hidden", margin: "10px 0 0", fontFamily: "monospace", whiteSpace: "pre-wrap", wordBreak: "break-word", maxWidth: "100%", boxSizing: "border-box" },
  iconBtn: { background: "var(--bg)", border: "1px solid var(--line)", borderRadius: 8, padding: 8, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" },

  locationWrap: { marginBottom: 22, borderColor: "var(--line)" },
  locationWrapActive: { borderColor: "var(--brick)", background: "#FBF6EC" },
  clearLocBtn: { background: "var(--card-alt)", border: "none", borderRadius: "50%", width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--ink-soft)", flexShrink: 0 },
  commuteMatchPill: { display: "flex", alignItems: "center", gap: 6, marginTop: 8, background: "var(--olive-soft)", color: "var(--ink)", fontSize: 12, fontWeight: 600, padding: "4px 9px", borderRadius: 999, maxWidth: "100%", wordBreak: "break-word", whiteSpace: "normal" },

  linkRow: { display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 22 },
  linkChip: { display: "flex", alignItems: "center", gap: 7, background: "var(--card)", border: "1px solid var(--line)", borderRadius: 999, padding: "8px 14px", fontSize: 13.5, fontWeight: 600, color: "var(--ink)", textDecoration: "none" },

  commuteList: { display: "flex", flexDirection: "column", gap: 10 },
  commuteCard: { display: "flex", gap: 12, background: "var(--card)", border: "1px solid var(--line)", borderRadius: 12, padding: "12px 14px" },
  commuteIconWrap: { width: 34, height: 34, borderRadius: "50%", background: "var(--olive-soft)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  commuteFrom: { fontSize: 13.5, fontWeight: 700, color: "var(--ink)" },
  commuteDetail: { fontSize: 13.5, color: "var(--ink-soft)", marginTop: 2 },
  commuteNotes: { fontSize: 12.5, color: "var(--ink-soft)", marginTop: 4, fontStyle: "italic" },

  linkInputWrap: { position: "relative" },
  linkInputIcon: { position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" },

  commuteEditRow: { background: "var(--card)", border: "1px solid var(--line)", borderRadius: 12, padding: 12, marginBottom: 10 },
  commuteEditTop: { display: "flex", gap: 8, marginBottom: 8 },
  commuteEditBottom: { display: "flex", gap: 8, flexWrap: "wrap" },
  commuteModeSelect: { background: "var(--card)", border: "1px solid var(--line)", borderRadius: 9, padding: "10px 12px" },
};