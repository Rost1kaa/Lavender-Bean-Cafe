"use client";

import Image from "next/image";
import {useMemo, useState} from "react";
import {useRouter} from "next/navigation";
import {useTranslations} from "next-intl";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Textarea} from "@/components/ui/textarea";

type CategoryOption = {
  id: string;
  name_ka: string;
  name_en: string;
};

type ProductItem = {
  id: string;
  title_ka: string;
  title_en: string;
  description_ka: string;
  description_en: string;
  allergens_ka: string | null;
  allergens_en: string | null;
  ingredients_ka: string | null;
  ingredients_en: string | null;
  price: number;
  categoryId: string;
  slug: string;
  imageUrls: string[];
  isAvailable: boolean;
};

type ProductManagerProps = {
  categories: CategoryOption[];
  products: ProductItem[];
};

type ProductForm = {
  title_ka: string;
  title_en: string;
  description_ka: string;
  description_en: string;
  allergens_ka: string;
  allergens_en: string;
  ingredients_ka: string;
  ingredients_en: string;
  price: number;
  categoryId: string;
  slug: string;
  imageUrls: string[];
  isAvailable: boolean;
};

const initialForm: ProductForm = {
  title_ka: "",
  title_en: "",
  description_ka: "",
  description_en: "",
  allergens_ka: "",
  allergens_en: "",
  ingredients_ka: "",
  ingredients_en: "",
  price: 0,
  categoryId: "",
  slug: "",
  imageUrls: [],
  isAvailable: true,
};

