import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Register from './pages/Register'
import Status from './pages/Status'
import Admin from './pages/Admin'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/"            element={<Home />} />
            <Route path="/inscribirse" element={<Register />} />
            <Route path="/estado"      element={<Status />} />
            <Route path="/admin"       element={<Admin />} />
          </Routes>
        </main>
        <footer className="text-center text-xs text-gray-400 py-4 border-t border-gray-100">
          Torneo Fútbol 7 &copy; {new Date().getFullYear()}
        </footer>
      </div>
    </BrowserRouter>
  )
}

export default App
