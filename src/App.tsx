import { useEffect, useMemo, useRef, useState } from "react";
import lottie, { type AnimationItem } from "lottie-web";
import {
  ArrowDownUp, ArrowRight, Bell, Check, ChevronDown, CircleHelp,
  Compass, Gem, Heart, LayoutGrid, ListFilter, Search, Settings2, ShieldCheck,
  Sparkles, TrendingUp, UserRound, X, Zap
} from "lucide-react";

type Gift = {
  id: number;
  name: string;
  collection: string;
  emoji: string;
  price: number;
  change: number;
  floor: number;
  seller: string;
  rarity: string;
  tone: string;
  category: string;
  owned?: boolean;
};

type Trade = {
  id: number;
  title: string;
  emoji: string;
  type: "Покупка" | "Продажа";
  price: number;
  date: string;
};

const initialGifts: Gift[] = [
  { id: 1, name: "Plush Pepe", collection: "Telegram Gifts", emoji: "🐸", price: 142, change: 12.8, floor: 128, seller: "@frogdealer", rarity: "Legendary", tone: "mint", category: "Популярное" },
  { id: 2, name: "Durov's Cap", collection: "Telegram Gifts", emoji: "🧢", price: 86, change: 5.2, floor: 79, seller: "@tonwhale", rarity: "Epic", tone: "violet", category: "Популярное" },
  { id: 3, name: "Berry Box", collection: "Telegram Gifts", emoji: "🫐", price: 54, change: -2.4, floor: 51, seller: "@berryclub", rarity: "Rare", tone: "blue", category: "Новинки" },
  { id: 4, name: "Vintage Cigar", collection: "Telegram Gifts", emoji: "🚬", price: 210, change: 18.6, floor: 188, seller: "@oldmoney", rarity: "Legendary", tone: "amber", category: "Редкие" },
  { id: 5, name: "Magic Potion", collection: "Telegram Gifts", emoji: "🧪", price: 38, change: 3.1, floor: 35, seller: "@alchemy", rarity: "Uncommon", tone: "pink", category: "Новинки" },
  { id: 6, name: "Signet Ring", collection: "Telegram Gifts", emoji: "💍", price: 320, change: 9.4, floor: 295, seller: "@ringmaster", rarity: "Legendary", tone: "gold", category: "Редкие" },
];

const money = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 2 });
const giftSlug = (name: string) => name.toLowerCase().normalize("NFKD").replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type GiftModel = { name?: string; crafted?: boolean; rarity?: number; rarityTier?: string; documentId?: string };
const backdropChoices = [
  { id: "mint", label: "Мята", color: "mint" },
  { id: "violet", label: "Аметист", color: "violet" },
  { id: "blue", label: "Лёд", color: "blue" },
  { id: "amber", label: "Янтарь", color: "amber" },
];
const symbolChoices = ["✦", "❖", "✧", "✺"];

