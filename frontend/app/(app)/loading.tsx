import { Skeleton, SkeletonCard } from "@/components/ui/Skeleton";

/** Shared skeleton screen for all authenticated app routes. */
export default function AppLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-8">
      <div className="mb-6 space-y-2">
        <Skeleton variant="text" className="h-7 w-64" />
        <Skeleton variant="text" className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass rounded-2xl p-5">
            <Skeleton variant="circle" className="h-11 w-11" />
            <Skeleton variant="text" className="mt-4 h-8 w-20" />
            <Skeleton variant="text" className="mt-2 h-3 w-24" />
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  );
}
