function ShelfSkeleton() {
  return (
    <div>
      <div className="h-7 w-40 rounded-sm bg-surface" />
      <div className="-mx-4 mt-3 flex gap-4 overflow-hidden px-4 tab:mx-0 tab:grid tab:grid-cols-[repeat(auto-fill,minmax(150px,1fr))] tab:px-0">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="w-[150px] shrink-0 tab:w-auto">
            <div className="aspect-square w-full rounded-md bg-surface" />
            <div className="mt-2 h-6 w-3/4 rounded-sm bg-surface" />
            <div className="mt-1 h-[18px] w-1/2 rounded-sm bg-surface" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Loading() {
  return (
    <div className="pt-4" aria-busy="true" aria-label="Loading">
      <div className="h-9 w-56 rounded-sm bg-surface" />
      <div className="mt-6 flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-11 w-24 rounded-full bg-surface" />
        ))}
      </div>
      <div className="mt-8 space-y-8">
        <ShelfSkeleton />
        <ShelfSkeleton />
      </div>
    </div>
  );
}
