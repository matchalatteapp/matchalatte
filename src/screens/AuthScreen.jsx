import { useState } from 'react'
import { AuthError, MIN_PASSWORD_LENGTH, isValidEmail, login, register } from '../auth.js'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { fieldClass, inputClass, labelClass, screenTitleClass, submitClass } from '../components/formStyles.js'

const TEXT = {
  login: {
    title: 'Вход',
    subtitle: 'Войдите, чтобы вести свой дневник',
    submit: 'Войти',
    switchQuestion: 'Нет аккаунта?',
    switchAction: 'Зарегистрироваться',
  },
  register: {
    title: 'Регистрация',
    subtitle: 'Создайте аккаунт, чтобы вести свой дневник',
    submit: 'Создать аккаунт',
    switchQuestion: 'Уже есть аккаунт?',
    switchAction: 'Войти',
  },
}

// Экран входа и регистрации (mock). Состояния: гость → «Проверяем…» → вошёл / ошибка.
export default function AuthScreen({ initialEmail = '', onAuth }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState(initialEmail)
  const [password, setPassword] = useState('')
  // { [поле]: { text, action? } } — action: 'login' | 'register' показывает ссылку переключения режима
  const [errors, setErrors] = useState({})
  // true — состояние «Проверяем данные»: поля и кнопка заблокированы
  const [checking, setChecking] = useState(false)

  const text = TEXT[mode]
  const isRegister = mode === 'register'

  function switchMode(next) {
    setMode(next)
    setPassword('')
    setErrors({})
  }

  function validate() {
    const next = {}
    if (isRegister && !name.trim()) next.name = { text: 'Введите имя' }
    if (!email.trim()) next.email = { text: 'Введите почту' }
    else if (!isValidEmail(email.trim())) next.email = { text: 'Проверьте адрес почты' }
    if (!password) next.password = { text: 'Введите пароль' }
    else if (isRegister && password.length < MIN_PASSWORD_LENGTH)
      next.password = { text: `Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов` }
    return next
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setChecking(true)
    try {
      const user = isRegister ? await register({ name, email, password }) : await login({ email, password })
      onAuth(user)
    } catch (err) {
      setChecking(false)
      if (!(err instanceof AuthError)) {
        setErrors({ password: { text: 'Не удалось проверить данные, попробуйте ещё раз' } })
        return
      }
      if (err.code === 'exists') {
        setErrors({ email: { text: 'Пользователь с такой почтой уже существует.', action: 'login' } })
      } else if (err.code === 'notFound') {
        setErrors({ email: { text: 'Аккаунт с такой почтой не найден.', action: 'register' } })
      } else if (err.code === 'wrongPassword') {
        setPassword('')
        setErrors({ password: { text: 'Неверный пароль' } })
      }
    }
  }

  function fieldError(field) {
    const error = errors[field]
    if (!error) return null
    return (
      <p className="text-sm text-destructive">
        {error.text}{' '}
        {error.action && (
          <Button
            type="button"
            variant="link"
            className="h-auto p-0 text-sm font-semibold"
            onClick={() => switchMode(error.action)}
          >
            {error.action === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </Button>
        )}
      </p>
    )
  }

  return (
    <div className="mx-auto min-h-screen max-w-[480px]">
      {/* pb-32: нижние строки (в том числе при ошибках под полями) остаются выше тёмных фоновых волн, DESIGN.md раздел 9 */}
      <main className="px-5 pt-12 pb-32">
        <h1 className={`${screenTitleClass} mb-1`}>Дневник напитков</h1>
        <p className="mb-6 text-[15px] font-medium text-muted-foreground">{text.subtitle}</p>

        <Card className="gap-4 py-5">
          <CardHeader className="px-5">
            <CardTitle className="text-xl font-bold">{text.title}</CardTitle>
          </CardHeader>
          <CardContent className="px-5">
            <form className="grid gap-5" onSubmit={handleSubmit} noValidate aria-busy={checking}>
              {isRegister && (
                <div className={fieldClass}>
                  <Label className={labelClass} htmlFor="authName">
                    Имя
                  </Label>
                  <Input
                    id="authName"
                    type="text"
                    autoComplete="name"
                    className={inputClass}
                    value={name}
                    disabled={checking}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={errors.name ? true : undefined}
                  />
                  {fieldError('name')}
                </div>
              )}

              <div className={fieldClass}>
                <Label className={labelClass} htmlFor="authEmail">
                  Почта
                </Label>
                <Input
                  id="authEmail"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  className={inputClass}
                  value={email}
                  disabled={checking}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={errors.email ? true : undefined}
                />
                {fieldError('email')}
              </div>

              <div className={fieldClass}>
                <Label className={labelClass} htmlFor="authPassword">
                  Пароль
                </Label>
                <Input
                  id="authPassword"
                  type="password"
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  className={inputClass}
                  value={password}
                  disabled={checking}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={errors.password ? true : undefined}
                />
                {isRegister && !errors.password && (
                  <p className="text-sm text-muted-foreground">Не короче {MIN_PASSWORD_LENGTH} символов</p>
                )}
                {fieldError('password')}
              </div>

              <Button type="submit" className={submitClass} disabled={checking}>
                {checking ? 'Проверяем…' : text.submit}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="mt-5 text-center text-[15px] font-medium text-muted-foreground">
          {text.switchQuestion}{' '}
          <Button
            type="button"
            variant="link"
            className="h-auto p-0 text-[15px] font-bold"
            disabled={checking}
            onClick={() => switchMode(isRegister ? 'login' : 'register')}
          >
            {text.switchAction}
          </Button>
        </p>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Это демо-вход: данные хранятся только в этом браузере. Не используйте настоящие пароли.
        </p>
      </main>
    </div>
  )
}
