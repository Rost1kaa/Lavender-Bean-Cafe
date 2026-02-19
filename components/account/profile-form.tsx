"use client";

import {zodResolver} from "@hookform/resolvers/zod";
import {useForm} from "react-hook-form";
import {useTranslations} from "next-intl";
import {toast} from "sonner";
import {profileUpdateSchema, type ProfileUpdateInput} from "@/lib/validations/profile";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Textarea} from "@/components/ui/textarea";

export function ProfileForm({
  initial,
}: {
  initial: {
    fullName: string;
    phone: string;
    deliveryNotes: string;
  };
}) {
  const t = useTranslations();
  const {
    register,
    handleSubmit,
    formState: {errors, isSubmitting},
  } = useForm<ProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: initial,
  });

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        const response = await fetch("/api/account/profile", {
          method: "PATCH",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify(values),
        });

        if (!response.ok) {
          toast.error("Could not update profile");
          return;
        }

        toast.success("Profile updated");
      })}
    >
      <div className="space-y-2">
        <Label htmlFor="fullName">{t("auth.fullName")}</Label>
        <Input id="fullName" {...register("fullName")} />
        {errors.fullName ? <p className="text-sm text-red-600">{errors.fullName.message}</p> : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">{t("account.phone")}</Label>
        <Input id="phone" {...register("phone")} />
        {errors.phone ? <p className="text-sm text-red-600">{errors.phone.message}</p> : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="deliveryNotes">{t("account.deliveryNotes")}</Label>
        <Textarea id="deliveryNotes" {...register("deliveryNotes")} />
        {errors.deliveryNotes ? (
          <p className="text-sm text-red-600">{errors.deliveryNotes.message}</p>
        ) : null}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {t("account.saveProfile")}
      </Button>
    </form>
  );
}
