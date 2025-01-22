export default function AIToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full">
      <main className="w-full text-white">{children}</main>
    </div>
  );
}
