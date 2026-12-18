export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-10 animate-pulse">
      <div className="h-10 w-64 bg-surface" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[4/5] bg-surface border border-line/50" />
            <div className="h-4 w-3/4 bg-surface" />
            <div className="h-3 w-1/2 bg-surface" />
          </div>
        ))}
      </div>
    </div>
  );
}
