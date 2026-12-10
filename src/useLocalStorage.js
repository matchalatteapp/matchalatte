import { useEffect, useState } from 'react'

// Хранит значение в localStorage. Если ключа ещё нет — берёт initial.
// Любая ошибка чтения или записи не ломает приложение.
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw === null) return initial
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : initial
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // нет доступа к localStorage — работаем только в памяти
    }
  }, [key, value])

  return [value, setValue]
}
