"use client";

import {zodResolver} from "@hookform/resolvers/zod";
import {useLocale} from "next-intl";
import {useForm} from "react-hook-form";
import {z} from "zod";
import {useTranslations} from "next-intl";
import {useRouter} from "@/i18n/navigation";
import {toast} from "sonner";
import {clientEnv} from "@/lib/env";
import {createSupabaseBrowserClient} from "@/lib/supabase/client";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";

const registerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

type RegisterInput = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const t = useTranslations();
  const locale = useLocale() as "ka" | "en";
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: {errors, isSubmitting},
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
    },
  });

  function localePrefix() {
    return locale === "ka" ? "" : `/${locale}`;
  }

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        const supabase = createSupabaseBrowserClient();
        const prefix = localePrefix();
        const callbackPath = `${prefix}/auth/callback`;
        const nextPath = `${prefix}/account/profile`;
        const emailRedirectTo = `${clientEnv.NEXT_PUBLIC_SITE_URL}${callbackPath}?next=${encodeURIComponent(nextPath)}`;

        const {data, error} = await supabase.auth.signUp({
          email: values.email,
          password: values.password,
          options: {
            data: {
              full_name: values.fullName,
            },
            emailRedirectTo,
          },
        });

        if (error) {
          toast.error(error.message);
          return;
        }

        if (data.user && data.session) {
          await fetch("/api/auth/bootstrap", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({fullName: values.fullName, email: values.email}),
          });
          toast.success(t("auth.registerSuccess"));
          router.push("/account/profile");
          router.refresh();
          return;
        }

        toast.success(
          locale === "ka"
            ? "ელფოსტაზე გამოგზავნილი ბმულით დაადასტურე ანგარიში."
            : "Please check your email to confirm your account.",
        );
        router.push("/auth/login");
      })}
    >
      <div className="space-y-2">
        <Label htmlFor="fullName">{t("auth.fullName")}</Label>
        <Input id="fullName" {...register("fullName")} />
        {errors.fullName ? <p className="text-sm text-red-600">{errors.fullName.message}</p> : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">{t("auth.email")}</Label>
        <Input id="email" type="email" {...register("email")} />
        {errors.email ? <p className="text-sm text-red-600">{errors.email.message}</p> : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">{t("auth.password")}</Label>
        <Input id="password" type="password" {...register("password")} />
        {errors.password ? <p className="text-sm text-red-600">{errors.password.message}</p> : null}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {t("auth.registerSubmit")}
      </Button>
    </form>
  );
}
