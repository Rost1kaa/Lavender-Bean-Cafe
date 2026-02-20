"use client";

import {useMemo, useState} from "react";
import {useRouter} from "next/navigation";
import {useLocale} from "next-intl";
import {toast} from "sonner";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";

type CategoryManagerProps = {
  initialCategories: Array<{
    id: string;
    name_ka: string;
    name_en: string;
    slug: string;
    sortOrder: number;
  }>;
};

type Draft = {
  name_ka: string;
  name_en: string;
  slug: string;
  sortOrder: number;
};

function getCopy(locale: string) {
  if (locale === "en") {
    return {
      formTitle: "Create category",
      formDescription: "Add menu groups with bilingual labels and display order.",
      nameKa: "Georgian name",
      nameEn: "English name",
      slug: "Slug",
      sortOrder: "Sort order",
      create: "Create category",
      save: "Save",
      delete: "Delete",
      listTitle: "Existing categories",
      emptyTitle: "No categories yet",
      emptyDescription: "Create your first category to organize products.",
      genericError: "Request failed. Please try again.",
      createSuccess: "Category created",
      updateSuccess: "Category updated",
      deleteSuccess: "Category deleted",
      deleteConfirm: "Delete this category?",
      requiredError: "Please fill all required fields.",
    };
  }

  return {
    formTitle: "კატეგორიის დამატება",
    formDescription: "დაამატეთ მენიუს ჯგუფები ორენოვანი სახელებით და რიგითობით.",
    nameKa: "ქართული სახელი",
    nameEn: "ინგლისური სახელი",
    slug: "სლაგი",
    sortOrder: "რიგი",
    create: "კატეგორიის შექმნა",
    save: "შენახვა",
    delete: "წაშლა",
    listTitle: "არსებული კატეგორიები",
    emptyTitle: "კატეგორიები ჯერ არ არის",
    emptyDescription: "პროდუქტების დასაჯგუფებლად შექმენით პირველი კატეგორია.",
    genericError: "მოთხოვნა ვერ შესრულდა. სცადეთ თავიდან.",
    createSuccess: "კატეგორია შეიქმნა",
    updateSuccess: "კატეგორია განახლდა",
    deleteSuccess: "კატეგორია წაიშალა",
    deleteConfirm: "წავშალოთ ეს კატეგორია?",
    requiredError: "შეავსეთ ყველა სავალდებულო ველი.",
  };
}

