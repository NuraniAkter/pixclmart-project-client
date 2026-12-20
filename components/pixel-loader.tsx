export function PixelLoader({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-10">
      <div className="grid grid-cols-3 gap-1.5">
        {Array.from({ length: 9 }).map((_, index) => (
          <span
            key={index}
            className="size-2.5 animate-pulse rounded-[3px] bg-primary"
            style={{
              animationDelay: `${index * 90}ms`,
              opacity: index % 2 === 0 ? 1 : 0.45,
            }}
          />
        ))}
      </div>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
    </div>
  );
}

export function PageLoader({ label }: { label?: string }) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <PixelLoader label={label} />
    </div>
  );
}
