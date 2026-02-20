"use client";

import Image from "next/image";
import {useMemo, useState} from "react";
import {useRouter} from "next/navigation";
import {useLocale} from "next-intl";
import {toast} from "sonner";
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

function getCopy(locale: string) {
  if (locale === "en") {
    return {
      createTitle: "Create product",
      createDescription: "Add a new menu product with bilingual details and images.",
      existingTitle: "Existing products",
      emptyTitle: "No products yet",
      emptyDescription: "Create your first product to publish it on the menu.",
      titleKa: "Title (Georgian)",
      titleEn: "Title (English)",
      descriptionKa: "Description (Georgian)",
      descriptionEn: "Description (English)",
      allergensKa: "Allergens (Georgian)",
      allergensEn: "Allergens (English)",
      ingredientsKa: "Ingredients (Georgian)",
      ingredientsEn: "Ingredients (English)",
      slug: "Slug",
      price: "Price (GEL)",
      category: "Category",
      available: "Available",
      uploadImages: "Upload images",
      create: "Create product",
      save: "Save",
      delete: "Delete",
      removeImage: "Remove image",
      uploading: "Uploading images...",
      genericError: "Request failed. Please try again.",
      createSuccess: "Product created",
      updateSuccess: "Product updated",
      deleteSuccess: "Product deleted",
      deleteConfirm: "Delete this product?",
      requiredError: "Please fill required fields and upload at least one image.",
      noCategories: "Create at least one category before adding a product.",
    };
  }

  return {
    createTitle: "პროდუქტის დამატება",
    createDescription: "დაამატეთ ახალი მენიუს პროდუქტი ორენოვანი აღწერით და სურათებით.",
    existingTitle: "არსებული პროდუქტები",
    emptyTitle: "პროდუქტები ჯერ არ არის",
    emptyDescription: "მენიუში გამოსაჩენად შექმენით პირველი პროდუქტი.",
    titleKa: "დასახელება (ქართული)",
    titleEn: "დასახელება (ინგლისური)",
    descriptionKa: "აღწერა (ქართული)",
    descriptionEn: "აღწერა (ინგლისური)",
    allergensKa: "ალერგენები (ქართული)",
    allergensEn: "ალერგენები (ინგლისური)",
    ingredientsKa: "ინგრედიენტები (ქართული)",
    ingredientsEn: "ინგრედიენტები (ინგლისური)",
    slug: "სლაგი",
    price: "ფასი (GEL)",
    category: "კატეგორია",
    available: "ხელმისაწვდომია",
    uploadImages: "სურათების ატვირთვა",
    create: "პროდუქტის შექმნა",
    save: "შენახვა",
    delete: "წაშლა",
    removeImage: "სურათის წაშლა",
    uploading: "სურათების ატვირთვა...",
    genericError: "მოთხოვნა ვერ შესრულდა. სცადეთ თავიდან.",
    createSuccess: "პროდუქტი შეიქმნა",
    updateSuccess: "პროდუქტი განახლდა",
    deleteSuccess: "პროდუქტი წაიშალა",
    deleteConfirm: "წავშალოთ ეს პროდუქტი?",
    requiredError: "შეავსეთ აუცილებელი ველები და ატვირთეთ მინიმუმ ერთი სურათი.",
    noCategories: "პროდუქტის დასამატებლად ჯერ შექმენით მინიმუმ ერთი კატეგორია.",
  };
}

function isFormReady(form: ProductForm) {
  return (
    form.title_ka.trim().length > 0 &&
    form.title_en.trim().length > 0 &&
    form.description_ka.trim().length > 0 &&
    form.description_en.trim().length > 0 &&
    form.slug.trim().length > 0 &&
    form.price > 0 &&
    form.categoryId.length > 0 &&
    form.imageUrls.length > 0
  );
}

