import { useEffect, useMemo, useReducer, useState } from "react";
import {
  Apple,
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  Delete,
  Gift,
  Leaf,
  Mail,
  MessageSquare,
  Minus,
  Nfc,
  Plus,
  Printer,
  QrCode,
  ScanBarcode,
  ShoppingBag,
  ShoppingBasket,
  type LucideIcon,
} from "lucide-react";
import {
  BAGS,
  GIFT_THRESHOLD,
  LOYALTY,
  NEXT_TIER,
  PRODUCTS,
  SAMPLES,
  byId,
  rub,
  type BagId,
  type Product,
} from "./data";
import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";
import { cn } from "@/lib/utils";
import { ProductArt, preloadProductImages, productImg } from "./ProductArt";

type Step = "welcome" | "scan" | "loyalty" | "bag" | "pay" | "done";
type State = {
  step: Step;
  cart: Record<string, number>;
  order: string[];
  loyalty: boolean;
  usePoints: boolean;
  bag: BagId;
  sample: string | null;
  lastScanned: string | null;
};
type Action =
  | { t: "go"; step: Step }
  | { t: "add"; id: string }
  | { t: "qty"; id: string; d: number }
  | { t: "loyalty"; on: boolean }
  | { t: "points"; on: boolean }
  | { t: "bag"; bag: BagId }
  | { t: "sample"; id: string }
  | { t: "reset" };

const init: State = {
  step: "welcome",
  cart: {},
  order: [],
  loyalty: false,
  usePoints: false,
  bag: "none",
  sample: null,
  lastScanned: null,
};

function reducer(s: State, a: Action): State {
  switch (a.t) {
    case "go":
      return { ...s, step: a.step };
    case "add":
      return {
        ...s,
        cart: { ...s.cart, [a.id]: (s.cart[a.id] ?? 0) + 1 },
        order: [a.id, ...s.order.filter((id) => id !== a.id)],
        lastScanned: a.id,
      };
    case "qty": {
      const n = (s.cart[a.id] ?? 0) + a.d;
      const cart = { ...s.cart };
      let order = s.order;
      if (n <= 0) {
        delete cart[a.id];
        order = s.order.filter((id) => id !== a.id);
      } else {
        cart[a.id] = n;
      }
      return {
        ...s,
        cart,
        order,
        lastScanned: n <= 0 && s.lastScanned === a.id ? null : s.lastScanned,
      };
    }
    case "loyalty":
      return { ...s, loyalty: a.on };
    case "points":
      return { ...s, usePoints: a.on };
    case "bag":
      return { ...s, bag: a.bag };
    case "sample":
      return { ...s, sample: a.id };
    case "reset":
      return init;
  }
}

const STEPS: { id: Step; label: string }[] = [
  { id: "scan", label: "Товары" },
  { id: "loyalty", label: "Карта" },
  { id: "bag", label: "Пакет" },
  { id: "pay", label: "Оплата" },
];

const H1 = "text-[2rem] font-semibold leading-[1.08] tracking-[-0.03em]";
const META = "text-[11px] font-medium tracking-[0.06em] text-muted-foreground";
const BTN = {
  dark: "bg-on-surface text-surface disabled:bg-on-surface/8 disabled:text-on-surface/35",
  lime: "bg-primary text-primary-foreground disabled:bg-on-surface/8 disabled:text-on-surface/35",
  outline: "border border-border bg-surface disabled:opacity-50",
  outlineDark:
    "border border-surface/25 bg-transparent text-surface active:bg-surface/10 disabled:opacity-50",
};
const BAG_ICON: Record<BagId, LucideIcon> = {
  none: Leaf,
  paper: ShoppingBag,
  shopper: ShoppingBasket,
};
const SEND: [string, LucideIcon][] = [
  ["Печать", Printer],
  ["На e‑mail", Mail],
  ["В SMS", MessageSquare],
];
// Brand colors for the animated background: black with lime #DCFF00 (220, 255, 0) glows.
const GRADIENT = {
  gradientBackgroundStart: "rgb(0, 0, 0)",
  gradientBackgroundEnd: "rgb(22, 26, 0)",
  firstColor: "220, 255, 0",
  secondColor: "220, 255, 0",
  thirdColor: "220, 255, 0",
  fourthColor: "220, 255, 0",
  fifthColor: "220, 255, 0",
  pointerColor: "220, 255, 0",
};

