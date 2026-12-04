import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Inbox,
  LayoutTemplate,
  Palette,
  Sparkles,
  Globe,
  Zap,
} from "lucide-react";
import portrait from "@/assets/developer.jpg";
import architecture from "@/assets/project-architecture.jpg";
import headphones from "@/assets/project-headphones.jpg";

const features = [
  {
    icon: LayoutTemplate,
    title: "قوالب حسب تخصصك",
    text: "قوالب عصرية تقترح عليك الأنسب لمجالك: مطور، مصمم، مصور أو مستشار.",
  },
  {
    icon: Palette,
    title: "تخصيص كامل للهوية",
    text: "اختر لون التمييز والخط وشكل الحواف، وشاهد النتيجة فوراً.",
  },
  { icon: Zap, title: "معاينة حية", text: "كل تعديل يظهر لحظياً على الحاسوب والهاتف قبل النشر." },
  {
    icon: Globe,
    title: "رابط قابل للمشاركة",
    text: "انشر صفحتك برابط خاص بك وشاركها مع العملاء وأصحاب العمل.",
  },
  {
    icon: Inbox,
    title: "صندوق رسائل العملاء",
    text: "يستقبل نموذج التواصل رسائل الزوار مباشرة في لوحتك.",
  },
  {
    icon: Sparkles,
    title: "مشاريع وخدمات وشهادات",
    text: "اعرض أعمالك وخدماتك وآراء عملائك في أقسام مرتبة.",
  },
];
const steps = ["أنشئ حسابك مجاناً", "اختر تخصصك وقالبك", "أضف مشاريعك وانشر"];
const plans = [
  { name: "Free", price: "0", items: ["بورتفوليو واحد", "القوالب الأساسية", "رابط Folio Studio"] },
  {
    name: "Pro",
    price: "—",
    items: ["كل القوالب والتخصيص", "مشاريع غير محدودة", "صندوق رسائل متقدم"],
    featured: true,
  },
  { name: "Agency", price: "—", items: ["إدارة عدة عملاء", "دعم أولوية", "ميزات الفرق"] },
];

export function Landing() {
  return (
    <div dir="rtl" className="landing min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/" className="font-display text-lg font-bold">
            Folio<span className="text-primary">.</span>Studio
          </Link>
          <nav className="hidden gap-7 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">
              المزايا
            </a>
            <a href="#how" className="hover:text-foreground">
              كيف يعمل
            </a>
            <a href="#pricing" className="hover:text-foreground">
              الخطط
            </a>
          </nav>
          <Link
            to="/studio"
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            ابدأ الآن
          </Link>
        </div>
      </header>

      <section className="landing-hero relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
              <Sparkles className="size-3.5 text-primary" /> منصة بناء البورتفوليو للمحترفين
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight md:text-6xl">
              صفحتك المهنية
              <br />
              <span className="text-primary">جاهزة في دقائق</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">
              أنشئ بورتفوليو أنيقاً يعكس تخصصك، اعرض مشاريعك، واستقبل رسائل العملاء — بدون أي سطر
              برمجي.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to="/studio"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-(--shadow-panel) hover:opacity-90"
              >
                أنشئ بورتفوليو مجاناً <ArrowLeft className="size-4" />
              </Link>
              <a
                href="#features"
                className="rounded-md border border-border px-6 py-3 font-medium hover:bg-card"
              >
                اكتشف المزايا
              </a>
            </div>
            <div className="mt-10 flex gap-8 text-sm text-muted-foreground">
              <div>
                <b className="block font-display text-2xl text-foreground">5+</b>قوالب عصرية
              </div>
              <div>
                <b className="block font-display text-2xl text-foreground">7</b>ألوان تمييز
              </div>
              <div>
                <b className="block font-display text-2xl text-foreground">0</b>برمجة مطلوبة
              </div>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="landing-mock rounded-xl border border-border bg-card p-4">
              <div className="mb-3 flex gap-1.5">
                <i className="size-2.5 rounded-full bg-destructive" />
                <i className="size-2.5 rounded-full bg-primary" />
                <i className="size-2.5 rounded-full bg-success" />
              </div>
              <img
                src={portrait}
                alt="مثال على صورة صاحب بورتفوليو"
                width={768}
                height={1024}
                className="aspect-[4/3] w-full rounded-lg object-cover object-top"
              />
              <div className="mt-3 grid grid-cols-2 gap-3">
                <img
                  src={architecture}
                  alt="مشروع معماري"
                  width={1024}
                  height={768}
                  loading="lazy"
                  className="aspect-video w-full rounded-md object-cover"
                />
                <img
                  src={headphones}
                  alt="مشروع تصميم منتج"
                  width={1024}
                  height={768}
                  loading="lazy"
                  className="aspect-video w-full rounded-md object-cover"
                />
              </div>
            </div>
            <div className="absolute -bottom-5 -right-4 rounded-lg border border-border bg-background px-4 py-3 text-sm shadow-(--shadow-panel)">
              <Inbox className="mb-1 size-4 text-primary" />
              رسالة جديدة من عميل
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-center text-3xl font-bold md:text-4xl">كل ما تحتاجه لتبرز</h2>
        <p className="mx-auto mt-4 max-w-xl text-center text-muted-foreground">
          أدوات بسيطة وقوية لبناء حضور مهني يجذب الفرص.
        </p>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-border bg-card p-6 transition-transform hover:-translate-y-1"
            >
              <f.icon className="size-9 rounded-md bg-accent p-2 text-primary" />
              <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="border-y border-border bg-card/50">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="text-center text-3xl font-bold md:text-4xl">ثلاث خطوات فقط</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s} className="text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-primary font-display text-xl font-bold text-primary">
                  {i + 1}
                </div>
                <p className="mt-4 text-lg font-medium">{s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-center text-3xl font-bold md:text-4xl">خطط تناسب الجميع</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`rounded-xl border p-7 ${p.featured ? "border-primary bg-accent" : "border-border bg-card"}`}
            >
              <h3 className="font-display text-xl font-bold">{p.name}</h3>
              <p className="mt-3 text-sm text-muted-foreground">
                {p.price === "0" ? "مجاناً للأبد" : "السعر قريباً"}
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {p.items.map((it) => (
                  <li key={it} className="flex gap-2">
                    <Check className="size-4 shrink-0 text-primary" />
                    {it}
                  </li>
                ))}
              </ul>
              <Link
                to="/studio"
                className={`mt-8 block rounded-md py-2.5 text-center text-sm font-semibold ${p.featured ? "bg-primary text-primary-foreground" : "border border-border hover:bg-background"}`}
              >
                ابدأ الآن
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="landing-cta rounded-2xl border border-border px-6 py-14 text-center">
          <h2 className="text-3xl font-bold md:text-4xl">جاهز لإطلاق صفحتك؟</h2>
          <p className="mt-4 text-muted-foreground">
            انضم إلى Folio Studio وابدأ ببناء بورتفوليو اليوم.
          </p>
          <Link
            to="/studio"
            className="mt-8 inline-flex items-center gap-2 rounded-md bg-primary px-7 py-3 font-semibold text-primary-foreground"
          >
            ابدأ مجاناً <ArrowLeft className="size-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Folio Studio
      </footer>
    </div>
  );
}