export function ProductManager({categories, products}: ProductManagerProps) {
  const t = useTranslations();
  const router = useRouter();
  const [form, setForm] = useState<ProductForm>({
    ...initialForm,
    categoryId: categories[0]?.id ?? "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [drafts, setDrafts] = useState<Record<string, ProductForm>>(() =>
    Object.fromEntries(
      products.map((product) => [
        product.id,
        {
          title_ka: product.title_ka,
          title_en: product.title_en,
          description_ka: product.description_ka,
          description_en: product.description_en,
          allergens_ka: product.allergens_ka ?? "",
          allergens_en: product.allergens_en ?? "",
          ingredients_ka: product.ingredients_ka ?? "",
          ingredients_en: product.ingredients_en ?? "",
          price: product.price,
          categoryId: product.categoryId,
          slug: product.slug,
          imageUrls: product.imageUrls,
          isAvailable: product.isAvailable,
        },
      ]),
    ),
  );

  const productRows = useMemo(
    () =>
      products.map((product) => ({
        product,
        draft: drafts[product.id],
      })),
    [drafts, products],
  );

  async function uploadFiles(files: FileList | null) {
    if (!files || files.length === 0) {
      return;
    }

    setIsUploading(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const signRes = await fetch("/api/cloudinary/signature", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({folder: "lavender-bean/products"}),
        });

        const signatureData = (await signRes.json()) as {
          signature: string;
          timestamp: number;
          apiKey: string;
          cloudName: string;
          folder: string;
        };

        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", signatureData.apiKey);
        formData.append("timestamp", String(signatureData.timestamp));
        formData.append("signature", signatureData.signature);
        formData.append("folder", signatureData.folder);

        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
          {
            method: "POST",
            body: formData,
          },
        );

        const uploadData = (await uploadRes.json()) as {secure_url: string};
        urls.push(uploadData.secure_url);
      }

      setForm((prev) => ({...prev, imageUrls: [...prev.imageUrls, ...urls]}));
    } finally {
      setIsUploading(false);
    }
  }

  async function submitProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await fetch("/api/admin/products", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(form),
      });
      setForm({...initialForm, categoryId: categories[0]?.id ?? ""});
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  async function saveProduct(id: string) {
    await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(drafts[id]),
    });
    router.refresh();
  }

  async function removeProduct(id: string) {
    await fetch(`/api/admin/products/${id}`, {method: "DELETE"});
    router.refresh();
  }

  function updateDraft(id: string, next: Partial<ProductForm>) {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        ...next,
      },
    }));
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submitProduct} className="space-y-3 rounded-xl border border-violet-100 p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <Input
            placeholder="title_ka"
            value={form.title_ka}
            onChange={(event) => setForm((prev) => ({...prev, title_ka: event.target.value}))}
          />
          <Input
            placeholder="title_en"
            value={form.title_en}
            onChange={(event) => setForm((prev) => ({...prev, title_en: event.target.value}))}
          />
          <Textarea
            placeholder="description_ka"
            value={form.description_ka}
            onChange={(event) => setForm((prev) => ({...prev, description_ka: event.target.value}))}
          />
          <Textarea
            placeholder="description_en"
            value={form.description_en}
            onChange={(event) => setForm((prev) => ({...prev, description_en: event.target.value}))}
          />
          <Input
            placeholder="allergens_ka"
            value={form.allergens_ka}
            onChange={(event) => setForm((prev) => ({...prev, allergens_ka: event.target.value}))}
          />
          <Input
            placeholder="allergens_en"
            value={form.allergens_en}
            onChange={(event) => setForm((prev) => ({...prev, allergens_en: event.target.value}))}
          />
          <Input
            placeholder="ingredients_ka"
            value={form.ingredients_ka}
            onChange={(event) => setForm((prev) => ({...prev, ingredients_ka: event.target.value}))}
          />
          <Input
            placeholder="ingredients_en"
            value={form.ingredients_en}
            onChange={(event) => setForm((prev) => ({...prev, ingredients_en: event.target.value}))}
          />
          <Input
            placeholder="slug"
            value={form.slug}
            onChange={(event) => setForm((prev) => ({...prev, slug: event.target.value}))}
          />
          <Input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="price"
            value={form.price}
            onChange={(event) => setForm((prev) => ({...prev, price: Number(event.target.value)}))}
          />
          <select
            value={form.categoryId}
            onChange={(event) => setForm((prev) => ({...prev, categoryId: event.target.value}))}
            className="h-10 rounded-md border border-violet-200 bg-white px-3 text-sm"
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name_ka} / {category.name_en}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-zinc-700">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(event) => setForm((prev) => ({...prev, isAvailable: event.target.checked}))}
            />
            {t("common.available")}
          </label>
        </div>

        <div className="space-y-2">
          <Input type="file" multiple accept="image/*" onChange={(event) => uploadFiles(event.target.files)} />
          {isUploading ? <p className="text-sm text-zinc-500">{t("common.loading")}</p> : null}
          {form.imageUrls.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
              {form.imageUrls.map((url) => (
                <div key={url} className="relative h-20 overflow-hidden rounded-md border border-violet-100">
                  <Image src={url} alt="Upload preview" fill className="object-cover" />
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <Button type="submit" disabled={isSubmitting || isUploading}>
          {t("admin.newProduct")}
        </Button>
      </form>

      <div className="space-y-3">
        {productRows.map(({product, draft}) => (
          <div key={product.id} className="space-y-3 rounded-lg border border-violet-100 p-3">
            <div className="grid gap-2 md:grid-cols-4">
              <Input
                value={draft.title_ka}
                onChange={(event) => updateDraft(product.id, {title_ka: event.target.value})}
              />
              <Input
                value={draft.title_en}
                onChange={(event) => updateDraft(product.id, {title_en: event.target.value})}
              />
              <Input
                value={draft.slug}
                onChange={(event) => updateDraft(product.id, {slug: event.target.value})}
              />
              <Input
                type="number"
                min="0.01"
                step="0.01"
                value={draft.price}
                onChange={(event) => updateDraft(product.id, {price: Number(event.target.value)})}
              />
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              <Textarea
                value={draft.description_ka}
                onChange={(event) => updateDraft(product.id, {description_ka: event.target.value})}
              />
              <Textarea
                value={draft.description_en}
                onChange={(event) => updateDraft(product.id, {description_en: event.target.value})}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={draft.categoryId}
                onChange={(event) => updateDraft(product.id, {categoryId: event.target.value})}
                className="h-10 rounded-md border border-violet-200 bg-white px-3 text-sm"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name_ka} / {category.name_en}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-sm text-zinc-700">
                <input
                  type="checkbox"
                  checked={draft.isAvailable}
                  onChange={(event) => updateDraft(product.id, {isAvailable: event.target.checked})}
                />
                {t("common.available")}
              </label>
              <Button variant="outline" size="sm" onClick={() => saveProduct(product.id)}>
                {t("common.save")}
              </Button>
              <Button variant="destructive" size="sm" onClick={() => removeProduct(product.id)}>
                {t("common.delete")}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
