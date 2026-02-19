"use client";

import {useEffect, useMemo, useState} from "react";
import {useSearchParams} from "next/navigation";
import {toast} from "sonner";
import {Link} from "@/i18n/navigation";
import {clientEnv} from "@/lib/env";
import {createSupabaseBrowserClient} from "@/lib/supabase/client";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";

const copy = {
  ka: {
    loading: "მიმდინარეობს...",
    currentEmail: "მიმდინარე ელფოსტა",
    newEmail: "ახალი ელფოსტა",
    description: "ელფოსტის შეცვლისთვის შეიყვანე ახალი მისამართი და დაადასტურე ბმული წერილიდან.",
    submit: "ცვლილების გაგზავნა",
    loginRequired: "ელფოსტის შესაცვლელად საჭიროა ავტორიზაცია.",
    goToLogin: "შესვლა",
    checkInbox: "დადასტურების წერილი გამოგზავნილია. შეამოწმე ორივე ელფოსტა.",
    confirmed: "ელფოსტა წარმატებით დადასტურდა და განახლდა.",
  },
  en: {
    loading: "Loading...",
    currentEmail: "Current email",
    newEmail: "New email",
    description: "Enter your new email and confirm the link from your inbox.",
    submit: "Send change request",
    loginRequired: "You need to be signed in to change email.",
    goToLogin: "Login",
    checkInbox: "Confirmation email sent. Please check both inboxes.",
    confirmed: "Your email was confirmed and updated successfully.",
  },
} as const;

function localePrefix(locale: "ka" | "en") {
  return locale === "ka" ? "" : `/${locale}`;
}

function buildChangeEmailRedirect(locale: "ka" | "en") {
  const prefix = localePrefix(locale);
  const callbackPath = `${prefix}/auth/callback`;
  const nextPath = `${prefix}/auth/change-email?status=confirmed`;

  return `${clientEnv.NEXT_PUBLIC_SITE_URL}${callbackPath}?next=${encodeURIComponent(nextPath)}`;
}

export function ChangeEmailForm({locale}: {locale: "ka" | "en"}) {
  const searchParams = useSearchParams();
  const t = useMemo(() => copy[locale], [locale]);
  const error = searchParams.get("error");
  const status = searchParams.get("status");

  const [loading, setLoading] = useState(true);
  const [currentEmail, setCurrentEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [requestSent, setRequestSent] = useState(false);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    let mounted = true;

    supabase.auth
      .getUser()
      .then(({data}) => {
        if (!mounted) {
          return;
        }

        setCurrentEmail(data.user?.email ?? "");
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const {error: updateError} = await supabase.auth.updateUser(
        {email: newEmail},
        {emailRedirectTo: buildChangeEmailRedirect(locale)},
      );

      if (updateError) {
        throw updateError;
      }

      setRequestSent(true);
      toast.success(t.checkInbox);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Email change failed";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-zinc-600">{t.loading}</p>;
  }

  if (!currentEmail) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-zinc-600">{t.loginRequired}</p>
        <Link href="/auth/login" className="text-sm font-medium text-violet-700 hover:underline">
          {t.goToLogin}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {status === "confirmed" ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {t.confirmed}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
      ) : null}

      <p className="text-sm text-zinc-600">{t.description}</p>

      <div className="space-y-2">
        <Label htmlFor="current-email">{t.currentEmail}</Label>
        <Input id="current-email" value={currentEmail} disabled />
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <Label htmlFor="new-email">{t.newEmail}</Label>
          <Input
            id="new-email"
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            required
          />
        </div>
        <Button type="submit" className="w-full" disabled={submitting}>
          {t.submit}
        </Button>
      </form>

      {requestSent ? <p className="text-sm text-violet-700">{t.checkInbox}</p> : null}
    </div>
  );
}
