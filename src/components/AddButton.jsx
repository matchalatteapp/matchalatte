import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Круглая кофейная кнопка «+» справа внизу, на 16px выше капсулы вкладок (капсула 16 + 64 + 16 = 96px от низа) — главное действие экрана
export default function AddButton({ label, onClick }) {
  return (
    <Button
      type="button"
      size="icon"
      aria-label={label}
      onClick={onClick}
      className="fixed right-[max(20px,calc(50%-220px))] bottom-24 size-14 shadow-(--shadow-fab) [&_svg:not([class*='size-'])]:size-7"
    >
      <Plus />
    </Button>
  )
}
