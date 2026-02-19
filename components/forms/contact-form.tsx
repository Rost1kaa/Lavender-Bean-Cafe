"use client";

import {zodResolver} from "@hookform/resolvers/zod";
import {useForm} from "react-hook-form";
import {useTranslations} from "next-intl";
import {toast} from "sonner";
import {messageInputSchema, type MessageInput} from "@/lib/validations/message";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Textarea} from "@/components/ui/textarea";

export function ContactForm() {
  const t = useTranslations();
  const {
    register,
    handleSubmit,
    formState: {errors, isSubmitting},
    reset,
  } = useForm<MessageInput>({
    resolver: zodResolver(messageInputSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        const response = await fetch("/api/messages", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify(values),
        });

        if (!response.ok) {
          toast.error("Something went wrong");
          return;
        }

        toast.success(t("contactPage.success"));
        reset();
      })}
    >
      <div className="space-y-2">
        <Label htmlFor="name">{t("contactPage.name")}</Label>
        <Input id="name" {...register("name")} />
        {errors.name ? <p className="text-sm text-red-600">{errors.name.message}</p> : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">{t("contactPage.email")}</Label>
        <Input id="email" type="email" {...register("email")} />
        {errors.email ? <p className="text-sm text-red-600">{errors.email.message}</p> : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">{t("contactPage.message")}</Label>
        <Textarea id="message" {...register("message")} />
        {errors.message ? <p className="text-sm text-red-600">{errors.message.message}</p> : null}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {t("contactPage.send")}
      </Button>
    </form>
  );
}
