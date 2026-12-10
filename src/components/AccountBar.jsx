import { Button } from '@/components/ui/button'

// Строка аккаунта над заголовком списка: имя и «Выйти» (outline-пилюля, не залитая — DESIGN.md)
export default function AccountBar({ name, onLogout }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="min-w-0 truncate text-sm font-medium text-muted-foreground">
        Вы вошли как <span className="font-bold text-foreground">{name}</span>
      </p>
      <Button type="button" variant="outline" className="h-11 shrink-0 px-4 text-[15px] font-semibold" onClick={onLogout}>
        Выйти
      </Button>
    </div>
  )
}
