import {Skeleton} from "@/components/ui/skeleton";

export default function ProductDetailsLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 md:px-6 lg:py-10">
      <div className="space-y-3">
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-9 w-36" />
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="space-y-4">
          <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
          <div className="flex gap-2">
            {Array.from({length: 4}).map((_, index) => (
              <Skeleton key={index} className="h-20 w-20 rounded-2xl" />
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm md:p-7">
          <div className="space-y-4">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-10 w-32" />
          </div>
          <div className="mt-6 space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div className="mt-7 rounded-2xl border border-violet-100 bg-violet-50/40 p-4">
            <Skeleton className="mb-3 h-10 w-36" />
            <Skeleton className="h-12 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
