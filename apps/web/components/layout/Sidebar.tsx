export default function Sidebar({ children }: { children?: React.ReactNode }) {
  return (
    <aside className="hidden w-60 shrink-0 border-r border-gray-200 bg-gray-50 p-4 md:block">
      {children}
    </aside>
  );
}
