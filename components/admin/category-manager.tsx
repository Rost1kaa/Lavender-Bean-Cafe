"use client";

import {useMemo, useState} from "react";
import {useRouter} from "next/navigation";
import {useTranslations} from "next-intl";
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

export function CategoryManager({initialCategories}: CategoryManagerProps) {
  const t = useTranslations();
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

  async function submitCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await fetch("/api/admin/categories", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(form),
      });
      setForm({name_ka: "", name_en: "", slug: "", sortOrder: 0});
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  async function updateCategory(id: string) {
    await fetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(drafts[id]),
    });
    router.refresh();
  }

  async function removeCategory(id: string) {
    await fetch(`/api/admin/categories/${id}`, {
      method: "DELETE",
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submitCategory} className="grid gap-3 rounded-xl border border-violet-100 p-4 md:grid-cols-4">
        <Input
          placeholder="name_ka"
          value={form.name_ka}
          onChange={(event) => setForm((prev) => ({...prev, name_ka: event.target.value}))}
        />
        <Input
          placeholder="name_en"
          value={form.name_en}
          onChange={(event) => setForm((prev) => ({...prev, name_en: event.target.value}))}
        />
        <Input
          placeholder="slug"
          value={form.slug}
          onChange={(event) => setForm((prev) => ({...prev, slug: event.target.value}))}
        />
        <Input
          type="number"
          placeholder="sortOrder"
          value={form.sortOrder}
          onChange={(event) => setForm((prev) => ({...prev, sortOrder: Number(event.target.value)}))}
        />
        <Button type="submit" className="md:col-span-4" disabled={isSubmitting}>
          {t("admin.newCategory")}
        </Button>
      </form>

      <div className="space-y-3">
        {categories.map((category) => (
          <div key={category.id} className="grid gap-2 rounded-lg border border-violet-100 p-3 md:grid-cols-5">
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
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => updateCategory(category.id)}>
                {t("common.save")}
              </Button>
              <Button size="sm" variant="destructive" onClick={() => removeCategory(category.id)}>
                {t("common.delete")}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
