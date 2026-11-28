import { Route, Routes, useLocation, useParams } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Board } from './pages/Board'
import { Thread } from './pages/Thread'
import { useEffect } from 'react'

/**
 * Board paths are arbitrarily deep (`/cs`, `/cs/ai/llm`), so one catch-all
 * route owns everything below `/` and decides what it is looking at:
 * a trailing `/t/<id>` means a thread, anything else is a board.
 */
function PathRoute() {
  const splat = useParams()['*'] ?? ''
  const parts = splat.split('/').filter(Boolean)
  const tIndex = parts.lastIndexOf('t')

  if (tIndex > 0 && tIndex === parts.length - 2 && /^\d+$/.test(parts[parts.length - 1])) {
    return <Thread boardPath={parts.slice(0, tIndex).join('/')} threadId={Number(parts[parts.length - 1])} />
  }
  return <Board boardPath={parts.join('/')} />
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/*" element={<PathRoute />} />
        </Route>
      </Routes>
    </>
  )
}
