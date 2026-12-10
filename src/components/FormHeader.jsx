import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function FormHeader({ title, onBack }) {
  return (
    <header className="mb-5 flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        className="h-10 bg-card pr-4 pl-2.5 text-[15px] font-semibold"
        onClick={onBack}
      >
        <ChevronLeft />
        Назад
      </Button>
      <h1 className="text-xl font-bold tracking-[-0.01em]">{title}</h1>
    </header>
  )
}