export function Kiosk() {
  const [s, dispatch] = useReducer(reducer, init);
  useEffect(() => {
    preloadProductImages();
  }, []);
  const lines = useMemo(
    () =>
      s.order.flatMap((id) => {
        const q = s.cart[id] ?? 0;
        const p = byId(id);
        return p && q > 0 ? [{ p, q }] : [];
      }),
    [s.cart, s.order],
  );
  const goods = lines.reduce((a, l) => a + l.p.price * l.q, 0);
  const loyaltyDiscount = s.loyalty ? Math.round(goods * 0.05) : 0;
  const bagPrice = BAGS.find((b) => b.id === s.bag)?.price ?? 0;
  const pointsUsed =
    s.loyalty && s.usePoints
      ? Math.min(LOYALTY.points, Math.floor((goods - loyaltyDiscount) * 0.3))
      : 0;
  const total = goods - loyaltyDiscount - pointsUsed + bagPrice;
  const count = lines.reduce((a, l) => a + l.q, 0);
  const totals = { goods, loyaltyDiscount, bagPrice, pointsUsed, total, count };

  return (
    <div className="relative flex h-dvh w-full items-center justify-center overflow-hidden bg-surface sm:bg-on-surface sm:p-4">
      <BackgroundGradientAnimation
        {...GRADIENT}
        interactive={false}
        containerClassName="pointer-events-none absolute inset-0 hidden h-full w-full sm:block"
      />
      <div className="relative z-10 flex h-full w-full flex-col bg-surface sm:h-[min(860px,calc(100dvh-2rem))] sm:max-w-[440px] sm:rounded-[2rem] sm:border sm:border-white/80 sm:bg-[#f1f1ee] sm:p-3.5 sm:shadow-[0_30px_90px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.25)]">
        <div className="mb-2 hidden shrink-0 items-center justify-between px-2 select-none sm:flex">
          <div className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-black/25" />
            <span className="text-[9px] font-semibold tracking-[0.14em] text-black/45 lowercase">
              ксо · 07
            </span>
          </div>
          <div className="h-1.5 w-14 rounded-full bg-on-surface p-[1px]">
            <div className="h-full w-full rounded-full bg-primary shadow-[0_0_10px_rgba(220,255,0,0.85)]" />
          </div>
          <div className="w-10" aria-hidden="true" />
        </div>

        <div className="@container relative flex min-h-0 flex-1 flex-col overflow-hidden bg-surface pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-on-surface lowercase sm:rounded-xl sm:pt-0 sm:pb-0 sm:shadow-sm sm:ring-1 sm:ring-black/15">
          <Header step={s.step} onHome={() => dispatch({ t: "reset" })} />
          <div key={s.step} className="relative z-10 flex min-h-0 flex-1 flex-col animate-rise">
            {s.step === "welcome" && (
              <Welcome onStart={() => dispatch({ t: "go", step: "scan" })} />
            )}
            {s.step === "scan" && <Scan s={s} lines={lines} totals={totals} dispatch={dispatch} />}
            {s.step === "loyalty" && <Loyalty s={s} totals={totals} dispatch={dispatch} />}
            {s.step === "bag" && <Bag s={s} totals={totals} dispatch={dispatch} />}
            {s.step === "pay" && (
              <Pay
                totals={totals}
                onPaid={() => dispatch({ t: "go", step: "done" })}
                onBack={() => dispatch({ t: "go", step: "bag" })}
              />
            )}
            {s.step === "done" && (
              <Done s={s} lines={lines} totals={totals} onReset={() => dispatch({ t: "reset" })} />
            )}
          </div>
        </div>

        <KioskDeck step={s.step} />
      </div>
    </div>
  );
}

function KioskDeck({ step }: { step: Step }) {
  const scanActive = step === "scan" || step === "loyalty";
  const payActive = step === "pay";
  const doneActive = step === "done";
  return (
    <div className="mt-2.5 hidden shrink-0 grid-cols-3 gap-2 select-none sm:grid" aria-hidden="true">
      <div className="flex flex-col items-center justify-between rounded-xl border border-black/10 bg-[#e5e5e0] px-2 py-2">
        <div className="flex h-2.5 w-full max-w-[4.5rem] items-center justify-center rounded-full bg-on-surface px-1.5">
          <div
            className={cn(
              "h-0.5 w-full rounded-full transition-all",
              scanActive
                ? "bg-primary shadow-[0_0_8px_rgba(220,255,0,0.9)]"
                : "bg-primary/45",
            )}
          />
        </div>
        <span className="mt-1.5 text-[9px] font-semibold tracking-[0.1em] text-black/50 lowercase">
          сканер
        </span>
      </div>
      <div className="flex flex-col items-center justify-between rounded-xl border border-black/10 bg-[#e5e5e0] px-2 py-2">
        <div className="flex items-center gap-1.5">
          <Nfc
            className={cn(
              "size-3.5 transition-colors",
              payActive ? "text-on-surface" : "text-black/45",
            )}
          />
          <span
            className={cn(
              "h-1.5 w-7 rounded-full transition-colors",
              payActive ? "bg-primary ring-1 ring-on-surface/30" : "bg-black/20",
            )}
          />
        </div>
        <span className="mt-1 text-[9px] font-semibold tracking-[0.1em] text-black/50 lowercase">
          терминал
        </span>
      </div>
      <div className="relative flex flex-col items-center justify-between rounded-xl border border-black/10 bg-[#e5e5e0] px-2 py-2">
        <div className="relative flex h-2.5 w-full max-w-[4.5rem] items-center justify-center">
          <div className="h-1 w-full rounded-full bg-on-surface" />
          {doneActive && (
            <div className="absolute top-1 h-3.5 w-8 rounded-b-sm border border-black/15 bg-white shadow-xs" />
          )}
        </div>
        <span className="mt-1.5 text-[9px] font-semibold tracking-[0.1em] text-black/50 lowercase">
          чек
        </span>
      </div>
    </div>
  );
}