function GiftArtwork({ gift, large = false }: { gift: Gift; large?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<AnimationItem | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const [models, setModels] = useState<GiftModel[]>([]);
  const [modelIndex, setModelIndex] = useState(0);
  const [backdrop, setBackdrop] = useState(gift.tone);
  const [symbolIndex, setSymbolIndex] = useState(0);

  useEffect(() => {
    let active = true;
    const slug = giftSlug(gift.name);
    fetch(`https://api.changes.tg/models/${encodeURIComponent(slug)}`)
      .then((response) => { if (!response.ok) throw new Error("Models unavailable"); return response.json(); })
      .then((payload) => {
        if (!active) return;
        const list: GiftModel[] = Array.isArray(payload) ? payload : Array.isArray(payload.models) ? payload.models : [];
        const available = list.filter((item) => item?.name);
        setModels(available);
        const first = available.findIndex((item) => !item.crafted);
        setModelIndex(first >= 0 ? first : 0);
      })
      .catch(() => { if (active) setModels([]); });
    return () => { active = false; };
  }, [gift.name]);

  const selectedModel = models[modelIndex];
  useEffect(() => {
    let active = true;
    let currentAnimation: AnimationItem | null = null;
    setStatus("loading");
    if (animationRef.current) { animationRef.current.destroy(); animationRef.current = null; }
    const renderGift = async () => {
      try {
        if (!selectedModel?.name) throw new Error("No model listed");
        const slug = giftSlug(gift.name);
        const route = selectedModel.documentId
          ? `https://api.changes.tg/document/${encodeURIComponent(selectedModel.documentId)}.json`
          : `https://api.changes.tg/model/${encodeURIComponent(slug)}/${encodeURIComponent(selectedModel.name)}.json`;
        const response = await fetch(route);
        if (!response.ok) throw new Error("Animation unavailable");
        const animationData = await response.json();
        if (!active || !containerRef.current) return;
        currentAnimation = lottie.loadAnimation({
          container: containerRef.current, renderer: "svg", loop: true, autoplay: true,
          animationData, rendererSettings: { preserveAspectRatio: "xMidYMid meet", progressiveLoad: true },
        });
        animationRef.current = currentAnimation;
        currentAnimation.addEventListener("DOMLoaded", () => { if (active) setStatus("ready"); });
        currentAnimation.addEventListener("data_failed", () => { if (active) setStatus("fallback"); });
      } catch { if (active) setStatus("fallback"); }
    };
    void renderGift();
    return () => { active = false; currentAnimation?.destroy(); };
  }, [gift.name, selectedModel?.name, selectedModel?.documentId]);

  return (
    <div className={large ? "gift-art-editor" : "gift-art-editor"}>
      <div className={`gift-art-wrap ${large ? "gift-art-large" : ""} gift-backdrop-${backdrop}`}>
        <span className="gift-art-symbol" aria-hidden="true">{symbolChoices[symbolIndex]}</span>
        <div ref={containerRef} className={`gift-lottie ${status === "ready" ? "is-ready" : ""}`} aria-label={`${gift.name} animated Telegram collectible model`} />
        {status !== "ready" && <span className="gift-emoji">{gift.emoji}</span>}
        {status === "loading" && <span className="gift-art-loading" aria-hidden="true" />}
      </div>
      {large && <div className="gift-variant-controls">
        <label>МОДЕЛЬ
          <select value={String(modelIndex)} onChange={(event) => setModelIndex(Number(event.target.value))} disabled={!models.length}>
            {models.length ? models.map((model, index) => <option key={model.documentId || model.name || index} value={index}>{model.name}{model.crafted ? " · crafted" : ""}</option>) : <option value="0">Стандартная модель</option>}
          </select>
        </label>
        <label>ФОН
          <select value={backdrop} onChange={(event) => setBackdrop(event.target.value)}>
            {backdropChoices.map((choice) => <option key={choice.id} value={choice.color}>{choice.label}</option>)}
          </select>
        </label>
        <label>СИМВОЛ
          <select value={String(symbolIndex)} onChange={(event) => setSymbolIndex(Number(event.target.value))}>
            {symbolChoices.map((symbol, index) => <option key={symbol} value={index}>{symbol}</option>)}
          </select>
        </label>
      </div>}
    </div>
  );
}
const initialTrades: Trade[] = [
  { id: 101, title: "Durov's Cap", emoji: "🧢", type: "Покупка", price: 79, date: "Сегодня, 14:32" },
  { id: 102, title: "Magic Potion", emoji: "🧪", type: "Продажа", price: 46, date: "Вчера, 19:08" },
  { id: 103, title: "Berry Box", emoji: "🫐", type: "Покупка", price: 49, date: "Вчера, 12:41" },
];


function GiftThumbnail({ gift }: { gift: Gift }) {
  const [imageUrl, setImageUrl] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const slug = giftSlug(gift.name);
    fetch(`https://api.changes.tg/models/${encodeURIComponent(slug)}`)
      .then((response) => { if (!response.ok) throw new Error("Models unavailable"); return response.json(); })
      .then((payload) => {
        const list: GiftModel[] = Array.isArray(payload) ? payload : Array.isArray(payload.models) ? payload.models : [];
        const model = list.find((item) => item?.name && !item.crafted) || list.find((item) => item?.name);
        if (!model?.name) throw new Error("No model");
        const url = model.documentId
          ? `https://api.changes.tg/document/${encodeURIComponent(model.documentId)}.png`
          : `https://api.changes.tg/model/${encodeURIComponent(slug)}/${encodeURIComponent(model.name)}.png`;
        if (active) setImageUrl(url);
      })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [gift.name]);

  if (failed || !imageUrl) return <span className="gift-thumbnail-placeholder" aria-label={gift.name}>{failed ? gift.name.slice(0, 1) : "…"}</span>;
  return <img className="gift-thumbnail-image" src={imageUrl} alt={gift.name} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}

