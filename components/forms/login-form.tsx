"use client";

import {zodResolver} from "@hookform/resolvers/zod";
import {useForm} from "react-hook-form";
import {z} from "zod";
import {useTranslations} from "next-intl";
import {useRouter} from "@/i18n/navigation";
import {useSearchParams} from "next/navigation";
import {toast} from "sonner";
import {createSupabaseBrowserClient} from "@/lib/supabase/client";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type LoginInput = z.infer<typeof loginSchema>;

export function LoginForm() {
  const t = useTranslations();
  const router = useRouter();
  const params = useSearchParams();
  const {
    register,
    handleSubmit,
    formState: {errors, isSubmitting},
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        const supabase = createSupabaseBrowserClient();
        const {error} = await supabase.auth.signInWithPassword(values);

        if (error) {
          toast.error(error.message);
          return;
        }

        toast.success(t("auth.loginSuccess"));
        const redirectTo = params.get("redirect") ?? "/account/profile";
        router.push(redirectTo);
        router.refresh();
      })}
    >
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
        {t("auth.loginSubmit")}
      </Button>
    </form>
  );
}
