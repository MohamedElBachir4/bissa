export default function Loading() {
  return (
    <div className="wrap py-24">
      <div className="h-10 w-48 rounded-full bg-sand" />
      <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="photo aspect-[4/5]" />
        ))}
      </div>
    </div>
  );
}
