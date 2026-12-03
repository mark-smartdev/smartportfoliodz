import { useState, useEffect, useRef, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import {
  Code2,
  LayoutDashboard,
  PanelsTopLeft,
  Palette,
  FolderKanban,
  Globe2,
  MessageSquare,
  Settings2,
  ChevronDown,
  ChevronLeft,
  ArrowUpRight,
  Upload,
  Check,
  Monitor,
  Smartphone,
  Eye,
  Plus,
  ArrowLeft,
  Save,
  Rocket,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  GripVertical,
  Trash2,
  ArrowUp,
  ArrowDown,
  LoaderCircle,
  Sparkles,
  SlidersHorizontal,
  UserRound,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { AuthDialog } from "./auth-dialog";
import { useUser } from "./user-provider";
import { PortfolioView } from "./portfolio-view";
import { ContentCollections } from "./content-collections";
import { supabase } from "@/integrations/supabase/client";
import { savePortfolio } from "@/lib/portfolio.functions";
import {
  demoContent,
  demoProjects,
  themes,
  parseContent,
  accentPresets,
  fontPresets,
  defaultStyle,
  type PortfolioContent,
  type Project,
  slugSchema,
} from "@/lib/portfolio";
import type { Tables } from "@/integrations/supabase/types";
const recommendedThemes: Record<string, string[]> = {
  developer: ["ember", "violet"],
  designer: ["violet", "sage"],
  photographer: ["mono", "sage"],
  marketing: ["violet", "light"],
  consultant: ["light", "mono"],
};

type View = "editor" | "projects" | "themes" | "domains" | "messages" | "overview" | "admin";
type Theme = "ember" | "sage" | "violet" | "mono" | "light";
const sectionNames: Record<string, string> = {
  about: "نبذة عني",
  services: "الخدمات",
  testimonials: "شهادات العملاء",
  projects: "المشاريع",
  skills: "المهارات والتقنيات",
  contact: "التواصل",
};
function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}
export function Studio() {
  const user = useUser();
  const save = useServerFn(savePortfolio);
  const [view, setView] = useState<View>("editor");
  const [tab, setTab] = useState<"content" | "design" | "settings">("content");
  const [content, setContent] = useState<PortfolioContent>(demoContent);
  const [projects, setProjects] = useState<Project[]>(demoProjects);
  const [theme, setTheme] = useState<Theme>("ember");
  const [slug, setSlug] = useState("alex-morgan");
  const [specialty, setSpecialty] = useState("developer");
  const [auth, setAuth] = useState(false);
  const [menu, setMenu] = useState(false);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [mobilePreview, setMobilePreview] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [published, setPublished] = useState(false);
  const [portfolioId, setPortfolioId] = useState<string | null>(null);
  const [avatarDisplay, setAvatarDisplay] = useState("");
  const [uploading, setUploading] = useState(false);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const loadedPortfolio = useRef<string | null>(null);
  const previousUser = useRef<string | null>(null);
  useEffect(() => {
    const id = user?.id ?? null;
    if (previousUser.current && previousUser.current !== id) {
      setContent(demoContent);
      setProjects(demoProjects);
      setPortfolioId(null);
      setPublished(false);
      setSlug("alex-morgan");
      setTheme("ember");
      setDirty(false);
      setView("editor");
      loadedPortfolio.current = null;
    }
    previousUser.current = id;
  }, [user?.id]);
  const portfolioQuery = useQuery({
    queryKey: ["own-portfolio", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("portfolios")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      const { data: rows, error: projectError } = data
        ? await supabase
            .from("portfolio_projects")
            .select("*")
            .eq("portfolio_id", data.id)
            .order("display_order")
        : { data: [], error: null };
      if (projectError) throw projectError;
      return { portfolio: data, projects: rows ?? [] };
    },
  });
  const roles = useQuery({
    queryKey: ["role", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("is_admin");
      if (error) throw error;
      return data;
    },
  });
  useEffect(() => {
    const data = portfolioQuery.data;
    if (!data?.portfolio) return;
    const p = data.portfolio;
    if (loadedPortfolio.current === p.id) return;
    loadedPortfolio.current = p.id;
    setContent(parseContent(p.content));
    setSlug(p.slug);
    setSpecialty(p.specialty);
    if (themes.some((t) => t.id === p.theme)) setTheme(p.theme as Theme);
    setPublished(p.published);
    setPortfolioId(p.id);
    setProjects(
      data.projects.map((p) => ({
        id: p.id,
        title: p.title,
        summary: p.summary,
        image_url: p.image_url ?? "",
        live_url: p.live_url ?? "",
        tags: p.tags,
      })),
    );
    setDirty(false);
  }, [portfolioQuery.data]);
  useEffect(() => {
    if (!content.avatar.startsWith("storage:")) {
      setAvatarDisplay(content.avatar);
      return;
    }
    let active = true;
    supabase.storage
      .from("portfolio-media")
      .createSignedUrl(content.avatar.slice(8), 3600)
      .then(({ data }) => {
        if (active) setAvatarDisplay(data?.signedUrl ?? "");
      });
    return () => {
      active = false;
    };
  }, [content.avatar, user]);
  useEffect(() => {
    if (!dirty) return;
    const guard = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);
  function update<K extends keyof PortfolioContent>(key: K, value: PortfolioContent[K]) {
    setContent((c) => ({ ...c, [key]: value }));
    setDirty(true);
  }
  function changeView(v: View) {
    setView(v);
    setMenu(false);
    if (v === "themes") setTab("design");
  }
  async function persist(publish = published) {
    if (!user) {
      setAuth(true);
      return;
    }
    const valid = slugSchema.safeParse(slug);
    if (!valid.success) {
      toast.error(valid.error.issues[0]?.message);
      return;
    }
    setSaving(true);
    const savedProjects = portfolioId
      ? projects
      : projects.map((p) => ({ ...p, id: crypto.randomUUID() }));
    try {
      const data = await save({
        data: { slug, theme, specialty, content, projects: savedProjects, published: publish },
      });
      setProjects(savedProjects);
      setPortfolioId(data.id);
      setPublished(data.published);
      setDirty(false);
      toast.success(publish ? "تم نشر البورتفوليو بنجاح" : "تم حفظ التغييرات");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "تعذر الحفظ");
    } finally {
      setSaving(false);
    }
  }
  async function upload(file: File | undefined) {
    if (!file) return;
    if (!user) {
      setAuth(true);
      return;
    }
    if (
      file.size > 5 * 1024 * 1024 ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    ) {
      toast.error("اختر صورة JPG أو PNG أو WebP أصغر من 5 ميجابايت");
      return;
    }
    setUploading(true);
    const extension =
      file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from("portfolio-media").upload(path, file);
    if (error) toast.error("تعذر رفع الصورة");
    else update("avatar", `storage:${path}`);
    setUploading(false);
  }
  function addProject() {
    const id = crypto.randomUUID();
    setProjects((p) => [
      ...p,
      { id, title: "مشروع جديد", summary: "", image_url: "", live_url: "", tags: [] },
    ]);
    setSelectedProject(id);
    setDirty(true);
  }
  function editProject(id: string, field: keyof Project, value: string | string[]) {
    setProjects((p) => p.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
    setDirty(true);
  }
  function moveSection(index: number, delta: number) {
    const sections = [...content.sections];
    const next = index + delta;
    if (next < 0 || next >= sections.length) return;
    const a = sections[index];
    const b = sections[next];
    if (!a || !b) return;
    sections[index] = b;
    sections[next] = a;
    update("sections", sections);
  }
  const nav = [
    { id: "overview" as const, label: "نظرة عامة", icon: LayoutDashboard },
    { id: "editor" as const, label: "محرر الموقع", icon: PanelsTopLeft },
    { id: "projects" as const, label: "المشاريع", icon: FolderKanban },
    { id: "themes" as const, label: "القوالب والتصميم", icon: Palette },
    { id: "domains" as const, label: "الدومين الخاص", icon: Globe2 },
    { id: "messages" as const, label: "الرسائل", icon: MessageSquare },
  ];
  const heading =
    view === "editor"
      ? "محرر البورتفوليو"
      : view === "projects"
        ? "مشاريعك، في أفضل صورة"
        : view === "themes"
          ? "لمستك الخاصة"
          : view === "domains"
            ? "الدومين الخاص"
            : view === "messages"
              ? "الرسائل الواردة"
              : view === "admin"
                ? "إدارة المنصة"
                : "نظرة عامة";
  return (
    <div className="studio-shell" dir="rtl">
      <aside className="studio-sidebar" data-open={menu}>
        <div className="flex justify-between items-center">
          <div className="brand" dir="ltr">
            <span className="brand-mark">
              <Code2 size={23} />
            </span>
            <span>
              folio<span className="text-primary">.</span>studio
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="min-[951px]:hidden"
            onClick={() => setMenu(false)}
            aria-label="إغلاق القائمة"
          >
            <X />
          </Button>
        </div>
        <div className="mt-8 border border-border rounded-md bg-background px-3 py-3 flex justify-between items-center">
          <div className="flex gap-2 items-center">
            <div className="size-7 rounded bg-secondary grid place-items-center font-display">
              {content.name.charAt(0)}
            </div>
            <div>
              <div className="text-[11px]">البورتفوليو الشخصي</div>
              <div className="text-[9px] text-muted-foreground mt-1">
                {published ? "منشور" : "مسودة"}
              </div>
            </div>
          </div>
          <ChevronDown size={13} />
        </div>
        <div className="sidebar-label">مساحة العمل</div>
        <nav>
          {nav.map((n) => (
            <Button
              variant="ghost"
              key={n.id}
              className="sidebar-item"
              data-active={view === n.id}
              onClick={() => changeView(n.id)}
            >
              <n.icon size={17} />
              {n.label}
              {n.id === "editor" && (
                <span className="mr-auto text-primary">
                  <ChevronLeft size={13} />
                </span>
              )}
            </Button>
          ))}
        </nav>
        {roles.data && (
          <Button
            variant="ghost"
            className="sidebar-item mt-4"
            data-active={view === "admin"}
            onClick={() => changeView("admin")}
          >
            <ShieldCheck />
            إدارة المنصة
          </Button>
        )}
        <div className="sidebar-bottom">
          <Button
            variant="ghost"
            className="sidebar-item"
            onClick={() => {
              changeView("editor");
              setTab("settings");
            }}
          >
            <Settings2 />
            الإعدادات
          </Button>
          <div className="flex items-center justify-between gap-2 mt-3 px-2">
            <div className="flex gap-2 items-center">
              <div className="size-8 rounded-full bg-secondary grid place-items-center">
                <UserRound size={15} />
              </div>
              <div>
                <div className="text-[10px]">{user ? content.name : "حسابك الشخصي"}</div>
                <div className="text-[9px] text-muted-foreground mt-1">
                  {user ? "مساحة عمل شخصية" : "وضع التجربة"}
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              title={user ? "تسجيل الخروج" : "تسجيل الدخول"}
              aria-label={user ? "تسجيل الخروج" : "تسجيل الدخول"}
              onClick={() => (user ? supabase.auth.signOut() : setAuth(true))}
            >
              {user ? <LogOut /> : <ArrowLeft />}
            </Button>
          </div>
        </div>
      </aside>
      <main className="studio-main">
        <header className="studio-header">
          <div className="flex gap-3 items-center">
            <Button
              variant="ghost"
              size="icon"
              className="min-[951px]:hidden"
              aria-label="فتح القائمة"
              onClick={() => setMenu(true)}
            >
              <Menu />
            </Button>
            <span className="studio-header-label text-muted-foreground text-xs">مساحة العمل</span>
            <ChevronLeft size={13} className="studio-header-label text-muted-foreground" />
            <span className="text-xs">البورتفوليو الشخصي</span>
            <span className="rounded border border-border px-2 py-1 text-[9px] text-muted-foreground">
              {published ? "منشور" : "مسودة"}
            </span>
          </div>
          <div className="flex gap-2 items-center">
            <span className="hidden xl:flex items-center gap-1 text-[10px] text-muted-foreground ml-3">
              {dirty ? <span className="size-1.5 rounded-full bg-primary" /> : <Check size={12} />}{" "}
              {dirty ? "تغييرات غير محفوظة" : user ? "كل شيء جاهز" : "وضع التجربة"}
            </span>
            <Button variant="outline" size="sm" onClick={() => persist()} disabled={saving}>
              <Save />
              <span className="hidden sm:inline">حفظ</span>
            </Button>
            <Button size="sm" onClick={() => persist(true)} disabled={saving}>
              {saving ? <LoaderCircle className="animate-spin" /> : <Rocket />}نشر الموقع
            </Button>
          </div>
        </header>
        <div className="workspace-top">
          <div>
            <h1>
              {heading}
              <span className="text-primary">.</span>
            </h1>
            <p>
              {view === "editor"
                ? "كل تفاصيلك، بأسلوب يشبهك."
                : view === "themes"
                  ? "هوية بصرية تليق بعملك."
                  : "البورتفوليو الشخصي · Folio Studio"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobilePreview((p) => !p)}
              className="min-[701px]:hidden"
            >
              <Eye />
              {mobilePreview ? "التحرير" : "المعاينة"}
            </Button>
            {published && (
              <Button variant="outline" size="sm" asChild>
                <Link to="/p/$slug" params={{ slug }}>
                  <ExternalLink />
                  <span className="hidden sm:inline">زيارة الموقع</span>
                </Link>
              </Button>
            )}
          </div>
        </div>
        <div className="workspace">
          {portfolioQuery.isError && (
            <p className="text-destructive mb-4">
              تعذر تحميل محتواك.{" "}
              <Button variant="link" onClick={() => portfolioQuery.refetch()}>
                حاول مجدداً
              </Button>
            </p>
          )}
          {["editor", "themes", "projects"].includes(view) ? (
            <>
              <div className="workspace-tabs">
                <div className="flex gap-1">
                  {[
                    { id: "content" as const, label: "المحتوى", icon: PanelsTopLeft },
                    { id: "design" as const, label: "التصميم", icon: Palette },
                    { id: "settings" as const, label: "الإعدادات", icon: SlidersHorizontal },
                  ].map((t) => (
                    <Button
                      key={t.id}
                      variant="ghost"
                      size="sm"
                      className={
                        tab === t.id
                          ? "border-b-2 border-primary rounded-none text-primary pb-5 pt-3 h-12"
                          : "rounded-none text-muted-foreground pb-5 pt-3 h-12"
                      }
                      onClick={() => {
                        setTab(t.id);
                        if (view !== "editor") setView("editor");
                      }}
                    >
                      <t.icon />
                      {t.label}
                    </Button>
                  ))}
                </div>
                <div className="hidden min-[701px]:flex gap-1 items-center">
                  <span className="text-[9px] text-muted-foreground ml-2">معاينة حيّة</span>
                  <Button
                    variant={device === "desktop" ? "secondary" : "ghost"}
                    size="icon"
                    title="شاشة الكمبيوتر"
                    aria-label="شاشة الكمبيوتر"
                    onClick={() => setDevice("desktop")}
                  >
                    <Monitor />
                  </Button>
                  <Button
                    variant={device === "mobile" ? "secondary" : "ghost"}
                    size="icon"
                    title="شاشة الهاتف"
                    aria-label="شاشة الهاتف"
                    onClick={() => setDevice("mobile")}
                  >
                    <Smartphone />
                  </Button>
                </div>
              </div>
              <div className="editor-grid">
                <section className="editor-panel" data-mobile-hidden={mobilePreview}>
                  {view === "projects" ? (
                    <>
                      <div className="section-heading">
                        <h2>
                          المشاريع{" "}
                          <span className="text-muted-foreground text-xs">({projects.length})</span>
                        </h2>
                        <Button variant="outline" size="sm" onClick={addProject}>
                          <Plus />
                          إضافة
                        </Button>
                      </div>
                      {projects.map((p) => (
                        <div key={p.id} className="border-b border-border py-4">
                          <div className="flex justify-between items-center gap-2">
                            <Button
                              variant="ghost"
                              className="justify-start p-0 text-xs whitespace-normal"
                              onClick={() =>
                                setSelectedProject(selectedProject === p.id ? null : p.id)
                              }
                            >
                              {p.title}
                              <ChevronDown size={12} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="حذف المشروع"
                              aria-label={`حذف ${p.title}`}
                              onClick={() => {
                                setProjects((rows) => rows.filter((x) => x.id !== p.id));
                                setDirty(true);
                              }}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                          {selectedProject === p.id && (
                            <>
                              <Field label="عنوان المشروع">
                                <input
                                  value={p.title}
                                  onChange={(e) => editProject(p.id, "title", e.target.value)}
                                />
                              </Field>
                              <Field label="وصف المشروع">
                                <textarea
                                  value={p.summary}
                                  onChange={(e) => editProject(p.id, "summary", e.target.value)}
                                />
                              </Field>
                              <Field label="رابط صورة المشروع">
                                <input
                                  dir="ltr"
                                  value={p.image_url}
                                  onChange={(e) => editProject(p.id, "image_url", e.target.value)}
                                />
                              </Field>
                              <Field label="رابط المشروع">
                                <input
                                  dir="ltr"
                                  value={p.live_url}
                                  onChange={(e) => editProject(p.id, "live_url", e.target.value)}
                                  type="url"
                                />
                              </Field>
                              <Field label="التقنيات (مفصولة بفاصلة)">
                                <input
                                  value={p.tags.join(", ")}
                                  onChange={(e) =>
                                    editProject(
                                      p.id,
                                      "tags",
                                      e.target.value
                                        .split(",")
                                        .map((t) => t.trim())
                                        .filter(Boolean),
                                    )
                                  }
                                />
                              </Field>
                            </>
                          )}
                        </div>
                      ))}
                    </>
                  ) : tab === "design" ? (
                    <>
                      <div className="section-heading">
                        <div>
                          <h2>اختر قالبك</h2>
                          <div className="section-kicker">شخصية مختلفة، نفس المحتوى.</div>
                        </div>
                        <Sparkles size={17} className="text-primary" />
                      </div>
                      <div className="theme-grid">
                        {[...themes]
                          .sort(
                            (a, b) =>
                              Number((recommendedThemes[specialty] ?? []).includes(b.id)) -
                              Number((recommendedThemes[specialty] ?? []).includes(a.id)),
                          )
                          .map((t) => (
                            <div key={t.id} className="theme-choice" data-active={theme === t.id}>
                              <div
                                className="theme-thumbnail portfolio"
                                data-theme={t.id}
                                dir="ltr"
                              >
                                <img src={avatarDisplay} alt="" />
                                <small>{t.name}</small>
                                <strong>
                                  Alex
                                  <br />
                                  Morgan.
                                </strong>
                              </div>
                              <Button
                                variant="ghost"
                                className="theme-name rounded-none h-auto"
                                onClick={() => {
                                  setTheme(t.id);
                                  setDirty(true);
                                }}
                              >
                                <span>
                                  {t.name}
                                  <span className="block text-[8px] text-muted-foreground mt-1">
                                    {t.label}
                                  </span>
                                  {(recommendedThemes[specialty] ?? []).includes(t.id) && (
                                    <span className="block text-[9px] text-primary mt-1">
                                      موصى به لتخصصك
                                    </span>
                                  )}
                                </span>
                                {theme === t.id && <Check size={13} className="text-primary" />}
                              </Button>
                            </div>
                          ))}
                      </div>
                      <div className="panel-divider" />
                      <div className="section-heading">
                        <div>
                          <h2 className="text-sm">خصّص قالبك</h2>
                          <div className="section-kicker">
                            تُحفظ تخصيصاتك في ملفك وتظهر في صفحتك العامة.
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => update("style", defaultStyle)}
                        >
                          إعادة التعيين
                        </Button>
                      </div>
                      <h3 className="text-xs mt-4">لون التمييز</h3>
                      <div className="flex flex-wrap gap-3 mt-3">
                        {accentPresets.map((a) => (
                          <Button
                            key={a.id}
                            className="swatch accent-swatch"
                            data-accent={a.id}
                            data-active={content.style.accent === a.id}
                            aria-label={`لون ${a.name}`}
                            title={a.name}
                            onClick={() => update("style", { ...content.style, accent: a.id })}
                          />
                        ))}
                      </div>
                      <h3 className="text-xs mt-5">الخط</h3>
                      <div className="font-grid mt-3">
                        {fontPresets.map((f) => (
                          <Button
                            key={f.id}
                            variant="outline"
                            className="font-choice h-auto"
                            data-font={f.id}
                            data-active={content.style.font === f.id}
                            onClick={() => update("style", { ...content.style, font: f.id })}
                          >
                            <span className="font-sample">Aa</span>
                            <span className="text-[9px] text-muted-foreground">
                              {f.name} · {f.label}
                            </span>
                          </Button>
                        ))}
                      </div>
                      <h3 className="text-xs mt-5">شكل الحواف</h3>
                      <div className="flex gap-2 mt-3">
                        {(
                          [
                            ["sharp", "حادة"],
                            ["soft", "ناعمة"],
                            ["round", "دائرية"],
                          ] as const
                        ).map(([id, label]) => (
                          <Button
                            key={id}
                            size="sm"
                            variant={content.style.radius === id ? "default" : "outline"}
                            onClick={() => update("style", { ...content.style, radius: id })}
                          >
                            {label}
                          </Button>
                        ))}
                      </div>
                      <Field label="التخصص">
                        <select
                          value={specialty}
                          onChange={(e) => {
                            setSpecialty(e.target.value);
                            const rec = recommendedThemes[e.target.value];
                            if (rec?.[0]) setTheme(rec[0] as Theme);
                            setDirty(true);
                          }}
                        >
                          <option value="developer">تطوير البرمجيات</option>
                          <option value="designer">تصميم وتجربة المستخدم</option>
                          <option value="photographer">التصوير</option>
                          <option value="marketing">التسويق</option>
                          <option value="consultant">الاستشارات</option>
                        </select>
                      </Field>
                    </>
                  ) : tab === "settings" ? (
                    <>
                      <div className="section-heading">
                        <h2>إعدادات الموقع</h2>
                        <Globe2 size={17} className="text-primary" />
                      </div>
                      <Field
                        label="رابط البورتفوليو"
                        hint="من 3 إلى 63 حرفاً إنجليزياً صغيراً أو رقماً أو شرطة."
                      >
                        <input
                          value={slug}
                          onChange={(e) => {
                            setSlug(e.target.value.toLowerCase());
                            setDirty(true);
                          }}
                          dir="ltr"
                        />
                      </Field>
                      <div
                        className="mt-3 text-[10px] text-muted-foreground font-display"
                        dir="ltr"
                      >
                        /p/{slug}
                      </div>
                      <Field label="البريد الإلكتروني للتواصل">
                        <input
                          type="email"
                          dir="ltr"
                          value={content.email}
                          onChange={(e) => update("email", e.target.value)}
                        />
                      </Field>
                      <Field label="الموقع الجغرافي">
                        <input
                          value={content.location}
                          onChange={(e) => update("location", e.target.value)}
                        />
                      </Field>
                      <Field label="GitHub">
                        <input
                          dir="ltr"
                          type="url"
                          value={content.github}
                          onChange={(e) => update("github", e.target.value)}
                        />
                      </Field>
                      <Field label="LinkedIn">
                        <input
                          dir="ltr"
                          type="url"
                          value={content.linkedin}
                          onChange={(e) => update("linkedin", e.target.value)}
                        />
                      </Field>
                      <div className="panel-divider" />
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="text-xs">حالة النشر</h3>
                          <p className="text-[10px] text-muted-foreground mt-2">
                            {published ? "موقعك متاح للزوار" : "موقعك غير منشور"}
                          </p>
                        </div>
                        <Switch
                          checked={published}
                          onCheckedChange={(value) => persist(value)}
                          disabled={saving}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="section-heading">
                        <div>
                          <h2>الهوية الشخصية</h2>
                          <div className="section-kicker">البداية الأولى لقصة مميزة.</div>
                        </div>
                        <UserRound size={17} className="text-primary" />
                      </div>
                      <div className="flex items-center gap-4 border border-border rounded-md bg-card p-3">
                        <img
                          src={avatarDisplay || demoContent.avatar}
                          alt="الصورة الشخصية"
                          className="profile-image"
                        />
                        <div>
                          <Button variant="outline" size="sm" asChild>
                            <label className="cursor-pointer">
                              <Upload />
                              {uploading ? "جارٍ الرفع…" : "تغيير الصورة"}
                              <input
                                type="file"
                                className="sr-only"
                                accept="image/png,image/jpeg,image/webp"
                                disabled={uploading}
                                onChange={(e) => upload(e.target.files?.[0])}
                              />
                            </label>
                          </Button>
                          <p className="text-[8px] text-muted-foreground mt-2">
                            JPG, PNG, WEBP · حتى 5 MB
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-0">
                        <Field label="الاسم الكامل">
                          <input
                            value={content.name}
                            onChange={(e) => update("name", e.target.value)}
                            maxLength={120}
                            dir="auto"
                          />
                        </Field>
                        <Field label="المسمّى المهني">
                          <input
                            value={content.headline}
                            onChange={(e) => update("headline", e.target.value)}
                            maxLength={200}
                            dir="auto"
                          />
                        </Field>
                      </div>
                      <Field label="نبذة قصيرة" hint={`${content.bio.length} / 2000 حرف`}>
                        <textarea
                          value={content.bio}
                          onChange={(e) => update("bio", e.target.value)}
                          maxLength={2000}
                          dir="auto"
                        />
                      </Field>
                      <div className="flex items-center justify-between border border-border rounded-md bg-card p-3 mt-4">
                        <div className="flex gap-2 items-center">
                          <span className="size-2 rounded-full bg-success" />
                          <span className="text-[10px]">متاح للعمل الحر</span>
                        </div>
                        <Switch
                          checked={content.available}
                          onCheckedChange={(v) => update("available", v)}
                          aria-label="متاح للعمل الحر"
                        />
                      </div>
                      <div className="panel-divider" />
                      <div className="section-heading">
                        <h2>أقسام الموقع</h2>
                        <span className="text-[9px] text-muted-foreground">
                          {content.sections.length} أقسام
                        </span>
                      </div>
                      {content.sections.map((s, i) => (
                        <div
                          key={s}
                          className="flex items-center gap-2 border border-border rounded-md bg-card p-2 mb-2"
                        >
                          <GripVertical size={14} className="text-muted-foreground" />
                          <span className="text-[11px] flex-1">{sectionNames[s] ?? s}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            title="نقل لأعلى"
                            aria-label={`نقل ${sectionNames[s]} لأعلى`}
                            disabled={i === 0}
                            onClick={() => moveSection(i, -1)}
                          >
                            <ArrowUp />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            title="نقل لأسفل"
                            aria-label={`نقل ${sectionNames[s]} لأسفل`}
                            disabled={i === content.sections.length - 1}
                            onClick={() => moveSection(i, 1)}
                          >
                            <ArrowDown />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            title="إخفاء القسم"
                            aria-label={`إخفاء ${sectionNames[s]}`}
                            onClick={() =>
                              update(
                                "sections",
                                content.sections.filter((v) => v !== s),
                              )
                            }
                          >
                            <Eye />
                          </Button>
                        </div>
                      ))}
                      {Object.keys(sectionNames)
                        .filter((s) => !content.sections.includes(s))
                        .map((s) => (
                          <Button
                            key={s}
                            variant="outline"
                            className="mt-2 ml-2"
                            size="sm"
                            onClick={() => update("sections", [...content.sections, s])}
                          >
                            <Plus />
                            {sectionNames[s]}
                          </Button>
                        ))}
                      <Field label="نبذة تفصيلية">
                        <textarea
                          value={content.about}
                          onChange={(e) => update("about", e.target.value)}
                          dir="auto"
                        />
                      </Field>
                      <div className="grid grid-cols-3 gap-2">
                        <Field label="سنوات الخبرة">
                          <input
                            value={content.years}
                            onChange={(e) => update("years", e.target.value)}
                          />
                        </Field>
                        <Field label="المشاريع">
                          <input
                            value={content.projectCount}
                            onChange={(e) => update("projectCount", e.target.value)}
                          />
                        </Field>
                        <Field label="العملاء">
                          <input
                            value={content.clients}
                            onChange={(e) => update("clients", e.target.value)}
                          />
                        </Field>
                      </div>
                      <Field label="المهارات (مفصولة بفاصلة)">
                        <textarea
                          value={content.skills.join(", ")}
                          onChange={(e) =>
                            update(
                              "skills",
                              e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            )
                          }
                          dir="auto"
                        />
                      </Field>
                      <ContentCollections
                        content={content}
                        onServices={(value) => update("services", value)}
                        onTestimonials={(value) => update("testimonials", value)}
                      />
                    </>
                  )}
                </section>
                <section
                  className="preview-stage"
                  data-device={device}
                  data-mobile-hidden={!mobilePreview}
                >
                  <div className="browser-frame">
                    <div className="browser-bar" dir="ltr">
                      <div className="browser-dots">
                        <span />
                        <span />
                        <span />
                      </div>
                      <span className="flex items-center gap-2">
                        <Globe2 size={10} />
                        folio.studio / {slug}
                      </span>
                      <ArrowUpRight size={12} />
                    </div>
                    <PortfolioView
                      content={{ ...content, avatar: avatarDisplay }}
                      projects={projects}
                      theme={theme}
                    />
                  </div>
                  <div className="preview-caption">
                    <span className="size-1.5 rounded-full bg-success" />
                    المعاينة تتحدث مع كل تعديل
                  </div>
                </section>
              </div>
            </>
          ) : view === "overview" ? (
            <>
              <div className="grid sm:grid-cols-3 gap-5 py-3">
                {[
                  [projects.length, "المشاريع"],
                  [content.skills.length, "المهارات"],
                  [published ? "منشور" : "مسودة", "حالة الموقع"],
                ].map(([n, l]) => (
                  <div key={l} className="border border-border rounded-md bg-card p-6">
                    <div className="text-muted-foreground text-xs">{l}</div>
                    <div className="text-3xl mt-4 font-display">{n}</div>
                  </div>
                ))}
              </div>
              <div className="empty-panel">
                <PanelsTopLeft size={35} />
                <h2>مساحتك. أعمالك. قصتك.</h2>
                <Button onClick={() => changeView("editor")} className="mt-4">
                  متابعة تحرير الموقع <ArrowLeft />
                </Button>
              </div>
            </>
          ) : view === "messages" ? (
            <Messages portfolioId={portfolioId} signedIn={!!user} signIn={() => setAuth(true)} />
          ) : view === "admin" && roles.data ? (
            <AdminPanel />
          ) : (
            <div className="empty-panel">
              <Globe2 size={40} />
              <h2>عنوان خاص ببورتفوليوك</h2>
              <p>
                ربط دومينات المستخدمين يحتاج تفعيل خدمة الدومينات أولاً.
                <br />
                يمكنك حالياً نشر موقعك عبر رابط البورتفوليو.
              </p>
              <Button
                className="mt-5"
                onClick={() => {
                  setView("editor");
                  setTab("settings");
                }}
              >
                إعداد رابط البورتفوليو <ArrowLeft />
              </Button>
            </div>
          )}
        </div>
      </main>
      <AuthDialog open={auth} onOpenChange={setAuth} />
    </div>
  );
}
function Messages({
  portfolioId,
  signedIn,
  signIn,
}: {
  portfolioId: string | null;
  signedIn: boolean;
  signIn: () => void;
}) {
  const q = useQuery({
    queryKey: ["leads", portfolioId],
    enabled: !!portfolioId && signedIn,
    queryFn: async () => {
      if (!portfolioId) return [];
      const { data, error } = await supabase
        .from("portfolio_leads")
        .select("*")
        .eq("portfolio_id", portfolioId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  if (!signedIn)
    return (
      <div className="empty-panel">
        <MessageSquare size={35} />
        <h2>كل فرصك، في مكان واحد</h2>
        <Button onClick={signIn}>تسجيل الدخول</Button>
      </div>
    );
  return (
    <div>
      {q.isError ? (
        <p>تعذر تحميل الرسائل.</p>
      ) : q.isPending && portfolioId ? (
        <LoaderCircle className="animate-spin" />
      ) : q.data?.length ? (
        q.data.map((lead) => (
          <div key={lead.id} className="border-b border-border p-5">
            <div className="flex justify-between">
              <div className="flex gap-2 items-center">
                <h3>{lead.sender_name}</h3>
                {!lead.is_read && <span className="text-primary text-[9px]">جديدة</span>}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={async () => {
                  const { error } = await supabase
                    .from("portfolio_leads")
                    .update({ is_read: !lead.is_read })
                    .eq("id", lead.id);
                  if (error) toast.error("تعذر تحديث الرسالة");
                  else q.refetch();
                }}
              >
                {lead.is_read ? "غير مقروءة" : "تحديد كمقروءة"}
              </Button>
            </div>
            <a className="text-primary text-xs" href={`mailto:${lead.sender_email}`}>
              {lead.sender_email}
            </a>
            <p className="text-muted-foreground text-sm leading-7 mt-4 whitespace-pre-wrap">
              {lead.message}
            </p>
            <p className="text-muted-foreground text-[10px] mt-3">
              {new Date(lead.created_at).toLocaleDateString("ar")}
            </p>
          </div>
        ))
      ) : (
        <div className="empty-panel">
          <MessageSquare size={35} />
          <h2>لا توجد رسائل بعد</h2>
          <p>ستظهر رسائل زوار بورتفوليوك هنا بعد نشره.</p>
        </div>
      )}
    </div>
  );
}
function AdminPanel() {
  const q = useQuery({
    queryKey: ["admin-accounts"],
    queryFn: async () => {
      const { data: role } = await supabase.rpc("is_admin");
      if (!role) throw new Error("غير مصرح");
      const [profiles, portfolios] = await Promise.all([
        supabase
          .from("profiles")
          .select("id,email,display_name,plan_tier,plan_expires_at,created_at")
          .order("created_at", { ascending: false }),
        supabase.from("portfolios").select("id,user_id,slug,published,active"),
      ]);
      if (profiles.error) throw profiles.error;
      if (portfolios.error) throw portfolios.error;
      return profiles.data.map((pr) => ({
        ...pr,
        portfolio: portfolios.data.find((x) => x.user_id === pr.id) ?? null,
      }));
    },
  });
  const counts = q.data
    ? {
        total: q.data.length,
        pro: q.data.filter((a) => a.plan_tier === "pro").length,
        agency: q.data.filter((a) => a.plan_tier === "agency").length,
        published: q.data.filter((a) => a.portfolio?.published).length,
      }
    : null;
  return (
    <div>
      <h2 className="text-lg mb-5">إدارة الحسابات والاشتراكات</h2>
      {counts && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            ["الحسابات", counts.total],
            ["Pro", counts.pro],
            ["Agency", counts.agency],
            ["منشور", counts.published],
          ].map(([l, v]) => (
            <div key={l} className="rounded-lg border border-border p-3">
              <div className="text-xs text-muted-foreground">{l}</div>
              <div className="text-xl mt-1">{v}</div>
            </div>
          ))}
        </div>
      )}
      {q.isError ? (
        <p>غير مصرح بعرض هذه البيانات.</p>
      ) : q.isPending ? (
        <LoaderCircle className="animate-spin" />
      ) : (
        q.data.map((a) => (
          <div className="table-row" key={a.id}>
            <div className="min-w-0">
              <div className="truncate">{a.display_name || "—"}</div>
              <div dir="ltr" className="text-muted-foreground text-xs mt-1 truncate">
                {a.email} {a.portfolio ? `· /p/${a.portfolio.slug}` : ""}
              </div>
              <div className="text-muted-foreground text-xs mt-1">
                {a.portfolio ? (a.portfolio.published ? "منشور" : "مسودة") : "بدون بورتفوليو"}
                {a.plan_expires_at
                  ? ` · ينتهي ${new Date(a.plan_expires_at).toLocaleDateString("ar")}`
                  : ""}
              </div>
            </div>
            <div className="flex gap-2 shrink-0 flex-wrap">
              <select
                aria-label="خطة الاشتراك"
                className="rounded-md border border-border bg-transparent px-2 text-sm"
                value={a.plan_tier}
                onChange={async (e) => {
                  const tier = e.target.value;
                  const expires =
                    tier === "free" ? null : new Date(Date.now() + 30 * 864e5).toISOString();
                  const { error } = await supabase
                    .from("profiles")
                    .update({ plan_tier: tier, plan_expires_at: expires })
                    .eq("id", a.id);
                  if (error) toast.error("تعذر تحديث الخطة");
                  else {
                    toast.success("تم تحديث الاشتراك");
                    q.refetch();
                  }
                }}
              >
                <option value="free">Free</option>
                <option value="pro">Pro</option>
                <option value="agency">Agency</option>
              </select>
              {a.portfolio && (
                <Button
                  variant="outline"
                  onClick={async () => {
                    const { error } = await supabase
                      .from("portfolios")
                      .update({ active: !a.portfolio!.active })
                      .eq("id", a.portfolio!.id);
                    if (error) toast.error("تعذر تحديث الحالة");
                    else q.refetch();
                  }}
                >
                  {a.portfolio.active ? "تعليق الحساب" : "تفعيل الحساب"}
                </Button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