function App() {
  const [tab, setTab] = useState("market");
  const [category, setCategory] = useState("Все");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("Сначала популярные");
  const [balance, setBalance] = useState(1248.5);
  const [gifts, setGifts] = useState(initialGifts);
  const [trades, setTrades] = useState(initialTrades);
  const [favorites, setFavorites] = useState<number[]>([2, 6]);
  const [toast, setToast] = useState("");
  const [selected, setSelected] = useState<Gift | null>(null);
  const [showSell, setShowSell] = useState(false);
  const [sellPrice, setSellPrice] = useState("165");
  const [notifications, setNotifications] = useState(true);
  const [compact, setCompact] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    const loadState = async () => {
      try {
        const response = await fetch("/api/state");
        if (!response.ok) throw new Error("API unavailable");
        const saved = await response.json();
        if (!active) return;
        if (typeof saved.balance === "number") setBalance(saved.balance);
        if (Array.isArray(saved.gifts)) setGifts(saved.gifts);
        if (Array.isArray(saved.trades)) setTrades(saved.trades);
        if (Array.isArray(saved.favorites)) setFavorites(saved.favorites);
        if (typeof saved.preferences?.notifications === "boolean") setNotifications(saved.preferences.notifications);
        if (typeof saved.preferences?.compact === "boolean") setCompact(saved.preferences.compact);
      } catch {
        try {
          const raw = localStorage.getItem("nft-reseller-state");
          if (raw) {
            const saved = JSON.parse(raw);
            if (!active) return;
            if (typeof saved.balance === "number") setBalance(saved.balance);
            if (Array.isArray(saved.gifts)) setGifts(saved.gifts);
            if (Array.isArray(saved.trades)) setTrades(saved.trades);
            if (Array.isArray(saved.favorites)) setFavorites(saved.favorites);
            if (typeof saved.preferences?.notifications === "boolean") setNotifications(saved.preferences.notifications);
            if (typeof saved.preferences?.compact === "boolean") setCompact(saved.preferences.compact);
          }
        } catch {
          // Ignore damaged local cache and continue with the demo seed.
        }
      } finally {
        if (active) setHydrated(true);
      }
    };
    void loadState();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const snapshot = { balance, gifts, trades, favorites, preferences: { notifications, compact } };
    localStorage.setItem("nft-reseller-state", JSON.stringify(snapshot));
    void fetch("/api/state", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(snapshot),
    }).catch(() => {
      // Browser cache remains available when the API is offline.
    });
  }, [hydrated, balance, gifts, trades, favorites, notifications, compact]);

  const filtered = useMemo(() => {
    const list = gifts.filter((gift) => {
      const matchesCategory = category === "Все" || gift.category === category;
      const matchesQuery = (gift.name + gift.collection + gift.seller).toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesQuery;
    });
    if (sort === "Сначала дешевле") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "Сначала дороже") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [gifts, category, query, sort]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const buyGift = (gift: Gift) => {
    if (balance < gift.price) {
      notify("Недостаточно TON для покупки");
      return;
    }
    setBalance((value) => Number((value - gift.price).toFixed(2)));
    setGifts((items) => items.map((item) => item.id === gift.id ? { ...item, owned: true } : item));
    setTrades((items) => [{ id: Date.now(), title: gift.name, emoji: gift.emoji, type: "Покупка", price: gift.price, date: "Только что" }, ...items]);
    setSelected(null);
    notify(gift.name + " теперь в твоём профиле!");
  };

  const sellGift = () => {
    const price = Number(sellPrice);
    if (!selected || !Number.isFinite(price) || price <= 0) return;
    setBalance((value) => Number((value + price).toFixed(2)));
    setTrades((items) => [{ id: Date.now(), title: selected.name, emoji: selected.emoji, type: "Продажа", price, date: "Только что" }, ...items]);
    setGifts((items) => items.map((item) => item.id === selected.id ? { ...item, owned: false, price, seller: "@you" } : item));
    setShowSell(false);
    setSelected(null);
    notify("Лот выставлен и продан в демо-режиме");
  };

  const toggleFavorite = (id: number) => setFavorites((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);

  const buyBaseGift = (gift: Gift) => {
    if (balance < gift.price) {
      notify("Недостаточно TON для покупки");
      return;
    }
    const ownedGift = { ...gift, id: Date.now(), owned: true, seller: "@you", change: 0 };
    setBalance((value) => Number((value - gift.price).toFixed(2)));
    setGifts((items) => [...items, ownedGift]);
    setTrades((items) => [{ id: Date.now(), title: gift.name, emoji: gift.emoji, type: "Покупка", price: gift.price, date: "Только что" }, ...items]);
    notify(gift.name + " добавлен в инвентарь без улучшений");
  };

  const nav = [
    { id: "market", label: "Маркетплейс", icon: Compass },
    { id: "shop", label: "Магазин", icon: Gem },
    { id: "inventory", label: "Инвентарь", icon: LayoutGrid },
    { id: "profile", label: "Профиль", icon: UserRound },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setTab("market"); }}>
          <span className="brand-mark"><Gem size={22} /></span>
          <span>NFT<span className="brand-light">RESLLR</span><small>GIFT TRADING TERMINAL</small></span>
        </a>
        <div className="side-label">МЕНЮ</div>
        <nav className="side-nav">
          {nav.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-link ${tab === id ? "active" : ""}`} onClick={() => setTab(id)}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{id === "history" && <i className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="market-status"><span className="status-pulse" /><span>MARKET IS LIVE</span><b>●</b></div>
          <div className="sidebar-help"><div className="help-icon"><CircleHelp size={17} /></div><div><b>Нужна помощь?</b><span>Загляни в гайд платформы</span></div><ArrowRight size={15} /></div>
          <div className="sidebar-user"><div className="avatar">V</div><div><b>vovum</b><span>Pro reseller</span></div><button aria-label="Открыть профиль" onClick={() => setTab("profile")}><ChevronDown size={16} /></button></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>WORKSPACE</span><span className="crumb-slash">/</span><b>{nav.find((item) => item.id === tab)?.label.toUpperCase()}</b></div>
          <div className="top-actions">
            <div className="network-pill"><span /> TON NETWORK</div>
            <button className="icon-button notification-button" aria-label="Уведомления" onClick={() => notify("Новых уведомлений пока нет")}><Bell size={18} /><i /></button>
            <div className="top-divider" />
            <button className="balance-pill" onClick={() => setTab("profile")}><span className="ton-symbol">◆</span><span><small>МОЙ БАЛАНС</small><b>{money(balance)} TON</b></span><ArrowRight size={15} /></button>
          </div>
        </header>

        <div className="content-wrap">
          {tab === "market" && <>
            <section className="hero">
              <div className="hero-copy">
                <div className="eyebrow"><span className="eyebrow-line" /> THE GIFT EXCHANGE <span className="eyebrow-live">● LIVE</span></div>
                <h1>Лови момент.<br /><span>Забирай профит.</span></h1>
                <p>Покупай редкие Telegram-подарки ниже рынка,<br className="desktop-break" /> следи за ценой и забирай свою прибыль.</p>
                <button className="primary-button" onClick={() => document.getElementById("market-list")?.scrollIntoView({ behavior: "smooth" })}>Исследовать рынок <ArrowRight size={17} /></button>
              </div>
              <div className="hero-art" aria-hidden="true">
                <div className="orbit orbit-one" /><div className="orbit orbit-two" />
                <div className="hero-glow" /><div className="hero-crystal">💎</div>
                <div className="float-card float-card-top"><span>↗</span><div><small>FLOOR PRICE</small><b>+12.8%</b></div></div>
                <div className="float-card float-card-bottom"><span>✦</span><div><small>RARE FIND</small><b>Plush Pepe</b></div></div>
              </div>
              <div className="hero-index">01 <span>/</span> 04</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card"><div className="stat-top"><span>ОБЪЁМ РЫНКА</span><span className="stat-icon"><LayoutGrid size={16} /></span></div><div className="stat-value">248.6K <small>TON</small></div><div className="stat-foot positive"><TrendingUp size={14} /> +8.24% <span>за 24 часа</span></div><div className="sparkline"><svg viewBox="0 0 120 30" preserveAspectRatio="none"><path d="M0 25 L12 21 L22 24 L33 13 L45 18 L57 10 L69 15 L80 7 L92 12 L105 3 L120 5" /></svg></div></div>
              <div className="stat-card"><div className="stat-top"><span>АКТИВНЫЕ ЛОТЫ</span><span className="stat-icon"><Zap size={16} /></span></div><div className="stat-value">1,842</div><div className="stat-foot"><span className="live-mini" /> <span>Сейчас на площадке</span></div><div className="stat-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></div>
              <div className="stat-card"><div className="stat-top"><span>СРЕДНЯЯ ДОХОДНОСТЬ</span><span className="stat-icon"><TrendingUp size={16} /></span></div><div className="stat-value">14.8<small>%</small></div><div className="stat-foot positive"><TrendingUp size={14} /> +2.6% <span>к прошлой неделе</span></div><div className="stat-progress"><span /></div></div>
            </section>

            <section className="market-section" id="market-list">
              <div className="section-heading"><div><div className="section-kicker">DISCOVER</div><h2>Маркетплейс <span className="count-badge">06</span></h2><p>Подобрали интересные лоты для твоего следующего трейда.</p></div><button className="view-all" onClick={() => { setCategory("Все"); setQuery(""); }}>Сбросить фильтры <ArrowRight size={15} /></button></div>
              <div className="market-toolbar">
                <div className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти подарок или коллекцию..." /><kbd>⌘ K</kbd></div>
                <div className="sort-box"><ArrowDownUp size={15} /><select value={sort} onChange={(event) => setSort(event.target.value)}><option>Сначала популярные</option><option>Сначала дешевле</option><option>Сначала дороже</option></select><ChevronDown size={14} /></div>
              </div>
              <div className="category-row">{["Все", "Популярное", "Новинки", "Редкие"].map((item) => <button key={item} className={category === item ? "category active" : "category"} onClick={() => setCategory(item)}>{item}{item === "Все" && <span>06</span>}</button>)}<button className="filter-button" onClick={() => setSort(sort === "Сначала дешевле" ? "Сначала дороже" : "Сначала дешевле")}><ListFilter size={15} /> Фильтр</button></div>
              <div className="gift-grid">
                {filtered.map((gift) => <article className="gift-card" key={gift.id}>
                  <div className={`gift-visual ${gift.tone}`}><div className="visual-noise" /><span className="rarity-tag">{gift.rarity}</span><button className={favorites.includes(gift.id) ? "favorite active" : "favorite"} aria-label="В избранное" onClick={() => toggleFavorite(gift.id)}><Heart size={16} fill={favorites.includes(gift.id) ? "currentColor" : "none"} /></button><GiftThumbnail gift={gift} /><span className="visual-index">0{gift.id} / GIFT</span></div>
                  <div className="gift-info"><div className="gift-title-row"><div><h3>{gift.name}</h3><span>{gift.collection}</span></div><span className={gift.change >= 0 ? "change positive" : "change negative"}>{gift.change >= 0 ? "+" : ""}{gift.change}%</span></div><div className="gift-meta"><div><small>ТЕКУЩАЯ ЦЕНА</small><b><span className="ton-symbol">◆</span> {money(gift.price)} <small>TON</small></b></div><div className="floor-price"><small>FLOOR</small><b>{money(gift.floor)} TON</b></div></div><div className="gift-card-footer"><span className="seller"><span className="seller-avatar">{gift.seller.slice(1, 2).toUpperCase()}</span>{gift.seller}</span><button className="buy-button" onClick={() => setSelected(gift)}>{gift.owned ? "Мой лот" : "Купить"} <ArrowRight size={14} /></button></div></div>
                </article>)}
                {filtered.length === 0 && <div className="empty-state">Ничего не найдено. Попробуй изменить запрос.</div>}
              </div>
            </section>
          </>}

          {tab === "shop" && <section className="page-section shop-page">
            <div className="section-kicker">BASE GIFTS</div>
            <h1 className="page-title">Магазин <span>подарков</span></h1>
            <p className="page-subtitle">Здесь только базовые подарки — без фона, модели и символа. Улучшения можно будет добавить отдельно.</p>
            <div className="shop-grid">
              {initialGifts.map((gift) => <article className="shop-card" key={gift.id}>
                <div className="shop-art"><span>{gift.emoji}</span><small>БАЗОВЫЙ</small></div>
                <div className="shop-card-info">
                  <div><h3>{gift.name}</h3><span>{gift.collection}</span></div>
                  <div className="shop-price">◆ {money(gift.price)} <small>TON</small></div>
                  <button className="buy-button" onClick={() => buyBaseGift(gift)}>Купить <ArrowRight size={14} /></button>
                </div>
              </article>)}
            </div>
          </section>}

          {tab === "inventory" && <section className="page-section">
            <div className="section-kicker">YOUR COLLECTION</div>
            <h1 className="page-title">Мой <span>инвентарь</span></h1>
            <p className="page-subtitle">Все подарки, которые ты приобрёл в магазине или на маркетплейсе.</p>
            <div className="panel inventory-panel"><div className="panel-heading"><h2>Мои подарки</h2><span className="panel-count">{gifts.filter((gift) => gift.owned).length} предмета</span></div>
              {gifts.filter((gift) => gift.owned).length === 0 ? <div className="inventory-empty"><div>🎁</div><b>Пока здесь пусто</b><span>Покупай подарки в магазине или на маркетплейсе — они появятся здесь.</span><button className="primary-button" onClick={() => setTab("shop")}>Открыть магазин <ArrowRight size={15} /></button></div> : gifts.filter((gift) => gift.owned).map((gift) => <div className="trade-row" key={gift.id}><div className="trade-emoji">{gift.emoji}</div><div className="trade-name"><b>{gift.name}</b><span>{gift.rarity} · {gift.seller === "@you" ? "Базовый подарок" : "Коллекционный"}</span></div><b className="trade-amount up">{money(gift.price)} TON</b><button className="outline-button small" onClick={() => { setSelected(gift); setShowSell(true); }}>Продать</button></div>)}
            </div>
          </section>}

          {tab === "history" && <section className="page-section"><div className="section-kicker">ACTIVITY</div><h1 className="page-title">История <span>трейдов</span></h1><p className="page-subtitle">Все твои покупки и продажи в одном месте.</p><div className="history-summary"><div><small>ВСЕГО СДЕЛОК</small><b>{trades.length}</b></div><div><small>ПОКУПКИ</small><b>{trades.filter((trade) => trade.type === "Покупка").length}</b></div><div><small>ПРОДАЖИ</small><b>{trades.filter((trade) => trade.type === "Продажа").length}</b></div></div><div className="panel"><div className="panel-heading"><h2>Последние операции</h2><span className="panel-count">{trades.length} операций</span></div>{trades.map((trade) => <div className="trade-row" key={trade.id}><div className="trade-emoji">{trade.emoji}</div><div className="trade-name"><b>{trade.title}</b><span>{trade.date}</span></div><span className={trade.type === "Покупка" ? "trade-type buy" : "trade-type sell"}>{trade.type}</span><b className={trade.type === "Покупка" ? "trade-amount down" : "trade-amount up"}>{trade.type === "Покупка" ? "−" : "+"}{money(trade.price)} TON</b></div>)}</div></section>}

          {tab === "settings" && <section className="page-section"><div className="section-kicker">PREFERENCES</div><h1 className="page-title">Твои <span>настройки</span></h1><p className="page-subtitle">Настрой платформу под свой стиль торговли.</p><div className="panel settings-panel"><div className="panel-heading"><h2>Интерфейс</h2><span className="settings-symbol"><Settings2 size={17} /></span></div><div className="setting-row"><div><b>Компактный режим</b><span>Больше лотов на одном экране</span></div><button className={compact ? "toggle on" : "toggle"} onClick={() => setCompact(!compact)}><i /></button></div><div className="setting-row"><div><b>Push-уведомления</b><span>Новости рынка и изменения цен</span></div><button className={notifications ? "toggle on" : "toggle"} onClick={() => setNotifications(!notifications)}><i /></button></div><div className="setting-row"><div><b>Валюта отображения</b><span>Основная валюта баланса и лотов</span></div><span className="setting-value">TON <ChevronDown size={14} /></span></div></div><div className="panel security-panel"><div className="security-icon"><ShieldCheck size={21} /></div><div><b>Твои активы под контролем</b><span>Это демонстрационный режим. Реальные кошельки пока не подключены.</span></div></div></section>}

          {tab === "profile" && <section className="page-section"><div className="section-kicker">YOUR ACCOUNT</div><h1 className="page-title">Мой <span>профиль</span></h1><p className="page-subtitle">Твой личный торговый кабинет.</p><div className="profile-card"><div className="profile-avatar">V</div><div className="profile-details"><h2>vovum</h2><span>@vovumvovumov · На платформе с 2026</span><div className="pro-label"><Sparkles size={12} /> PRO RESELLER</div></div><button className="outline-button" onClick={() => notify("Редактирование профиля скоро появится")}>Изменить профиль</button></div><div className="profile-stats"><div className="profile-stat"><small>БАЛАНС</small><b>{money(balance)} <i>TON</i></b></div><div className="profile-stat"><small>МОИ ПОКУПКИ</small><b>{trades.filter((trade) => trade.type === "Покупка").length}</b></div><div className="profile-stat"><small>ИЗБРАННОЕ</small><b>{favorites.length}</b></div></div></section>}
        </div>
        <footer className="footer"><span>© 2026 NFT RESLLR</span><span>MADE FOR THE GIFT HUNTERS <span className="footer-star">✳</span></span><span>COLLECTIBLE ARTWORK: GiftChanges API</span></footer>
      </main>

      <nav className="mobile-nav">{nav.map(({ id, label, icon: Icon }) => <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}><Icon size={19} /><span>{label}</span></button>)}</nav>

      {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><div className="modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)}><X size={18} /></button><div className={`modal-art ${selected.tone}`}><GiftArtwork gift={selected} large /></div><div className="modal-kicker">TELEGRAM GIFT · {selected.rarity.toUpperCase()}</div><h2>{selected.name}</h2><p>Коллекционный подарок от сообщества Telegram.</p><div className="modal-price"><span>Цена лота</span><b>◆ {money(selected.price)} TON</b></div><div className="modal-price muted"><span>Цена пола</span><b>{money(selected.floor)} TON</b></div><button className="primary-button modal-buy" onClick={() => selected.owned ? (setSelected(null), setShowSell(true)) : buyGift(selected)}>{selected.owned ? "Продать подарок" : "Подтвердить покупку"} <ArrowRight size={16} /></button><div className="modal-note"><ShieldCheck size={14} /> Безопасная демо-сделка · реальные TON не списываются</div></div></div>}

      {showSell && selected && <div className="modal-backdrop" onClick={() => setShowSell(false)}><div className="modal sell-modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setShowSell(false)}><X size={18} /></button><div className="modal-kicker">CREATE LISTING</div><h2>Продать {selected.name}</h2><p>Укажи цену, по которой хочешь выставить подарок.</p><label className="price-input-label">ЦЕНА В TON</label><div className="price-input"><span>◆</span><input value={sellPrice} onChange={(event) => setSellPrice(event.target.value)} inputMode="decimal" /><small>TON</small></div><button className="primary-button modal-buy" onClick={sellGift}>Выставить лот <ArrowRight size={16} /></button><div className="modal-note"><Check size={14} /> Демо-режим: продажа будет отражена в истории</div></div></div>}

      {toast && <div className="toast"><span><Check size={15} /></span>{toast}</div>}
    </div>
  );
}

export default App;