"use client";

import Image from "next/image";
import {Camera, Loader2, Save} from "lucide-react";
import {zodResolver} from "@hookform/resolvers/zod";
import {useRouter} from "next/navigation";
import {useRef, useState} from "react";
import {useForm} from "react-hook-form";
import {toast} from "sonner";
import {profileUpdateSchema, type ProfileUpdateInput} from "@/lib/validations/profile";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Textarea} from "@/components/ui/textarea";

function getCopy(locale: "ka" | "en") {
  if (locale === "en") {
    return {
      fullName: "Full name",
      phone: "Phone",
      about: "About",
      aboutPlaceholder: "Tell us a bit about your coffee preferences...",
      uploadAvatar: "Upload avatar",
      removeAvatar: "Remove",
      uploadFailed: "Avatar upload failed. Please try again.",
      uploadSuccess: "Avatar uploaded",
      save: "Save profile",
      saving: "Saving...",
      saveSuccess: "Profile updated ✅",
      saveError: "Could not update profile",
      phoneHint: "Use digits, spaces, +, -, and parentheses",
      avatarAlt: "Profile avatar",
    };
  }

  return {
    fullName: "სრული სახელი",
    phone: "ტელეფონი",
    about: "შენს შესახებ",
    aboutPlaceholder: "მოკლედ მოგვიყევი შენი ყავის პრეფერენციების შესახებ...",
    uploadAvatar: "ავატარის ატვირთვა",
    removeAvatar: "წაშლა",
    uploadFailed: "ავატარის ატვირთვა ვერ მოხერხდა. სცადე თავიდან.",
    uploadSuccess: "ავატარი ატვირთულია",
    save: "პროფილის შენახვა",
    saving: "ინახება...",
    saveSuccess: "პროფილი განახლდა ✅",
    saveError: "პროფილის განახლება ვერ მოხერხდა.",
    phoneHint: "გამოიყენე ციფრები, გამოტოვებები, +, -, ()",
    avatarAlt: "პროფილის ავატარი",
  };
}

type SignatureResponse = {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
};

async function readApiErrorMessage(response: Response) {
  try {
    const payload = (await response.json()) as {
      error?: {message?: string} | string;
      message?: string;
    };

    if (typeof payload.error === "string") {
      return payload.error;
    }
    if (payload.error && typeof payload.error === "object" && payload.error.message) {
      return payload.error.message;
    }
    if (typeof payload.message === "string") {
      return payload.message;
    }
  } catch {
    return null;
  }

  return null;
}

async function readCloudinaryUploadError(response: Response, fallback: string) {
  try {
    const payload = (await response.json()) as {
      error?: {message?: string} | string;
      message?: string;
    };

    if (typeof payload.error === "string") {
      return payload.error;
    }
    if (payload.error && typeof payload.error === "object" && payload.error.message) {
      return payload.error.message;
    }
    if (typeof payload.message === "string") {
      return payload.message;
    }
  } catch {
    // Ignore parse errors and fallback to generic message.
  }

  return `${fallback} (HTTP ${response.status})`;
}

export function ProfileForm({
  initial,
  locale,
}: {
  initial: {
    fullName: string;
    phone: string;
    about: string;
    avatarUrl: string;
  };
  locale: "ka" | "en";
}) {
  const router = useRouter();
  const copy = getCopy(locale);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: {errors, isSubmitting},
  } = useForm<ProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: initial,
  });

  const avatarUrl = watch("avatarUrl");
  const fullNameValue = watch("fullName");

  async function uploadAvatar(file: File) {
    setIsUploadingAvatar(true);

    try {
      const signResponse = await fetch("/api/cloudinary/profile-signature", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({folder: "lavender-bean/avatars"}),
      });

      if (!signResponse.ok) {
        const errorMessage = await readApiErrorMessage(signResponse);
        toast.error(errorMessage ?? copy.uploadFailed);
        return;
      }

      const signature = (await signResponse.json()) as SignatureResponse;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signature.apiKey);
      formData.append("timestamp", String(signature.timestamp));
      formData.append("signature", signature.signature);
      formData.append("folder", signature.folder);

      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        },
      );

      if (!uploadResponse.ok) {
        const uploadError = await readCloudinaryUploadError(uploadResponse, copy.uploadFailed);
        toast.error(uploadError);
        return;
      }

      const uploadPayload = (await uploadResponse.json()) as {secure_url: string};
      setValue("avatarUrl", uploadPayload.secure_url, {
        shouldValidate: true,
        shouldDirty: true,
      });
      toast.success(copy.uploadSuccess);
    } catch {
      toast.error(copy.uploadFailed);
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  return (
    <form
      className="space-y-6"
      onSubmit={handleSubmit(async (values) => {
        const response = await fetch("/api/account/profile", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-locale": locale,
          },
          body: JSON.stringify(values),
        });

        if (!response.ok) {
          const errorMessage = await readApiErrorMessage(response);
          toast.error(errorMessage ?? copy.saveError);
          return;
        }

        toast.success(copy.saveSuccess);
        router.refresh();
      })}
    >
      <div className="rounded-2xl border border-violet-100 bg-violet-50/40 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative h-20 w-20 overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-sm">
            {avatarUrl ? (
              <Image src={avatarUrl} alt={copy.avatarAlt} fill sizes="80px" className="object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-violet-100 text-lg font-semibold text-violet-700">
                {(fullNameValue?.trim()?.charAt(0) || "?").toUpperCase()}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              disabled={isUploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
            >
              {isUploadingAvatar ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {copy.uploadAvatar}
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <Camera className="h-4 w-4" />
                  {copy.uploadAvatar}
                </span>
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              className="rounded-xl"
              disabled={!avatarUrl}
              onClick={() =>
                setValue("avatarUrl", "", {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
            >
              {copy.removeAvatar}
            </Button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              void uploadAvatar(file);
            }
            event.currentTarget.value = "";
          }}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="fullName">{copy.fullName}</Label>
          <Input id="fullName" {...register("fullName")} className="rounded-xl" />
          {errors.fullName ? <p className="text-sm text-red-600">{errors.fullName.message}</p> : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">{copy.phone}</Label>
          <Input id="phone" {...register("phone")} className="rounded-xl" />
          <p className="text-xs text-zinc-500">{copy.phoneHint}</p>
          {errors.phone ? <p className="text-sm text-red-600">{errors.phone.message}</p> : null}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="about">{copy.about}</Label>
        <Textarea
          id="about"
          rows={5}
          placeholder={copy.aboutPlaceholder}
          {...register("about")}
          className="rounded-xl"
        />
        {errors.about ? <p className="text-sm text-red-600">{errors.about.message}</p> : null}
      </div>

      <input type="hidden" {...register("avatarUrl")} />

      <Button type="submit" disabled={isSubmitting || isUploadingAvatar} className="rounded-xl">
        {isSubmitting ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            {copy.saving}
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">
            <Save className="h-4 w-4" />
            {copy.save}
          </span>
        )}
      </Button>
    </form>
  );
}
