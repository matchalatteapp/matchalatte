// Mock-авторизация: пользователи и сессия в localStorage этого браузера.
// Это имитация входа, а не защита — см. ARCHITECTURE.md и PRD.md («Ограничения mock-входа»).
import { STORAGE_KEYS, userKeys } from './constants.js'

// Короткая задержка, чтобы было видно состояние «Проверяем…»
const CHECK_DELAY_MS = 500

export const MIN_PASSWORD_LENGTH = 6

export class AuthError extends Error {
  // code: 'exists' | 'notFound' | 'wrongPassword'
  constructor(code) {
    super(code)
    this.code = code
  }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // нет доступа к localStorage — работаем только в памяти
  }
}

function remove(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // нет доступа к localStorage
  }
}

function loadUsers() {
  const users = read(STORAGE_KEYS.users, [])
  return Array.isArray(users) ? users : []
}

// Наружу отдаём пользователя без хэша и соли
function publicUser({ id, name, email }) {
  return { id, name, email }
}

export function normalizeEmail(email) {
  return email.trim().toLowerCase()
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// SHA-256 от соли и пароля через Web Crypto, результат — 64 hex-символа
async function hashPassword(salt, password) {
  const bytes = new TextEncoder().encode(salt + password)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function startSession(userId) {
  write(STORAGE_KEYS.session, { userId, startedAt: Date.now() })
}

// Старые записи без пользователя достаются первому зарегистрированному, старые ключи удаляются
function migrateLegacyData(userId) {
  const target = userKeys(userId)
  const pairs = [
    [STORAGE_KEYS.legacyEntries, target.entries],
    [STORAGE_KEYS.legacyWishlist, target.wishlist],
  ]
  for (const [legacyKey, userKey] of pairs) {
    try {
      const raw = localStorage.getItem(legacyKey)
      if (raw === null) continue
      if (localStorage.getItem(userKey) === null) localStorage.setItem(userKey, raw)
      localStorage.removeItem(legacyKey)
    } catch {
      // нет доступа к localStorage
    }
  }
}

// Пользователь текущей сессии или null. Сессия без существующего пользователя удаляется.
export function getSessionUser() {
  const session = read(STORAGE_KEYS.session, null)
  if (!session?.userId) return null
  const user = loadUsers().find((u) => u.id === session.userId)
  if (!user) {
    remove(STORAGE_KEYS.session)
    return null
  }
  return publicUser(user)
}

export async function register({ name, email, password }) {
  await wait(CHECK_DELAY_MS)
  const users = loadUsers()
  const normalized = normalizeEmail(email)
  if (users.some((u) => u.email === normalized)) throw new AuthError('exists')

  const salt = crypto.randomUUID()
  const user = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalized,
    passwordHash: await hashPassword(salt, password),
    salt,
    createdAt: Date.now(),
  }
  write(STORAGE_KEYS.users, [...users, user])
  migrateLegacyData(user.id)
  startSession(user.id)
  return publicUser(user)
}

export async function login({ email, password }) {
  await wait(CHECK_DELAY_MS)
  const user = loadUsers().find((u) => u.email === normalizeEmail(email))
  if (!user) throw new AuthError('notFound')
  const hash = await hashPassword(user.salt, password)
  if (hash !== user.passwordHash) throw new AuthError('wrongPassword')
  startSession(user.id)
  return publicUser(user)
}

export function logout() {
  remove(STORAGE_KEYS.session)
}
