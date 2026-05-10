export function Footer() {
  return (
    <footer className="border-t border-zinc-800 py-8 mt-auto">
      <div className="container mx-auto px-4 text-center text-zinc-500 text-sm">
        © {new Date().getFullYear()} AppName. Built with React + Vite.
      </div>
    </footer>
  )
}