export function ProductManager({categories, products}: ProductManagerProps) {
  const locale = useLocale();
  const copy = getCopy(locale);
  const router = useRouter();

  const [form, setForm] = useState<ProductForm>({
    ...initialForm,
    categoryId: categories[0]?.id ?? "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  async function readCloudinaryUploadError(response: Response) {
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
      return `${copy.genericError} (HTTP ${response.status})`;
    }

    return `${copy.genericError} (HTTP ${response.status})`;
  }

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

        if (!signRes.ok) {
          toast.error(await readApiError(signRes));
          return;
        }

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

        if (!uploadRes.ok) {
          toast.error(await readCloudinaryUploadError(uploadRes));
          return;
        }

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

    if (!isFormReady(form)) {
      toast.error(copy.requiredError);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/admin/products", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        toast.error(await readApiError(response));
        return;
      }

      toast.success(copy.createSuccess);
      setForm({...initialForm, categoryId: categories[0]?.id ?? ""});
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  async function saveProduct(id: string) {
    setSavingId(id);
    try {
      const response = await fetch(`/api/admin/products/${id}`, {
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
    } finally {
      setSavingId(null);
    }
  }

  async function removeProduct(id: string) {
    if (!window.confirm(copy.deleteConfirm)) {
      return;
    }

    setDeletingId(id);
    try {
      const response = await fetch(`/api/admin/products/${id}`, {method: "DELETE"});
      if (!response.ok) {
        toast.error(await readApiError(response));
        return;
      }

      toast.success(copy.deleteSuccess);
      router.refresh();
    } finally {
      setDeletingId(null);
    }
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
      <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-zinc-900">{copy.createTitle}</h2>
        <p className="mt-1 text-sm text-zinc-600">{copy.createDescription}</p>

        {categories.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-violet-200 bg-violet-50 px-4 py-3 text-sm text-violet-700">
            {copy.noCategories}
          </p>
        ) : null}

        <form onSubmit={submitProduct} className="mt-4 space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-medium text-zinc-700">{copy.titleKa}</span>
              <Input
                value={form.title_ka}
                onChange={(event) => setForm((prev) => ({...prev, title_ka: event.target.value}))}
                placeholder={copy.titleKa}
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-zinc-700">{copy.titleEn}</span>
              <Input
                value={form.title_en}
                onChange={(event) => setForm((prev) => ({...prev, title_en: event.target.value}))}
                placeholder={copy.titleEn}
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-zinc-700">{copy.descriptionKa}</span>
              <Textarea
                value={form.description_ka}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    description_ka: event.target.value,
                  }))
                }
                placeholder={copy.descriptionKa}
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-zinc-700">{copy.descriptionEn}</span>
              <Textarea
                value={form.description_en}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    description_en: event.target.value,
                  }))
                }
                placeholder={copy.descriptionEn}
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-zinc-700">{copy.allergensKa}</span>
              <Input
                value={form.allergens_ka}
                onChange={(event) => setForm((prev) => ({...prev, allergens_ka: event.target.value}))}
                placeholder={copy.allergensKa}
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-zinc-700">{copy.allergensEn}</span>
              <Input
                value={form.allergens_en}
                onChange={(event) => setForm((prev) => ({...prev, allergens_en: event.target.value}))}
                placeholder={copy.allergensEn}
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-zinc-700">{copy.ingredientsKa}</span>
              <Input
                value={form.ingredients_ka}
                onChange={(event) => setForm((prev) => ({...prev, ingredients_ka: event.target.value}))}
                placeholder={copy.ingredientsKa}
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-zinc-700">{copy.ingredientsEn}</span>
              <Input
                value={form.ingredients_en}
                onChange={(event) => setForm((prev) => ({...prev, ingredients_en: event.target.value}))}
                placeholder={copy.ingredientsEn}
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-zinc-700">{copy.slug}</span>
              <Input
                value={form.slug}
                onChange={(event) => setForm((prev) => ({...prev, slug: event.target.value}))}
                placeholder="iced-latte"
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-zinc-700">{copy.price}</span>
              <Input
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={(event) => setForm((prev) => ({...prev, price: Number(event.target.value)}))}
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-zinc-700">{copy.category}</span>
              <select
                value={form.categoryId}
                onChange={(event) => setForm((prev) => ({...prev, categoryId: event.target.value}))}
                className="h-10 rounded-xl border border-violet-200 bg-white px-3 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-violet-300"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name_ka} / {category.name_en}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center justify-between rounded-xl border border-violet-100 px-3 py-2 text-sm text-zinc-700">
              {copy.available}
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(event) => setForm((prev) => ({...prev, isAvailable: event.target.checked}))}
                className="h-4 w-4 rounded border-violet-300 text-violet-600 focus:ring-violet-300"
              />
            </label>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-zinc-700">{copy.uploadImages}</p>
            <Input type="file" multiple accept="image/*" onChange={(event) => uploadFiles(event.target.files)} />
            {isUploading ? <p className="text-sm text-zinc-500">{copy.uploading}</p> : null}

            {form.imageUrls.length > 0 ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                {form.imageUrls.map((url) => (
                  <div key={url} className="group relative h-24 overflow-hidden rounded-xl border border-violet-100">
                    <Image src={url} alt="Upload preview" fill className="object-cover" />
                    <button
                      type="button"
                      className="absolute inset-x-1 bottom-1 rounded-md bg-white/90 px-2 py-1 text-[11px] font-medium text-zinc-800 opacity-0 transition group-hover:opacity-100"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          imageUrls: prev.imageUrls.filter((item) => item !== url),
                        }))
                      }
                    >
                      {copy.removeImage}
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <Button
            type="submit"
            className="rounded-xl"
            disabled={isSubmitting || isUploading || categories.length === 0}
          >
            {copy.create}
          </Button>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-zinc-900">{copy.existingTitle}</h2>

        {productRows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/40 px-5 py-10 text-center">
            <h3 className="text-base font-semibold text-zinc-900">{copy.emptyTitle}</h3>
            <p className="mt-1 text-sm text-zinc-600">{copy.emptyDescription}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {productRows.map(({product, draft}) => (
              <article key={product.id} className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm">
                <div className="grid gap-3 md:grid-cols-[96px_1fr]">
                  <div className="relative h-24 overflow-hidden rounded-xl border border-violet-100 bg-violet-50">
                    <Image
                      src={
                        product.imageUrls[0] ||
                        "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg"
                      }
                      alt={product.title_en}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                      <label className="space-y-1">
                        <span className="text-xs font-medium uppercase text-zinc-500">{copy.titleKa}</span>
                        <Input
                          value={draft.title_ka}
                          onChange={(event) => updateDraft(product.id, {title_ka: event.target.value})}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-xs font-medium uppercase text-zinc-500">{copy.titleEn}</span>
                        <Input
                          value={draft.title_en}
                          onChange={(event) => updateDraft(product.id, {title_en: event.target.value})}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-xs font-medium uppercase text-zinc-500">{copy.slug}</span>
                        <Input
                          value={draft.slug}
                          onChange={(event) => updateDraft(product.id, {slug: event.target.value})}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-xs font-medium uppercase text-zinc-500">{copy.price}</span>
                        <Input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={draft.price}
                          onChange={(event) => updateDraft(product.id, {price: Number(event.target.value)})}
                        />
                      </label>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      <label className="space-y-1">
                        <span className="text-xs font-medium uppercase text-zinc-500">{copy.descriptionKa}</span>
                        <Textarea
                          value={draft.description_ka}
                          onChange={(event) =>
                            updateDraft(product.id, {
                              description_ka: event.target.value,
                            })
                          }
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-xs font-medium uppercase text-zinc-500">{copy.descriptionEn}</span>
                        <Textarea
                          value={draft.description_en}
                          onChange={(event) =>
                            updateDraft(product.id, {
                              description_en: event.target.value,
                            })
                          }
                        />
                      </label>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                      <label className="space-y-1">
                        <span className="text-xs font-medium uppercase text-zinc-500">{copy.allergensKa}</span>
                        <Input
                          value={draft.allergens_ka}
                          onChange={(event) => updateDraft(product.id, {allergens_ka: event.target.value})}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-xs font-medium uppercase text-zinc-500">{copy.allergensEn}</span>
                        <Input
                          value={draft.allergens_en}
                          onChange={(event) => updateDraft(product.id, {allergens_en: event.target.value})}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-xs font-medium uppercase text-zinc-500">{copy.ingredientsKa}</span>
                        <Input
                          value={draft.ingredients_ka}
                          onChange={(event) => updateDraft(product.id, {ingredients_ka: event.target.value})}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-xs font-medium uppercase text-zinc-500">{copy.ingredientsEn}</span>
                        <Input
                          value={draft.ingredients_en}
                          onChange={(event) => updateDraft(product.id, {ingredients_en: event.target.value})}
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={draft.categoryId}
                        onChange={(event) => updateDraft(product.id, {categoryId: event.target.value})}
                        className="h-10 rounded-xl border border-violet-200 bg-white px-3 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-violet-300"
                      >
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name_ka} / {category.name_en}
                          </option>
                        ))}
                      </select>

                      <label className="flex items-center gap-2 rounded-xl border border-violet-100 px-3 py-2 text-sm text-zinc-700">
                        <input
                          type="checkbox"
                          checked={draft.isAvailable}
                          onChange={(event) => updateDraft(product.id, {isAvailable: event.target.checked})}
                          className="h-4 w-4 rounded border-violet-300 text-violet-600 focus:ring-violet-300"
                        />
                        {copy.available}
                      </label>

                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-xl"
                        disabled={savingId === product.id}
                        onClick={() => saveProduct(product.id)}
                      >
                        {copy.save}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="rounded-xl"
                        disabled={deletingId === product.id}
                        onClick={() => removeProduct(product.id)}
                      >
                        {copy.delete}
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
