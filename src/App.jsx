import { useState } from 'react'
import { getSessionUser, logout } from './auth.js'
import AuthScreen from './screens/AuthScreen.jsx'
import DiaryApp from './DiaryApp.jsx'
import BackgroundWaves from './components/BackgroundWaves.jsx'

// «Ворота»: без сессии — экран входа, с сессией — дневник этого пользователя
export default function App() {
  const [user, setUser] = useState(() => getSessionUser())
  // Почта последнего вышедшего пользователя — подставляется на экране входа
  const [lastEmail, setLastEmail] = useState('')

  function handleLogout() {
    logout()
    setLastEmail(user.email)
    setUser(null)
  }

  // Волны одинаковы на всех экранах, поэтому рендерятся здесь, рядом с обоими вариантами «ворот»
  return (
    <>
      <BackgroundWaves />
      {user ? (
        <DiaryApp key={user.id} user={user} onLogout={handleLogout} />
      ) : (
        <AuthScreen initialEmail={lastEmail} onAuth={setUser} />
      )}
    </>
  )
}