type Totals = {
  goods: number;
  loyaltyDiscount: number;
  bagPrice: number;
  pointsUsed: number;
  total: number;
  count: number;
};
type Line = { p: Product; q: number };
type ScreenProps = { s: State; totals: Totals; dispatch: React.Dispatch<Action> };

function Mark({ children }: { children: React.ReactNode }) {
  return <span className="rounded-sm bg-primary px-1.5 text-primary-foreground">{children}</span>;
}

function Btn({
  variant = "dark",
  className = "",
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BTN }) {
  return (
    <button
      type={type}
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg px-6 py-4 text-[15px] font-semibold tracking-tight transition active:scale-[.98] disabled:active:scale-100",
        BTN[variant],
        className,
      )}
    />
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span>{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  );
}

function Header({ step, onHome }: { step: Step; onHome: () => void }) {
  const idx = STEPS.findIndex((x) => x.id === step);
  const showHelp = step !== "done";
  const [showTip, setShowTip] = useState(true);
  useEffect(() => {
    if (step !== "welcome") {
      setShowTip(false);
      return;
    }
    const t = setTimeout(() => setShowTip(false), 4500);
    return () => clearTimeout(t);
  }, [step]);

  return (
    <div className="relative z-20 px-4 pt-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
        <button
          type="button"
          onClick={onHome}
          aria-label="В начало"
          className="grid size-9 shrink-0 justify-self-start place-items-center rounded-lg bg-on-surface transition active:opacity-60"
        >
          <Apple className="size-5 text-primary" fill="currentColor" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={onHome}
          className="min-w-0 justify-self-center text-center leading-none transition active:opacity-60"
        >
          <div className="truncate text-[13px] font-bold tracking-[-0.01em]">Золотое Яблоко</div>
          <div className="mt-1 truncate text-[10px] font-medium tracking-[0.06em] text-muted-foreground">
            Касса самообслуживания
          </div>
        </button>
        {showHelp ? (
          <div className="group relative justify-self-end">
            <button
              type="button"
              onClick={() => {
                setShowTip(false);
                alert("консультант уже идёт к вам ✨");
              }}
              aria-label="Позвать консультанта"
              aria-describedby="consultant-tip"
              className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-surface transition hover:bg-secondary active:bg-secondary"
            >
              <Bell className="size-4" />
            </button>
            <div
              id="consultant-tip"
              role="tooltip"
              className={cn(
                "pointer-events-none absolute right-0 top-full z-30 mt-2 w-48 rounded-lg bg-on-surface px-3 py-2 text-[11px] font-medium leading-snug text-surface shadow-lg transition duration-200",
                showTip
                  ? "translate-y-0 opacity-100"
                  : "-translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100",
              )}
            >
              <span
                aria-hidden="true"
                className="absolute -top-1 right-3.5 size-2 rotate-45 bg-on-surface"
              />
              Если нужна помощь консультанта — жмите сюда
            </div>
          </div>
        ) : (
          <div />
        )}
      </div>
      {idx >= 0 && (
        <div className="mt-4 flex gap-1.5">
          {STEPS.map((x, i) => (
            <div key={x.id} className="flex-1">
              <div
                className={`h-1 transition-all duration-500 ${
                  i < idx ? "bg-on-surface" : i === idx ? "bg-primary" : "bg-secondary"
                }`}
              />
              <div
                className={`mt-1.5 text-[11px] font-medium tracking-[0.06em] ${
                  i === idx ? "text-on-surface" : "text-muted-foreground"
                }`}
              >
                {x.label}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Footer({
  totals,
  children,
  onBack,
}: {
  totals: Totals;
  children: React.ReactNode;
  onBack?: () => void;
}) {
  return (
    <div className="mx-4 mb-4 mt-2 rounded-xl bg-secondary p-3">
      <div className="flex items-end justify-between px-3 pt-2">
        <div className={META}>Итого · {totals.count} шт.</div>
        <div className="text-[1.75rem] font-semibold leading-none tracking-[-0.03em] tabular-nums">
          {rub(totals.total)}
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        {onBack && (
          <Btn variant="outline" onClick={onBack} aria-label="Назад" className="w-14 shrink-0 px-0">
            <ArrowLeft className="size-5" />
          </Btn>
        )}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <div onClick={onStart} className="flex min-h-0 flex-1 cursor-pointer flex-col px-4 pb-6 pt-4">
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-secondary">
        <img
          src={productImg("hero")}
          alt="Парфюмерия"
          className="absolute inset-0 size-full object-cover object-[50%_35%]"
        />
        <div className="absolute left-4 top-4 rounded-lg bg-surface px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.08em]">
          Добро пожаловать
        </div>
      </div>
      <div className="mt-6 px-1">
        <h1 className={H1}>
          Ваш ритуал <Mark>красоты</Mark> —
          <br />
          без очереди
        </h1>
        <p className="mt-3 max-w-sm text-[15px] leading-snug text-muted-foreground">
          Отсканируйте товары, приложите карту и оплатите за минуту
        </p>
      </div>
      <div className="mt-6">
        <Btn
          onClick={(e) => {
            e.stopPropagation();
            onStart();
          }}
          className="w-full py-5 text-base"
        >
          Коснитесь, чтобы начать
          <ArrowRight className="size-5" />
        </Btn>
      </div>
    </div>
  );
}

function Scan({ s, lines, totals, dispatch }: ScreenProps & { lines: Line[] }) {
  const [manual, setManual] = useState(false);
  const [code, setCode] = useState("");
  const [flash, setFlash] = useState(0);
  const scan = () => {
    const pool = PRODUCTS.filter((p) => !s.cart[p.id]);
    const p = (pool.length ? pool : PRODUCTS)[
      Math.floor(Math.random() * (pool.length || PRODUCTS.length))
    ];
    if (p) {
      dispatch({ t: "add", id: p.id });
      setFlash((f) => f + 1);
    }
  };
  const toGift = GIFT_THRESHOLD - totals.goods;
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-5">
        <div className="relative overflow-hidden rounded-xl bg-on-surface p-5 text-surface">
          {flash > 0 && (
            <div
              key={flash}
              className="pointer-events-none absolute inset-0 bg-primary/40 animate-out fade-out duration-700 fill-mode-forwards"
            />
          )}
          <div className="flex items-center gap-4">
            <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-surface/10">
              <ScanBarcode className="size-9 text-surface" strokeWidth={1.5} />
              <div className="absolute inset-x-2 h-0.5 bg-primary animate-scanline" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-lg font-semibold leading-tight tracking-tight">
                Поднесите штрихкод
              </div>
              <div className="mt-1 text-xs text-surface/60">к сканеру под экраном</div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Btn variant="lime" onClick={scan} className="px-3 py-3.5 text-sm">
              Имитировать скан
            </Btn>
            <Btn
              variant="outlineDark"
              onClick={() => setManual((m) => !m)}
              className="px-3 py-3.5 text-sm"
            >
              Ввести код
            </Btn>
          </div>
          {manual && (
            <div className="mt-3 flex gap-2">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="4600000000000"
                inputMode="numeric"
                className="h-12 min-w-0 flex-1 rounded-lg border border-surface/25 bg-surface/10 px-4 text-sm font-medium tracking-[0.2em] outline-hidden placeholder:text-surface/40 focus:border-primary"
              />
              <Btn
                variant="lime"
                disabled={code.length < 4}
                onClick={() => {
                  scan();
                  setCode("");
                  setManual(false);
                }}
                className="px-6 text-sm"
              >
                OK
              </Btn>
            </div>
          )}
        </div>

        <div className="mt-4 space-y-2 pb-4">
          {lines.length === 0 && (
            <div className="rounded-xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
              Корзина пока пуста
            </div>
          )}
          {lines.map(({ p, q }) => (
            <div
              key={p.id}
              className="flex items-center gap-3 rounded-xl border border-border p-3 animate-rise"
            >
              <ProductArt id={p.id} size={64} />
              <div className="min-w-0 flex-1">
                <div className={`${META} truncate`}>{p.brand}</div>
                <div className="mt-0.5 truncate text-sm font-medium leading-tight">{p.name}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{p.volume}</div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <div className="text-sm font-semibold tabular-nums">{rub(p.price * q)}</div>
                <div className="flex items-center overflow-hidden rounded-lg border border-border">
                  <button
                    aria-label="Убавить"
                    onClick={() => dispatch({ t: "qty", id: p.id, d: -1 })}
                    className="grid size-8 place-items-center transition active:bg-primary"
                  >
                    <Minus className="size-3.5" strokeWidth={2} />
                  </button>
                  <span className="w-5 text-center text-sm font-medium tabular-nums">{q}</span>
                  <button
                    aria-label="Прибавить"
                    onClick={() => dispatch({ t: "qty", id: p.id, d: 1 })}
                    className="grid size-8 place-items-center transition active:bg-primary"
                  >
                    <Plus className="size-3.5" strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {totals.goods > 0 && (
        <div className="mx-4 mt-2 rounded-lg bg-secondary px-4 py-3">
          <div className="flex items-center gap-3 text-xs">
            <Gift className="size-4 shrink-0" />
            <span className="flex-1">
              {toGift > 0 ? (
                <>
                  Добавьте ещё на <span className="font-semibold">{rub(toGift)}</span> — и выберите
                  пробник в подарок
                </>
              ) : (
                <span className="font-semibold">Вам доступен пробник в подарок</span>
              )}
            </span>
          </div>
          <div className="mt-2.5 h-1 overflow-hidden bg-on-surface/10">
            <div
              className="h-full bg-on-surface transition-all duration-500"
              style={{ width: `${Math.min(100, (totals.goods / GIFT_THRESHOLD) * 100)}%` }}
            />
          </div>
        </div>
      )}
      <Footer totals={totals}>
        <Btn
          disabled={!lines.length}
          onClick={() => dispatch({ t: "go", step: "loyalty" })}
          className="w-full"
        >
          Перейти к оплате
        </Btn>
      </Footer>
    </>
  );
}

function Loyalty({ s, totals, dispatch }: ScreenProps) {
  const [mode, setMode] = useState<"qr" | "phone">("qr");
  const [phone, setPhone] = useState("");
  const [reading, setReading] = useState(false);
  const read = () => {
    setReading(true);
    setTimeout(() => {
      setReading(false);
      dispatch({ t: "loyalty", on: true });
    }, 1400);
  };
  const left = NEXT_TIER.spend - NEXT_TIER.current - totals.goods;
  const pct = Math.min(100, ((NEXT_TIER.current + totals.goods) / NEXT_TIER.spend) * 100);
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pt-4">
        <h2 className={`shrink-0 ${H1}`}>
          Карта <Mark>лояльности</Mark>
        </h2>
        <p className="mt-1.5 shrink-0 text-sm text-muted-foreground">
          Скидка 5% и баллы за каждую покупку
        </p>
        {!s.loyalty ? (
          <>
            <div className="mt-4 flex shrink-0 rounded-lg bg-secondary p-1">
              {(["qr", "phone"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
                    mode === m ? "bg-on-surface text-surface" : "text-muted-foreground"
                  }`}
                >
                  {m === "qr" ? "QR из приложения" : "По номеру телефона"}
                </button>
              ))}
            </div>
            {mode === "qr" ? (
              <div className="flex min-h-0 flex-1 items-center justify-center py-3">
                <button
                  type="button"
                  onClick={read}
                  className="relative grid aspect-square w-[clamp(10.5rem,27dvh,15rem)] place-items-center overflow-hidden rounded-2xl bg-on-surface text-surface"
                >
                  {[
                    ["top-3 left-3", "border-l-2 border-t-2"],
                    ["top-3 right-3", "border-r-2 border-t-2"],
                    ["bottom-3 left-3", "border-b-2 border-l-2"],
                    ["bottom-3 right-3", "border-b-2 border-r-2"],
                  ].map(([pos, b]) => (
                    <span
                      key={pos}
                      className={`absolute size-7 rounded-md border-primary ${pos} ${b}`}
                    />
                  ))}
                  <div className="absolute inset-x-5 h-0.5 bg-primary animate-scanline" />
                  <div className="px-3 text-center text-xs leading-relaxed sm:text-sm">
                    {reading ? (
                      <span className="font-medium text-primary">Считываем…</span>
                    ) : (
                      <>
                        Поднесите QR‑код
                        <br />
                        к камере
                        <br />
                        <span className="mt-2 inline-block text-[11px] text-primary sm:text-xs">
                          (нажмите для демо)
                        </span>
                      </>
                    )}
                  </div>
                </button>
              </div>
            ) : (
              <div className="mt-3 flex min-h-0 flex-1 flex-col gap-2 pb-2">
                <div className="flex shrink-0 items-stretch gap-2">
                  <div className="flex min-w-0 flex-1 items-center rounded-lg bg-secondary px-3.5 py-2.5 text-[15px] font-semibold tracking-wide tabular-nums sm:text-base">
                    <span className="truncate">
                      +7 {phone.padEnd(10, "·").replace(/(.{3})(.{3})(.{2})(.{2})/, "$1 $2‑$3‑$4")}
                    </span>
                  </div>
                  <Btn
                    disabled={phone.length < 10}
                    onClick={read}
                    className="shrink-0 px-4 py-2.5 text-xs sm:text-sm"
                  >
                    {reading ? "Ищем…" : "Найти карту"}
                  </Btn>
                </div>
                <div className="grid min-h-0 flex-1 max-h-[16rem] grid-cols-3 grid-rows-4 gap-1.5">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((k) =>
                    k === "" ? (
                      <span key="empty" />
                    ) : (
                      <button
                        key={k}
                        type="button"
                        aria-label={k === "⌫" ? "Стереть" : k}
                        onClick={() =>
                          setPhone((p) => (k === "⌫" ? p.slice(0, -1) : p.length < 10 ? p + k : p))
                        }
                        className="grid h-full min-h-8 place-items-center rounded-lg bg-secondary text-lg font-medium transition active:bg-primary sm:text-xl"
                      >
                        {k === "⌫" ? <Delete className="size-4 sm:size-5" /> : k}
                      </button>
                    ),
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="animate-rise">
            <div className="relative mt-6 overflow-hidden rounded-2xl bg-on-surface p-6 text-surface">
              <Apple
                className="absolute -bottom-10 -right-8 size-48 text-primary/15"
                fill="currentColor"
                strokeWidth={1}
              />
              <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.1em] text-primary">
                <span>Золотое Яблоко</span>
                <span>{LOYALTY.tier}</span>
              </div>
              <div className="mt-8 text-2xl font-semibold leading-tight tracking-tight">
                Здравствуйте, {LOYALTY.name}!
              </div>
              <div className="mt-1 text-sm text-surface/60">Баланс: {LOYALTY.points} баллов</div>
              <div className="mt-5 h-1.5 overflow-hidden bg-surface/15">
                <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
              </div>
              <div className="mt-2 text-xs text-surface/60">
                {left > 0
                  ? `До уровня ${NEXT_TIER.name} осталось ${rub(left)}`
                  : `Уровень ${NEXT_TIER.name} откроется после покупки`}
              </div>
            </div>
            <label className="mt-4 flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border p-4">
              <div>
                <div className="text-sm font-medium">Списать баллы</div>
                <div className="mt-0.5 text-xs text-muted-foreground">до 30% от суммы покупки</div>
              </div>
              <input
                type="checkbox"
                checked={s.usePoints}
                onChange={(e) => dispatch({ t: "points", on: e.target.checked })}
                className="peer sr-only"
              />
              <span className="grid size-8 shrink-0 place-items-center rounded-lg border-2 border-border bg-surface transition peer-checked:border-on-surface peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2">
                {s.usePoints && <Check className="size-5" strokeWidth={3} />}
              </span>
            </label>
            <div className="mt-4 space-y-1 text-sm">
              <Row label="Скидка по карте 5%" value={`−${rub(totals.loyaltyDiscount)}`} />
              {totals.pointsUsed > 0 && (
                <Row label="Баллами" value={`−${rub(totals.pointsUsed)}`} />
              )}
            </div>
          </div>
        )}
      </div>
      <Footer totals={totals} onBack={() => dispatch({ t: "go", step: "scan" })}>
        <Btn onClick={() => dispatch({ t: "go", step: "bag" })} className="w-full">
          {s.loyalty ? "Продолжить" : "Без карты"}
        </Btn>
      </Footer>
    </>
  );
}

function Bag({ s, totals, dispatch }: ScreenProps) {
  const gift = totals.goods >= GIFT_THRESHOLD;
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pt-3.5 pb-2">
        <h2 className={`shrink-0 ${H1}`}>
          Нужен <Mark>пакет</Mark>?
        </h2>
        <div className="mt-3 grid shrink-0 grid-cols-3 gap-2">
          {BAGS.map((b) => {
            const on = s.bag === b.id;
            const Icon = BAG_ICON[b.id];
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => dispatch({ t: "bag", bag: b.id })}
                className={`relative flex flex-col justify-between rounded-xl p-2.5 text-left transition ${
                  on ? "bg-primary text-primary-foreground" : "border border-border bg-surface"
                }`}
              >
                <div className="flex items-start justify-between gap-1">
                  <div
                    className={`grid size-9 shrink-0 place-items-center rounded-lg ${
                      on ? "bg-on-surface text-primary" : "bg-secondary"
                    }`}
                  >
                    <Icon className="size-4.5" strokeWidth={1.6} />
                  </div>
                  <div
                    className={`grid size-5 shrink-0 place-items-center rounded-md border-2 transition ${
                      on ? "border-on-surface bg-on-surface" : "border-border"
                    }`}
                  >
                    {on && <Check className="size-3 text-primary" strokeWidth={3} />}
                  </div>
                </div>
                <div className="mt-2.5">
                  <div className="text-xs font-semibold leading-tight">{b.title}</div>
                  <div
                    className={`mt-1 text-xs font-semibold tabular-nums ${
                      on ? "text-primary-foreground/80" : "text-muted-foreground"
                    }`}
                  >
                    {b.price ? rub(b.price) : "0 ₽"}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        {gift && (
          <div className="mt-4 flex min-h-0 flex-1 flex-col justify-center animate-rise">
            <div className={`${META} shrink-0`}>Подарок за покупку от {rub(GIFT_THRESHOLD)}</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {SAMPLES.map((x) => {
                const on = s.sample === x.id;
                return (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => dispatch({ t: "sample", id: x.id })}
                    className={`relative flex flex-col items-center rounded-xl p-2 text-center transition ${
                      on ? "bg-primary text-primary-foreground" : "border border-border bg-surface"
                    }`}
                  >
                    <ProductArt id={x.id} size={52} />
                    <div className="mt-1.5 text-[11px] font-medium leading-tight">{x.name}</div>
                    {on && (
                      <div className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-md bg-on-surface">
                        <Check className="size-3 text-primary" strokeWidth={3} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <Footer totals={totals} onBack={() => dispatch({ t: "go", step: "loyalty" })}>
        <Btn onClick={() => dispatch({ t: "go", step: "pay" })} className="w-full">
          К оплате
        </Btn>
      </Footer>
    </>
  );
}

const QR_N = 21;
const qrDark = (x: number, y: number) => {
  const a = x >= QR_N - 8 ? QR_N - 1 - x : x;
  const b = y >= QR_N - 8 ? QR_N - 1 - y : y;
  const finder =
    a <= 6 &&
    b <= 6 &&
    (a === 0 || a === 6 || b === 0 || b === 6 || (a >= 2 && a <= 4 && b >= 2 && b <= 4));
  const near = (x <= 7 && y <= 7) || (x >= QR_N - 8 && y <= 7) || (x <= 7 && y >= QR_N - 8);
  return near ? finder : (x * 7919 + y * 104729 + x * y * 31) % 5 > 1;
};

function Pay({
  totals,
  onPaid,
  onBack,
}: {
  totals: Totals;
  onPaid: () => void;
  onBack: () => void;
}) {
  const [method, setMethod] = useState<"card" | "sbp" | null>(null);
  useEffect(() => {
    if (!method) return;
    const t = setTimeout(onPaid, 3200);
    return () => clearTimeout(t);
  }, [method, onPaid]);
  const tile =
    "flex max-h-[13.75rem] flex-col items-center justify-center gap-5 rounded-xl border border-border transition active:bg-secondary";
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col px-4 pt-4">
        <h2 className={`shrink-0 ${H1}`}>
          Способ <Mark>оплаты</Mark>
        </h2>
        <div className="mt-3 shrink-0 space-y-1 rounded-lg bg-secondary px-4 py-3 text-sm">
          <Row label="Товары" value={rub(totals.goods)} />
          {totals.loyaltyDiscount > 0 && (
            <Row label="Скидка по карте" value={`−${rub(totals.loyaltyDiscount)}`} />
          )}
          {totals.pointsUsed > 0 && <Row label="Баллами" value={`−${rub(totals.pointsUsed)}`} />}
          {totals.bagPrice > 0 && <Row label="Пакет" value={rub(totals.bagPrice)} />}
        </div>
        {!method ? (
          <div className="mt-4 grid min-h-0 flex-1 grid-cols-2 grid-rows-[minmax(0,1fr)] gap-3 pb-2">
            <button type="button" onClick={() => setMethod("card")} className={tile}>
              <div className="relative h-14 w-[5.5rem] overflow-hidden rounded-lg bg-primary">
                <div className="absolute inset-x-0 top-3.5 h-3 bg-on-surface/15" />
                <div className="absolute left-3 top-8 size-3.5 border-2 border-on-surface/40" />
              </div>
              <div className="text-sm font-medium">Банковская карта</div>
            </button>
            <button type="button" onClick={() => setMethod("sbp")} className={tile}>
              <div className="grid size-14 place-items-center rounded-lg bg-on-surface">
                <QrCode className="size-8 text-primary" />
              </div>
              <div className="text-sm font-medium">СБП по QR</div>
            </button>
          </div>
        ) : (
          <div className="mt-2 flex min-h-0 flex-1 flex-col overflow-y-auto pb-1">
            <div className="my-auto flex flex-col items-center py-1 text-center [@media(max-height:680px)]:flex-row [@media(max-height:680px)]:justify-center [@media(max-height:680px)]:gap-4 [@media(max-height:680px)]:text-left">
              {method === "card" ? (
                <div className="relative grid size-[clamp(6.5rem,19dvh,11rem)] shrink-0 place-items-center overflow-hidden rounded-2xl bg-on-surface [@media(max-height:680px)]:size-24">
                  <div className="absolute inset-4 rounded-xl border border-primary animate-pulse-ring [@media(max-height:680px)]:inset-2.5" />
                  <div className="absolute inset-4 rounded-xl border border-primary animate-pulse-ring [animation-delay:1s] [@media(max-height:680px)]:inset-2.5" />
                  <Nfc
                    className="relative size-14 text-primary @[420px]:size-20 [@media(max-height:680px)]:size-11"
                    strokeWidth={1.2}
                  />
                </div>
              ) : (
                <div className="shrink-0 rounded-2xl border border-border bg-surface p-2.5 sm:p-3.5 [@media(max-height:680px)]:rounded-xl [@media(max-height:680px)]:p-2">
                  <div className="grid size-[clamp(6.5rem,19dvh,10.5rem)] grid-cols-21 [@media(max-height:680px)]:size-24">
                    {Array.from({ length: QR_N * QR_N }, (_, i) => (
                      <div
                        key={i}
                        className={
                          qrDark(i % QR_N, Math.floor(i / QR_N)) ? "bg-on-surface" : "bg-surface"
                        }
                      />
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-3 [@media(max-height:680px)]:mt-0">
                <div className="text-base font-semibold leading-tight tracking-tight @[420px]:text-xl [@media(max-height:680px)]:text-sm">
                  {method === "card"
                    ? "Приложите карту или телефон к терминалу"
                    : "Отсканируйте QR в приложении банка"}
                </div>
                <div className="mt-1 text-xs font-medium text-muted-foreground @[420px]:text-sm">
                  Ожидаем оплату…
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer totals={totals} onBack={method ? () => setMethod(null) : onBack}>
        <div className="py-4 text-center text-xs text-muted-foreground">
          {method ? "Демо: оплата пройдёт автоматически" : "Выберите способ оплаты"}
        </div>
      </Footer>
    </>
  );
}

function Done({
  s,
  lines,
  totals,
  onReset,
}: {
  s: State;
  lines: Line[];
  totals: Totals;
  onReset: () => void;
}) {
  const [sec, setSec] = useState(20);
  const [sent, setSent] = useState<string | null>(null);
  useEffect(() => {
    const t = setInterval(() => setSec((x) => x - 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (sec <= 0) onReset();
  }, [sec, onReset]);
  const earned = Math.round(totals.total * 0.05);
  const sample = SAMPLES.find((x) => x.id === s.sample);
  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-4">
      <div className="rounded-2xl bg-primary p-6 text-center text-primary-foreground">
        <div className="mx-auto grid size-16 place-items-center rounded-xl bg-on-surface">
          <Check className="size-8 text-primary" strokeWidth={3} />
        </div>
        <h2 className={`mt-4 ${H1}`}>Спасибо за покупку!</h2>
        {s.loyalty && <p className="mt-2 text-sm font-medium">Начислено +{earned} баллов</p>}
        {sample && (
          <p className="mt-1 text-sm text-primary-foreground/70">
            Не забудьте подарок: {sample.name.toLowerCase()}
          </p>
        )}
      </div>
      <div className="mt-4 min-h-0 flex-1 overflow-y-auto rounded-xl border border-border p-5 font-mono text-xs">
        <div className="text-center text-[11px] font-bold tracking-[0.12em]">Золотое Яблоко</div>
        <div className="mb-3 mt-1 text-center text-muted-foreground">Кассовый чек · касса №7</div>
        {lines.map(({ p, q }) => (
          <div key={p.id} className="flex justify-between gap-2 py-0.5">
            <span className="truncate">
              {p.name} ×{q}
            </span>
            <span>{rub(p.price * q)}</span>
          </div>
        ))}
        {totals.bagPrice > 0 && (
          <div className="flex justify-between py-0.5">
            <span>Пакет</span>
            <span>{rub(totals.bagPrice)}</span>
          </div>
        )}
        {totals.loyaltyDiscount > 0 && (
          <div className="flex justify-between py-0.5">
            <span>Скидка</span>
            <span>−{rub(totals.loyaltyDiscount)}</span>
          </div>
        )}
        {totals.pointsUsed > 0 && (
          <div className="flex justify-between py-0.5">
            <span>Баллы</span>
            <span>−{rub(totals.pointsUsed)}</span>
          </div>
        )}
        <div className="mt-2 flex justify-between border-t border-dashed border-border pt-2 text-sm font-semibold">
          <span>ИТОГО</span>
          <span>{rub(totals.total)}</span>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {SEND.map(([m, Icon]) => (
          <Btn
            key={m}
            variant={sent === m ? "lime" : "outline"}
            onClick={() => setSent(m)}
            className="px-2 py-3 text-[13px]"
          >
            {sent === m ? (
              <Check className="size-4" strokeWidth={2.5} />
            ) : (
              <Icon className="size-4" />
            )}
            {sent === m ? "Готово" : m}
          </Btn>
        ))}
      </div>
      <button
        onClick={onReset}
        className="mt-3 text-center text-xs font-medium text-muted-foreground"
      >
        Новая покупка · автоматически через {sec} с
      </button>
    </div>
  );
}