export function CategoryManager({initialCategories}: CategoryManagerProps) {
  const locale = useLocale();
  const copy = getCopy(locale);
  const router = useRouter();

  const [form, setForm] = useState<Draft>({
    name_ka: "",
    name_en: "",
    slug: "",
    sortOrder: 0,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [drafts, setDrafts] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(
      initialCategories.map((category) => [
        category.id,
        {
          name_ka: category.name_ka,
          name_en: category.name_en,
          slug: category.slug,
          sortOrder: category.sortOrder,
        },
      ]),
    ),
  );

  const categories = useMemo(
    () =>
      initialCategories.map((category) => ({
        ...category,
        draft: drafts[category.id],
      })),
    [drafts, initialCategories],
  );

  async function readApiError(response: Response) {
    try {
      const payload = (await response.json()) as {error?: string};
      if (payload.error) {
        return payload.error;
      }
      return copy.genericError;
    } catch {
      return copy.genericError;
    }
  }

  async function submitCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.name_ka || !form.name_en || !form.slug) {
      toast.error(copy.requiredError);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/categories", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        toast.error(await readApiError(response));
        return;
      }

      toast.success(copy.createSuccess);
      setForm({name_ka: "", name_en: "", slug: "", sortOrder: 0});
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  async function updateCategory(id: string) {
    const response = await fetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(drafts[id]),
    });

    if (!response.ok) {
      toast.error(await readApiError(response));
      return;
    }

    toast.success(copy.updateSuccess);
    router.refresh();
  }

  async function removeCategory(id: string) {
    if (!window.confirm(copy.deleteConfirm)) {
      return;
    }

    const response = await fetch(`/api/admin/categories/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      toast.error(await readApiError(response));
      return;
    }

    toast.success(copy.deleteSuccess);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-zinc-900">{copy.formTitle}</h2>
        <p className="mt-1 text-sm text-zinc-600">{copy.formDescription}</p>

        <form onSubmit={submitCategory} className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="space-y-1">
            <span className="text-sm font-medium text-zinc-700">{copy.nameKa}</span>
            <Input
              value={form.name_ka}
              onChange={(event) => setForm((prev) => ({...prev, name_ka: event.target.value}))}
              placeholder={copy.nameKa}
            />
          </label>
          <label className="space-y-1">
            <span className="text-sm font-medium text-zinc-700">{copy.nameEn}</span>
            <Input
              value={form.name_en}
              onChange={(event) => setForm((prev) => ({...prev, name_en: event.target.value}))}
              placeholder={copy.nameEn}
            />
          </label>
          <label className="space-y-1">
            <span className="text-sm font-medium text-zinc-700">{copy.slug}</span>
            <Input
              value={form.slug}
              onChange={(event) => setForm((prev) => ({...prev, slug: event.target.value}))}
              placeholder="coffee-desserts"
            />
          </label>
          <label className="space-y-1">
            <span className="text-sm font-medium text-zinc-700">{copy.sortOrder}</span>
            <Input
              type="number"
              value={form.sortOrder}
              onChange={(event) => setForm((prev) => ({...prev, sortOrder: Number(event.target.value)}))}
            />
          </label>

          <Button type="submit" className="md:col-span-2 rounded-xl" disabled={isSubmitting}>
            {copy.create}
          </Button>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-zinc-900">{copy.listTitle}</h2>

        {categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/40 px-5 py-10 text-center">
            <h3 className="text-base font-semibold text-zinc-900">{copy.emptyTitle}</h3>
            <p className="mt-1 text-sm text-zinc-600">{copy.emptyDescription}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {categories.map((category, index) => (
              <div
                key={category.id}
                className="grid gap-3 rounded-2xl border border-violet-100 bg-white p-4 shadow-sm md:grid-cols-2 xl:grid-cols-6"
                style={{animationDelay: `${index * 40}ms`}}
              >
                <label className="space-y-1 md:col-span-1 xl:col-span-1">
                  <span className="text-xs font-medium uppercase text-zinc-500">{copy.nameKa}</span>
                  <Input
                    value={category.draft?.name_ka ?? ""}
                    onChange={(event) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [category.id]: {
                          ...prev[category.id],
                          name_ka: event.target.value,
                        },
                      }))
                    }
                  />
                </label>
                <label className="space-y-1 md:col-span-1 xl:col-span-1">
                  <span className="text-xs font-medium uppercase text-zinc-500">{copy.nameEn}</span>
                  <Input
                    value={category.draft?.name_en ?? ""}
                    onChange={(event) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [category.id]: {
                          ...prev[category.id],
                          name_en: event.target.value,
                        },
                      }))
                    }
                  />
                </label>
                <label className="space-y-1 md:col-span-1 xl:col-span-2">
                  <span className="text-xs font-medium uppercase text-zinc-500">{copy.slug}</span>
                  <Input
                    value={category.draft?.slug ?? ""}
                    onChange={(event) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [category.id]: {
                          ...prev[category.id],
                          slug: event.target.value,
                        },
                      }))
                    }
                  />
                </label>
                <label className="space-y-1 md:col-span-1 xl:col-span-1">
                  <span className="text-xs font-medium uppercase text-zinc-500">{copy.sortOrder}</span>
                  <Input
                    type="number"
                    value={category.draft?.sortOrder ?? 0}
                    onChange={(event) =>
                      setDrafts((prev) => ({
                        ...prev,
                        [category.id]: {
                          ...prev[category.id],
                          sortOrder: Number(event.target.value),
                        },
                      }))
                    }
                  />
                </label>
                <div className="flex items-end gap-2 md:col-span-2 xl:col-span-1">
                  <Button size="sm" variant="outline" className="rounded-xl" onClick={() => updateCategory(category.id)}>
                    {copy.save}
                  </Button>
                  <Button size="sm" variant="destructive" className="rounded-xl" onClick={() => removeCategory(category.id)}>
                    {copy.delete}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
