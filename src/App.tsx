import { useEffect, useMemo, useRef, useState } from "react";
import lottie, { type AnimationItem } from "lottie-web";
import {
  ArrowDownUp, ArrowRight, Check, ChevronDown, Heart,
  Compass, Gem, ListFilter, Search, Settings2, ShieldCheck,
  Sparkles, UserRound, X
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
  { id: 1, name: "Santa Hat", collection: "Telegram Gifts", emoji: "🐸", price: 142, change: 12.8, floor: 128, seller: "@frogdealer", rarity: "Legendary", tone: "mint", category: "Популярное" },
  { id: 2, name: "Signet Ring", collection: "Telegram Gifts", emoji: "🧢", price: 86, change: 5.2, floor: 79, seller: "@tonwhale", rarity: "Epic", tone: "violet", category: "Популярное" },
  { id: 3, name: "Precious Peach", collection: "Telegram Gifts", emoji: "🫐", price: 54, change: -2.4, floor: 51, seller: "@berryclub", rarity: "Rare", tone: "blue", category: "Новинки" },
  { id: 4, name: "Plush Pepe", collection: "Telegram Gifts", emoji: "🚬", price: 210, change: 18.6, floor: 188, seller: "@oldmoney", rarity: "Legendary", tone: "amber", category: "Редкие" },
  { id: 5, name: "Spiced Wine", collection: "Telegram Gifts", emoji: "🧪", price: 38, change: 3.1, floor: 35, seller: "@alchemy", rarity: "Uncommon", tone: "pink", category: "Новинки" },
  { id: 6, name: "Jelly Bunny", collection: "Telegram Gifts", emoji: "💍", price: 320, change: 9.4, floor: 295, seller: "@ringmaster", rarity: "Legendary", tone: "gold", category: "Редкие" },
  { id: 7, name: "Durov's Cap", collection: "Telegram Gifts", emoji: "🌹", price: 95, change: 7.6, floor: 88, seller: "@rosevault", rarity: "Epic", tone: "pink", category: "Популярное" },
  { id: 8, name: "Perfume Bottle", collection: "Telegram Gifts", emoji: "🐰", price: 72, change: 4.3, floor: 68, seller: "@bunnyton", rarity: "Rare", tone: "mint", category: "Новинки" },
  { id: 9, name: "Eternal Rose", collection: "Telegram Gifts", emoji: "🎅", price: 118, change: 8.1, floor: 109, seller: "@northstar", rarity: "Epic", tone: "amber", category: "Популярное" },
  { id: 10, name: "Berry Box", collection: "Telegram Gifts", emoji: "🧴", price: 64, change: -1.2, floor: 61, seller: "@scentlab", rarity: "Rare", tone: "violet", category: "Новинки" },
  { id: 11, name: "Vintage Cigar", collection: "Telegram Gifts", emoji: "🍪", price: 43, change: 2.9, floor: 40, seller: "@sweetdeal", rarity: "Uncommon", tone: "amber", category: "Новинки" },
  { id: 12, name: "Magic Potion", collection: "Telegram Gifts", emoji: "🍑", price: 156, change: 11.4, floor: 145, seller: "@peachyton", rarity: "Legendary", tone: "pink", category: "Редкие" },
  { id: 13, name: "Kissed Frog", collection: "Telegram Gifts", emoji: "🧸", price: 82, change: 3.8, floor: 77, seller: "@toybox", rarity: "Rare", tone: "amber", category: "Популярное" },
  { id: 14, name: "Hex Pot", collection: "Telegram Gifts", emoji: "🌸", price: 134, change: 9.2, floor: 122, seller: "@sakuraton", rarity: "Epic", tone: "pink", category: "Редкие" },
  { id: 15, name: "Evil Eye", collection: "Telegram Gifts", emoji: "🐍", price: 188, change: 14.5, floor: 172, seller: "@lunartrade", rarity: "Legendary", tone: "mint", category: "Редкие" },
  { id: 16, name: "Sharp Tongue", collection: "Telegram Gifts", emoji: "💀", price: 105, change: 6.7, floor: 98, seller: "@skullmarket", rarity: "Epic", tone: "violet", category: "Популярное" },
  { id: 17, name: "Trapped Heart", collection: "Telegram Gifts", emoji: "🍪", price: 57, change: 1.8, floor: 53, seller: "@gingerbox", rarity: "Uncommon", tone: "amber", category: "Новинки" },
  { id: 18, name: "Skull Flower", collection: "Telegram Gifts", emoji: "🏆", price: 245, change: 16.3, floor: 226, seller: "@goldenlot", rarity: "Legendary", tone: "gold", category: "Редкие" },
  { id: 19, name: "Scared Cat", collection: "Telegram Gifts", emoji: "🐸", price: 68, change: 5.6, floor: 62, seller: "@frogkiss", rarity: "Rare", tone: "mint", category: "Популярное" },
  { id: 20, name: "Spy Agaric", collection: "Telegram Gifts", emoji: "💀", price: 174, change: 10.2, floor: 159, seller: "@skullflora", rarity: "Epic", tone: "violet", category: "Редкие" },
  { id: 21, name: "Homemade Cake", collection: "Telegram Gifts", emoji: "🍄", price: 92, change: 4.7, floor: 85, seller: "@fungi", rarity: "Rare", tone: "amber", category: "Новинки" },
  { id: 22, name: "Genie Lamp", collection: "Telegram Gifts", emoji: "👜", price: 44, change: 1.5, floor: 41, seller: "@lootton", rarity: "Uncommon", tone: "blue", category: "Новинки" },
  { id: 23, name: "Lunar Snake", collection: "Telegram Gifts", emoji: "💝", price: 128, change: 8.3, floor: 116, seller: "@heartvault", rarity: "Epic", tone: "pink", category: "Популярное" },
  { id: 24, name: "Party Sparkler", collection: "Telegram Gifts", emoji: "🔮", price: 230, change: 15.1, floor: 211, seller: "@astral", rarity: "Legendary", tone: "violet", category: "Редкие" },
  { id: 25, name: "Jester Hat", collection: "Telegram Gifts", emoji: "💡", price: 61, change: -1.8, floor: 58, seller: "@neonshop", rarity: "Uncommon", tone: "blue", category: "Новинки" },
  { id: 26, name: "Witch Hat", collection: "Telegram Gifts", emoji: "💎", price: 390, change: 19.4, floor: 365, seller: "@diamondton", rarity: "Legendary", tone: "gold", category: "Редкие" },
  { id: 27, name: "Hanging Star", collection: "Telegram Gifts", emoji: "🍀", price: 83, change: 6.1, floor: 76, seller: "@luckyclub", rarity: "Rare", tone: "mint", category: "Популярное" },
  { id: 28, name: "Love Candle", collection: "Telegram Gifts", emoji: "🎄", price: 57, change: 2.6, floor: 52, seller: "@winter", rarity: "Uncommon", tone: "mint", category: "Новинки" },
  { id: 29, name: "Cookie Heart", collection: "Telegram Gifts", emoji: "🌌", price: 205, change: 13.2, floor: 189, seller: "@starlord", rarity: "Epic", tone: "violet", category: "Редкие" },
  { id: 30, name: "Desk Calendar", collection: "Telegram Gifts", emoji: "🗝️", price: 147, change: 7.8, floor: 136, seller: "@keyholder", rarity: "Epic", tone: "gold", category: "Популярное" },
  { id: 31, name: "Jingle Bells", collection: "Telegram Gifts", emoji: "🎇", price: 36, change: 1.1, floor: 33, seller: "@party", rarity: "Uncommon", tone: "pink", category: "Новинки" },
  { id: 32, name: "Snow Mittens", collection: "Telegram Gifts", emoji: "🪩", price: 112, change: 5.9, floor: 104, seller: "@crystal", rarity: "Rare", tone: "blue", category: "Популярное" },
  { id: 33, name: "Voodoo Doll", collection: "Telegram Gifts", emoji: "👑", price: 275, change: 17.7, floor: 252, seller: "@royalty", rarity: "Legendary", tone: "gold", category: "Редкие" },
  { id: 34, name: "Mad Pumpkin", collection: "Telegram Gifts", emoji: "🛩️", price: 48, change: 2.2, floor: 45, seller: "@flyton", rarity: "Uncommon", tone: "blue", category: "Новинки" },
  { id: 35, name: "Hypno Lollipop", collection: "Telegram Gifts", emoji: "🌙", price: 99, change: 6.8, floor: 91, seller: "@moon", rarity: "Rare", tone: "violet", category: "Популярное" },
  { id: 36, name: "B-Day Candle", collection: "Telegram Gifts", emoji: "🔥", price: 185, change: 12.6, floor: 170, seller: "@firebird", rarity: "Epic", tone: "amber", category: "Редкие" },
  { id: 37, name: "Bunny Muffin", collection: "Telegram Gifts", emoji: "❄️", price: 73, change: 3.9, floor: 67, seller: "@snow", rarity: "Rare", tone: "blue", category: "Новинки" },
  { id: 38, name: "Astral Shard", collection: "Telegram Gifts", emoji: "🎟️", price: 165, change: 9.7, floor: 151, seller: "@ticket", rarity: "Epic", tone: "amber", category: "Популярное" },
  { id: 39, name: "Flying Broom", collection: "Telegram Gifts", emoji: "🐢", price: 52, change: 2.4, floor: 48, seller: "@turtle", rarity: "Uncommon", tone: "mint", category: "Новинки" },
  { id: 40, name: "Crystal Ball", collection: "Telegram Gifts", emoji: "❤️", price: 220, change: 14.8, floor: 202, seller: "@ruby", rarity: "Legendary", tone: "pink", category: "Редкие" },
  { id: 41, name: "Eternal Candle", collection: "Telegram Gifts", emoji: "📅", price: 42, change: 2.3, floor: 39, seller: "@calendar", rarity: "Uncommon", tone: "blue", category: "Новинки" },
  { id: 42, name: "Swiss Watch", collection: "Telegram Gifts", emoji: "🎁", price: 139, change: 8.9, floor: 127, seller: "@jackbox", rarity: "Epic", tone: "amber", category: "Популярное" },
  { id: 43, name: "Ginger Cookie", collection: "Telegram Gifts", emoji: "🍬", price: 55, change: 3.2, floor: 50, seller: "@candy", rarity: "Rare", tone: "pink", category: "Новинки" },
  { id: 44, name: "Mini Oscar", collection: "Telegram Gifts", emoji: "🧤", price: 66, change: 3.7, floor: 61, seller: "@mittens", rarity: "Rare", tone: "blue", category: "Новинки" },
  { id: 45, name: "Lol Pop", collection: "Telegram Gifts", emoji: "🎩", price: 158, change: 10.4, floor: 144, seller: "@tophat", rarity: "Epic", tone: "violet", category: "Редкие" },
  { id: 46, name: "Ion Gem", collection: "Telegram Gifts", emoji: "🎀", price: 78, change: 4.1, floor: 72, seller: "@bowtie", rarity: "Rare", tone: "pink", category: "Популярное" },
  { id: 47, name: "Star Notepad", collection: "Telegram Gifts", emoji: "🧹", price: 117, change: 6.5, floor: 108, seller: "@broom", rarity: "Epic", tone: "violet", category: "Редкие" },
  { id: 48, name: "Loot Bag", collection: "Telegram Gifts", emoji: "🧙", price: 84, change: 4.8, floor: 77, seller: "@witch", rarity: "Rare", tone: "violet", category: "Популярное" },
  { id: 49, name: "Love Potion", collection: "Telegram Gifts", emoji: "📿", price: 340, change: 18.1, floor: 319, seller: "@necklace", rarity: "Legendary", tone: "gold", category: "Редкие" },
  { id: 50, name: "Toy Bear", collection: "Telegram Gifts", emoji: "💗", price: 63, change: 3.4, floor: 58, seller: "@lovepotion", rarity: "Uncommon", tone: "pink", category: "Новинки" },
  { id: 51, name: "Diamond Ring", collection: "Telegram Gifts", emoji: "🐝", price: 89, change: 5.2, floor: 82, seller: "@beeclub", rarity: "Rare", tone: "amber", category: "Популярное" },
  { id: 52, name: "Sakura Flower", collection: "Telegram Gifts", emoji: "🏠", price: 196, change: 12.5, floor: 180, seller: "@gingerhouse", rarity: "Epic", tone: "amber", category: "Редкие" },
  { id: 53, name: "Sleigh Bell", collection: "Telegram Gifts", emoji: "☕", price: 47, change: 2.1, floor: 43, seller: "@teacup", rarity: "Uncommon", tone: "mint", category: "Новинки" },
  { id: 54, name: "Top Hat", collection: "Telegram Gifts", emoji: "🦋", price: 131, change: 7.7, floor: 120, seller: "@butterfly", rarity: "Epic", tone: "blue", category: "Популярное" },
  { id: 55, name: "Record Player", collection: "Telegram Gifts", emoji: "🚀", price: 245, change: 16.9, floor: 226, seller: "@rocketton", rarity: "Legendary", tone: "violet", category: "Редкие" },
  { id: 56, name: "Winter Wreath", collection: "Telegram Gifts", emoji: "🎈", price: 58, change: 2.8, floor: 54, seller: "@balloon", rarity: "Uncommon", tone: "pink", category: "Новинки" },
  { id: 57, name: "Snow Globe", collection: "Telegram Gifts", emoji: "🎼", price: 102, change: 6.2, floor: 94, seller: "@musicbox", rarity: "Rare", tone: "violet", category: "Популярное" },
  { id: 58, name: "Electric Skull", collection: "Telegram Gifts", emoji: "🐠", price: 173, change: 11.3, floor: 159, seller: "@goldfish", rarity: "Epic", tone: "amber", category: "Редкие" },
  { id: 59, name: "Tama Gadget", collection: "Telegram Gifts", emoji: "🌴", price: 71, change: 3.6, floor: 66, seller: "@palmtree", rarity: "Rare", tone: "mint", category: "Новинки" },
  { id: 60, name: "Candy Cane", collection: "Telegram Gifts", emoji: "🌍", price: 286, change: 17.2, floor: 264, seller: "@blueplanet", rarity: "Legendary", tone: "blue", category: "Редкие" },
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


function GiftThumbnail({ gift, baseOnly = false }: { gift: Gift; baseOnly?: boolean }) {
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imageIndex, setImageIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setImageUrls([]);
    setImageIndex(0);
    setFailed(false);

    const loadImage = async () => {
      const slugs = [...new Set([gift.name, giftSlug(gift.name)])];
      const urls: string[] = [];
      for (const name of slugs) {
        try {
          const response = await fetch(`https://api.changes.tg/gift/${encodeURIComponent(name)}`);
          if (!response.ok) continue;
          const payload = await response.json();
          const giftId = payload?.giftId ?? payload?.id ?? payload?.gift?.giftId ?? payload?.gift?.id;
          if (giftId !== undefined && giftId !== null && giftId !== "") {
            const id = encodeURIComponent(String(giftId));
            urls.push(`https://api.changes.tg/original/${id}.png`, `https://api.changes.tg/original/${id}.svg`);
            break;
          }
        } catch { /* Try the next canonical gift name. */ }
      }

      // If the original artwork lookup is unavailable, use the first official model.
      if (!urls.length) {
        for (const name of slugs) {
          try {
            const response = await fetch(`https://api.changes.tg/models/${encodeURIComponent(name)}`);
            if (!response.ok) continue;
            const payload = await response.json();
            const list: GiftModel[] = Array.isArray(payload) ? payload : Array.isArray(payload.models) ? payload.models : [];
            const model = list.find((item) => item?.name && !item.crafted) || list.find((item) => item?.name);
            if (!model) continue;
            if (model.documentId) {
              const id = encodeURIComponent(model.documentId);
              urls.push(`https://api.changes.tg/document/${id}.png`, `https://api.changes.tg/document/${id}.svg`);
            } else {
              const slug = giftSlug(name);
              urls.push(
                `https://api.changes.tg/model/${encodeURIComponent(slug)}/${encodeURIComponent(model.name!)}.png`,
                `https://api.changes.tg/model/${encodeURIComponent(slug)}/${encodeURIComponent(model.name!)}.svg`,
              );
            }
            break;
          } catch { /* Try the next canonical gift name. */ }
        }
      }
      if (active) {
        setImageUrls(urls);
        if (!urls.length) setFailed(true);
      }
    };

    void loadImage();
    return () => { active = false; };
  }, [gift.name]);

  if (failed || !imageUrls.length) return <span className="gift-thumbnail-placeholder" aria-label={gift.name} title={gift.name}>{gift.emoji}</span>;
  return <img
    className="gift-thumbnail-image"
    src={imageUrls[imageIndex]}
    alt={gift.name}
    loading="lazy"
    decoding="async"
    onError={() => {
      if (imageIndex + 1 < imageUrls.length) setImageIndex((index) => index + 1);
      else setFailed(true);
    }}
  />;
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
        if (Array.isArray(saved.gifts)) setGifts([...initialGifts.map((seed) => { const savedGift = saved.gifts.find((gift: Gift) => gift.id === seed.id); return savedGift ? { ...seed, ...savedGift, name: seed.name, collection: seed.collection } : seed; }), ...saved.gifts.filter((gift: Gift) => !initialGifts.some((seed) => seed.id === gift.id))]);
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
            if (Array.isArray(saved.gifts)) setGifts([...initialGifts.map((seed) => { const savedGift = saved.gifts.find((gift: Gift) => gift.id === seed.id); return savedGift ? { ...seed, ...savedGift, name: seed.name, collection: seed.collection } : seed; }), ...saved.gifts.filter((gift: Gift) => !initialGifts.some((seed) => seed.id === gift.id))]);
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
    notify(gift.name + " добавлен в твой профиль без улучшений");
  };

  const nav = [
    { id: "market", label: "Маркетплейс", icon: Compass },
    { id: "shop", label: "Магазин", icon: Gem },
    { id: "history", label: "История", icon: ArrowDownUp },
    { id: "profile", label: "Профиль", icon: UserRound },
  ];

  return (
    <div className={`app-shell ${tab === "market" ? "market-active" : ""}`}>
      <main className="main-area">
        <header className="topbar">
          <nav className="top-nav" aria-label="Основная навигация">
            {nav.map(({ id, label, icon: Icon }) => (
              <button key={id} className={`top-nav-link ${tab === id ? "active" : ""}`} onClick={() => setTab(id)}>
                <Icon size={18} strokeWidth={1.9} /><span>{id === "market" ? "Маркет" : label}</span>
              </button>
            ))}
          </nav>
          <div className="top-actions">
            <button className="balance-pill" onClick={() => setTab("profile")}><span className="ton-symbol">◆</span><span><small>БАЛАНС</small><b>{money(balance)} TON</b></span></button>
          </div>
        </header>

        <div className="content-wrap">
          {tab === "market" && <>
            <section className="market-section" id="market-list">
              <div className="section-heading"><div><div className="section-kicker">DISCOVER</div><h2>Маркетплейс <span className="count-badge">{gifts.length.toString().padStart(2, "0")}</span></h2><p>Подобрали интересные лоты для твоего следующего трейда.</p></div><button className="view-all" onClick={() => { setCategory("Все"); setQuery(""); }}>Сбросить фильтры <ArrowRight size={15} /></button></div>
              <div className="market-toolbar">
                <div className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти подарок или коллекцию..." /><kbd>⌘ K</kbd></div>
                <div className="sort-box"><ArrowDownUp size={15} /><select value={sort} onChange={(event) => setSort(event.target.value)}><option>Сначала популярные</option><option>Сначала дешевле</option><option>Сначала дороже</option></select><ChevronDown size={14} /></div>
              </div>
              <div className="category-row">{["Все", "Популярное", "Новинки", "Редкие"].map((item) => <button key={item} className={category === item ? "category active" : "category"} onClick={() => setCategory(item)}>{item}{item === "Все" && <span>{gifts.length.toString().padStart(2, "0")}</span>}</button>)}<button className="filter-button" onClick={() => setSort(sort === "Сначала дешевле" ? "Сначала дороже" : "Сначала дешевле")}><ListFilter size={15} /> Фильтр</button></div>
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
                <div className="shop-art"><GiftThumbnail gift={gift} baseOnly /><small>БАЗОВЫЙ</small></div>
                <div className="shop-card-info">
                  <div><h3>{gift.name}</h3><span>{gift.collection}</span></div>
                  <div className="shop-price">◆ {money(gift.price)} <small>TON</small></div>
                  <button className="buy-button" onClick={() => buyBaseGift(gift)}>Купить <ArrowRight size={14} /></button>
                </div>
              </article>)}
            </div>
          </section>}

          {tab === "history" && <section className="page-section"><div className="section-kicker">ACTIVITY</div><h1 className="page-title">История <span>трейдов</span></h1><p className="page-subtitle">Все твои покупки и продажи в одном месте.</p><div className="history-summary"><div><small>ВСЕГО СДЕЛОК</small><b>{trades.length}</b></div><div><small>ПОКУПКИ</small><b>{trades.filter((trade) => trade.type === "Покупка").length}</b></div><div><small>ПРОДАЖИ</small><b>{trades.filter((trade) => trade.type === "Продажа").length}</b></div></div><div className="panel"><div className="panel-heading"><h2>Последние операции</h2><span className="panel-count">{trades.length} операций</span></div>{trades.map((trade) => <div className="trade-row" key={trade.id}><div className="trade-emoji">{trade.emoji}</div><div className="trade-name"><b>{trade.title}</b><span>{trade.date}</span></div><span className={trade.type === "Покупка" ? "trade-type buy" : "trade-type sell"}>{trade.type}</span><b className={trade.type === "Покупка" ? "trade-amount down" : "trade-amount up"}>{trade.type === "Покупка" ? "−" : "+"}{money(trade.price)} TON</b></div>)}</div></section>}

          {tab === "settings" && <section className="page-section"><div className="section-kicker">PREFERENCES</div><h1 className="page-title">Твои <span>настройки</span></h1><p className="page-subtitle">Настрой платформу под свой стиль торговли.</p><div className="panel settings-panel"><div className="panel-heading"><h2>Интерфейс</h2><span className="settings-symbol"><Settings2 size={17} /></span></div><div className="setting-row"><div><b>Компактный режим</b><span>Больше лотов на одном экране</span></div><button className={compact ? "toggle on" : "toggle"} onClick={() => setCompact(!compact)}><i /></button></div><div className="setting-row"><div><b>Push-уведомления</b><span>Новости рынка и изменения цен</span></div><button className={notifications ? "toggle on" : "toggle"} onClick={() => setNotifications(!notifications)}><i /></button></div><div className="setting-row"><div><b>Валюта отображения</b><span>Основная валюта баланса и лотов</span></div><span className="setting-value">TON <ChevronDown size={14} /></span></div></div><div className="panel security-panel"><div className="security-icon"><ShieldCheck size={21} /></div><div><b>Твои активы под контролем</b><span>Это демонстрационный режим. Реальные кошельки пока не подключены.</span></div></div></section>}

          {tab === "profile" && <section className="page-section"><div className="section-kicker">YOUR ACCOUNT</div><h1 className="page-title">Мой <span>профиль</span></h1><p className="page-subtitle">Твой личный торговый кабинет.</p><div className="profile-card"><div className="profile-avatar">V</div><div className="profile-details"><h2>vovum</h2><span>@vovumvovumov · На платформе с 2026</span><div className="pro-label"><Sparkles size={12} /> PRO RESELLER</div></div><button className="outline-button" onClick={() => notify("Редактирование профиля скоро появится")}>Изменить профиль</button></div><div className="profile-stats"><div className="profile-stat"><small>БАЛАНС</small><b>{money(balance)} <i>TON</i></b></div><div className="profile-stat"><small>МОИ ПОКУПКИ</small><b>{trades.filter((trade) => trade.type === "Покупка").length}</b></div><div className="profile-stat"><small>ИЗБРАННОЕ</small><b>{favorites.length}</b></div></div><div className="profile-collection"><div className="panel-heading"><h2>Мои подарки</h2><span className="panel-count">{gifts.filter((gift) => gift.owned).length} подарков</span></div>{gifts.filter((gift) => gift.owned).length === 0 ? <div className="inventory-empty"><div>🎁</div><b>Пока здесь пусто</b><span>Купленные подарки будут появляться здесь, как в Telegram.</span><button className="primary-button" onClick={() => setTab("shop")}>Открыть магазин <ArrowRight size={15} /></button></div> : <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "12px" }}>{gifts.filter((gift) => gift.owned).map((gift) => <button key={gift.id} onClick={() => setSelected(gift)} style={{ minWidth: 0, padding: "8px", border: "1px solid #e8eaf0", borderRadius: "14px", background: "#fff", color: "inherit", textAlign: "left", cursor: "pointer" }}><div className={`gift-visual ${gift.tone}`} style={{ aspectRatio: "1 / 1", borderRadius: "10px", overflow: "hidden", position: "relative" }}><GiftThumbnail gift={gift} /></div><b style={{ display: "block", marginTop: "8px", fontSize: "12px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{gift.name}</b><span style={{ display: "block", marginTop: "3px", fontSize: "11px", opacity: .65 }}>{money(gift.price)} TON</span></button>)}</div>}</div></section>}
        </div>
        </main>

      {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><div className="modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)}><X size={18} /></button><div className={`modal-art ${selected.tone}`}><GiftArtwork gift={selected} large /></div><div className="modal-kicker">TELEGRAM GIFT · {selected.rarity.toUpperCase()}</div><h2>{selected.name}</h2><p>Коллекционный подарок от сообщества Telegram.</p><div className="modal-price"><span>Цена лота</span><b>◆ {money(selected.price)} TON</b></div><div className="modal-price muted"><span>Цена пола</span><b>{money(selected.floor)} TON</b></div><button className="primary-button modal-buy" onClick={() => selected.owned ? setShowSell(true) : buyGift(selected)}>{selected.owned ? "Продать подарок" : "Подтвердить покупку"} <ArrowRight size={16} /></button><div className="modal-note"><ShieldCheck size={14} /> Безопасная демо-сделка · реальные TON не списываются</div></div></div>}

      {showSell && selected && <div className="modal-backdrop" onClick={() => setShowSell(false)}><div className="modal sell-modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setShowSell(false)}><X size={18} /></button><div className="modal-kicker">CREATE LISTING</div><h2>Продать {selected.name}</h2><p>Укажи цену, по которой хочешь выставить подарок.</p><label className="price-input-label">ЦЕНА В TON</label><div className="price-input"><span>◆</span><input value={sellPrice} onChange={(event) => setSellPrice(event.target.value)} inputMode="decimal" /><small>TON</small></div><button className="primary-button modal-buy" onClick={sellGift}>Выставить лот <ArrowRight size={16} /></button><div className="modal-note"><Check size={14} /> Демо-режим: продажа будет отражена в истории</div></div></div>}

      {toast && <div className="toast"><span><Check size={15} /></span>{toast}</div>}
    </div>
  );
}

export default App;