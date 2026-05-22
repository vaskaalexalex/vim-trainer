import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthGate } from './components/AuthGate'
import { Cheatsheet } from './components/Cheatsheet'
import { Hub } from './components/Hub'
import { LessonPage } from './components/LessonPage'
import { TypingAdaptive } from './components/TypingAdaptive'
import { TypingHome } from './components/TypingHome'
import { TypingLessonPage } from './components/TypingLessonPage'
import { VimHome } from './components/VimHome'

function App() {
  return (
    <AuthGate>
      <Routes>
        <Route path="/" element={<Hub />} />
        <Route path="/vim" element={<VimHome />} />
        <Route path="/vim/day/:day" element={<LessonPage />} />
        <Route path="/cheatsheet" element={<Cheatsheet />} />
        <Route path="/typing" element={<TypingHome />} />
        <Route path="/typing/level/:id" element={<TypingLessonPage />} />
        <Route path="/typing/adaptive" element={<TypingAdaptive />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthGate>
  )
}

export default App
