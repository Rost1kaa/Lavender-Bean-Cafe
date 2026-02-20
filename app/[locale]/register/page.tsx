import {redirect} from "next/navigation";

export default async function RegisterAliasPage({
  params,
  searchParams,
}: {
  params: Promise<{locale: string}>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const {locale} = await params;
  const isEnglish = locale === "en";
  const query = await searchParams;
  const targetParams = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => targetParams.append(key, item));
      return;
    }

    if (typeof value === "string") {
      targetParams.set(key, value);
    }
  });

  const destination = isEnglish ? "/en/auth/register" : "/auth/register";
  const queryString = targetParams.toString();

  redirect(queryString ? `${destination}?${queryString}` : destination);
}

