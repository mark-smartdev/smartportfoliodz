import { useState, useEffect, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/portfolio";
export const Route = createFileRoute("/reset-password")({
  head: () =>
    pageHead("استعادة كلمة المرور — Folio Studio", "أعد تعيين كلمة مرور حسابك في Folio Studio."),
  component: ResetPassword,
});
function ResetPassword() {
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    if (hash.get("type") === "recovery") setReady(true);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = String(f.get("password"));
    if (password !== f.get("confirm")) {
      setMessage("كلمتا المرور غير متطابقتين");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setMessage("تعذر تحديث كلمة المرور. اطلب رابطاً جديداً.");
    else setDone(true);
  }
  return (
    <main className="min-h-screen grid place-items-center p-5" dir="rtl">
      <section className="w-full max-w-sm">
        <h1 className="text-2xl mb-6">{done ? "تم تحديث كلمة المرور" : "كلمة مرور جديدة"}</h1>
        {done ? (
          <Button asChild>
            <Link to="/studio">العودة إلى Folio Studio</Link>
          </Button>
        ) : ready ? (
          <form onSubmit={submit}>
            <label className="field">
              <span className="field-label">كلمة المرور الجديدة</span>
              <input
                name="password"
                type="password"
                minLength={8}
                required
                autoComplete="new-password"
              />
            </label>
            <label className="field">
              <span className="field-label">تأكيد كلمة المرور</span>
              <input
                name="confirm"
                type="password"
                minLength={8}
                required
                autoComplete="new-password"
              />
            </label>
            <p role="status" className="text-destructive my-4">
              {message}
            </p>
            <Button type="submit" disabled={busy}>
              حفظ كلمة المرور
            </Button>
          </form>
        ) : (
          <p className="text-muted-foreground leading-7">
            افتح رابط استعادة كلمة المرور المرسل إلى بريدك الإلكتروني.{" "}
            <Link to="/studio" className="text-primary">
              العودة للرئيسية
            </Link>
          </p>
        )}
      </section>
    </main>
  );
}
