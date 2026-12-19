import { lazy, Suspense } from 'react'
import { Link, Route, Routes } from 'react-router'
import Home from './pages/Home.tsx'

const Lesson = lazy(() => import('./pages/Lesson.tsx'))

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl items-center px-4 py-3">
          <Link to="/" className="text-lg font-semibold tracking-tight">
            DSA Visualizer
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Suspense fallback={<p className="text-slate-500">Loading…</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/pattern/:id" element={<Lesson />} />
            <Route path="*" element={<p>Page not found.</p>} />
          </Routes>
        </Suspense>
      </main>
    </div>
  )
}
