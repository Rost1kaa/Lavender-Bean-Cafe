import {revalidatePath} from "next/cache";

export function revalidateMenuPaths(slug?: string) {
  revalidatePath("/menu");
  revalidatePath("/en/menu");

  if (slug) {
    revalidatePath(`/menu/${slug}`);
    revalidatePath(`/en/menu/${slug}`);
  }
}
