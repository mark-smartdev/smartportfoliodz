import { useState, type FormEvent } from "react";
import { Mail, ArrowLeft, LoaderCircle } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
export function AuthDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password") ?? "");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setMessage("أرسلنا رابط استعادة كلمة المرور إلى بريدك.");
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { display_name: String(f.get("name") ?? "") },
          },
        });
        if (error) throw error;
        setMessage("تحقق من بريدك لتأكيد الحساب، ثم سجّل الدخول.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onOpenChange(false);
      }
    } catch {
      setMessage("لم تكتمل العملية. تحقق من البيانات وحاول مجدداً.");
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    try {
      const r = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (r.error) setMessage("تعذر تسجيل الدخول. حاول مجدداً.");
      else if (!r.redirected) onOpenChange(false);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm" dir="rtl">
        <DialogTitle>
          {mode === "signup"
            ? "أنشئ حسابك"
            : mode === "forgot"
              ? "استعادة كلمة المرور"
              : "أهلاً بك في Folio Studio"}
        </DialogTitle>
        <DialogDescription>حسابك ومحتواك، في مكان واحد.</DialogDescription>
        <form onSubmit={submit} className="space-y-4">
          {mode === "signup" && (
            <label className="field">
              <span className="field-label">الاسم</span>
              <input name="name" required autoComplete="name" />
            </label>
          )}
          <label className="field">
            <span className="field-label">البريد الإلكتروني</span>
            <input name="email" type="email" required dir="ltr" autoComplete="email" />
          </label>
          {mode !== "forgot" && (
            <label className="field">
              <span className="field-label">كلمة المرور</span>
              <input
                name="password"
                type="password"
                minLength={8}
                required
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
            </label>
          )}
          {message && (
            <p className="text-xs leading-6 text-primary" role="status">
              {message}
            </p>
          )}
          <Button disabled={busy} className="w-full" type="submit">
            {busy ? <LoaderCircle className="animate-spin" /> : <Mail />}
            {mode === "signup"
              ? "إنشاء حساب"
              : mode === "forgot"
                ? "إرسال رابط الاستعادة"
                : "تسجيل الدخول"}
            <ArrowLeft />
          </Button>
        </form>
        {mode !== "forgot" && (
          <>
            <div className="text-center text-xs text-muted-foreground">أو تابع باستخدام</div>
            <Button
              variant="outline"
              className="w-full"
              disabled={busy}
              onClick={() => social("google")}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              المتابعة مع Google
            </Button>
            <Button
              variant="outline"
              className="w-full"
              disabled={busy}
              onClick={() => social("lovable")}
            >
              <LovableMark />
              المتابعة مع Lovable
            </Button>
          </>
        )}
        <div className="flex justify-between">
          <Button
            variant="link"
            size="sm"
            onClick={() => {
              setMode(mode === "signup" ? "login" : "signup");
              setMessage("");
            }}
          >
            {mode === "signup" ? "لديك حساب؟ سجّل الدخول" : "ليس لديك حساب؟ انضم الآن"}
          </Button>
          <Button
            variant="link"
            size="sm"
            onClick={() => {
              setMode(mode === "forgot" ? "login" : "forgot");
              setMessage("");
            }}
          >
            {mode === "forgot" ? "العودة" : "نسيت كلمة المرور؟"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
