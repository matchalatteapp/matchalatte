import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthError, getSessionUser, isValidEmail, login, logout, normalizeEmail, register } from './auth.js'
import { STORAGE_KEYS, userKeys } from './constants.js'

const read = (key) => JSON.parse(localStorage.getItem(key))

// register и login ждут 0,5 с (состояние «Проверяем…»): проматываем поддельными таймерами.
// Возвращаем { value } или { error }, чтобы отказ промиса не считался необработанным.
async function settle(promise, ms = 500) {
  const result = promise.then(
    (value) => ({ value }),
    (error) => ({ error }),
  )
  await vi.advanceTimersByTimeAsync(ms)
  return result
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout'] })
})

describe('проверка почты', () => {
  it('нормализует регистр и пробелы', () => {
    expect(normalizeEmail('  Anya@Example.COM ')).toBe('anya@example.com')
  })

  it('отличает адрес от неадреса', () => {
    expect(isValidEmail('anya@example.com')).toBe(true)
    expect(isValidEmail('anya@example')).toBe(false)
    expect(isValidEmail('anya example.com')).toBe(false)
  })
})

describe('register', () => {
  it('создаёт пользователя с хэшем пароля и открывает сессию', async () => {
    const { value: user } = await settle(register({ name: ' Аня ', email: 'Anya@Example.com ', password: 'matcha123' }))

    expect(user).toEqual({ id: expect.any(String), name: 'Аня', email: 'anya@example.com' })
    const [stored] = read(STORAGE_KEYS.users)
    expect(stored.passwordHash).toMatch(/^[0-9a-f]{64}$/)
    expect(stored.passwordHash).toBe(await sha256Hex(stored.salt + 'matcha123'))
    expect(localStorage.getItem(STORAGE_KEYS.users)).not.toContain('matcha123')
    expect(read(STORAGE_KEYS.session).userId).toBe(user.id)
  })

  it('ждёт около 0,5 с перед ответом', async () => {
    let done = false
    register({ name: 'Аня', email: 'a@example.com', password: 'matcha123' }).then(() => (done = true))
    await vi.advanceTimersByTimeAsync(499)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    await vi.waitFor(() => expect(done).toBe(true))
  })

  it('не даёт зарегистрировать занятую почту в другом регистре', async () => {
    await settle(register({ name: 'Аня', email: 'anya@example.com', password: 'matcha123' }))
    const { error } = await settle(register({ name: 'Двойник', email: ' ANYA@example.com', password: 'other123' }))

    expect(error).toBeInstanceOf(AuthError)
    expect(error.code).toBe('exists')
    expect(read(STORAGE_KEYS.users)).toHaveLength(1)
  })

  it('первому пользователю переносит старые записи и удаляет старые ключи', async () => {
    localStorage.setItem(STORAGE_KEYS.legacyEntries, JSON.stringify([{ id: 'demo-1', drinkName: 'Матча латте' }]))
    localStorage.setItem(STORAGE_KEYS.legacyWishlist, JSON.stringify([{ id: 'demo-w1', drinkName: 'Юдзу-матча' }]))

    const { value: first } = await settle(register({ name: 'Аня', email: 'a@example.com', password: 'matcha123' }))
    const keys = userKeys(first.id)
    expect(read(keys.entries)).toEqual([{ id: 'demo-1', drinkName: 'Матча латте' }])
    expect(read(keys.wishlist)).toEqual([{ id: 'demo-w1', drinkName: 'Юдзу-матча' }])
    expect(localStorage.getItem(STORAGE_KEYS.legacyEntries)).toBeNull()
    expect(localStorage.getItem(STORAGE_KEYS.legacyWishlist)).toBeNull()

    const { value: second } = await settle(register({ name: 'Боря', email: 'b@example.com', password: 'latte456' }))
    expect(localStorage.getItem(userKeys(second.id).entries)).toBeNull()
  })
})

describe('login', () => {
  beforeEach(async () => {
    await settle(register({ name: 'Аня', email: 'anya@example.com', password: 'matcha123' }))
    logout()
  })

  it('пускает с верным паролем и почтой в другом регистре', async () => {
    const { value: user } = await settle(login({ email: ' ANYA@example.com ', password: 'matcha123' }))
    expect(user.name).toBe('Аня')
    expect(read(STORAGE_KEYS.session).userId).toBe(user.id)
  })

  it('неверный пароль — ошибка wrongPassword и без сессии', async () => {
    const { error } = await settle(login({ email: 'anya@example.com', password: 'wrongpass' }))
    expect(error.code).toBe('wrongPassword')
    expect(localStorage.getItem(STORAGE_KEYS.session)).toBeNull()
  })

  it('незнакомая почта — ошибка notFound', async () => {
    const { error } = await settle(login({ email: 'nobody@example.com', password: 'matcha123' }))
    expect(error.code).toBe('notFound')
  })
})

describe('сессия и выход', () => {
  it('без сессии — null', () => {
    expect(getSessionUser()).toBeNull()
  })

  it('отдаёт пользователя сессии без хэша и соли', async () => {
    const { value: user } = await settle(register({ name: 'Аня', email: 'a@example.com', password: 'matcha123' }))
    expect(getSessionUser()).toEqual(user)
    expect(getSessionUser()).not.toHaveProperty('passwordHash')
    expect(getSessionUser()).not.toHaveProperty('salt')
  })

  it('сессия удалённого пользователя сбрасывается', () => {
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify({ userId: 'ghost', startedAt: 1 }))
    expect(getSessionUser()).toBeNull()
    expect(localStorage.getItem(STORAGE_KEYS.session)).toBeNull()
  })

  it('битые данные в localStorage не роняют приложение', () => {
    localStorage.setItem(STORAGE_KEYS.session, '{не json')
    localStorage.setItem(STORAGE_KEYS.users, '{не json')
    expect(getSessionUser()).toBeNull()
  })

  it('выход удаляет только сессию, данные пользователя остаются', async () => {
    const { value: user } = await settle(register({ name: 'Аня', email: 'a@example.com', password: 'matcha123' }))
    localStorage.setItem(userKeys(user.id).entries, JSON.stringify([{ id: 'e1' }]))
    logout()
    expect(localStorage.getItem(STORAGE_KEYS.session)).toBeNull()
    expect(read(STORAGE_KEYS.users)).toHaveLength(1)
    expect(read(userKeys(user.id).entries)).toEqual([{ id: 'e1' }])
  })
})
