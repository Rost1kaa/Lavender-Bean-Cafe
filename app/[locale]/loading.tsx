import {Skeleton} from "@/components/ui/skeleton";

export default function LocaleLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-10 md:px-6">
      <Skeleton className="h-12 w-1/3" />
      <Skeleton className="h-8 w-2/3" />
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({length: 3}).map((_, index) => (
          <Skeleton key={index} className="h-52 w-full" />
        ))}
      </div>
    </div>
  );
}
