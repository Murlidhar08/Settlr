export function LayoutTransitions({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex-1 flex flex-col bg-background w-full">
      {children}
    </main>
  );
}
