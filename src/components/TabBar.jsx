import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Плавающая кофейная капсула (DESIGN.md, разделы 5–7). Это навигация, а не акцентная кнопка.
// Неактивные вкладки — --primary-foreground 80% (5,51:1 на --primary), активная — латте-пилюля.
// Кольцо фокуса светлое и видно только при навигации с клавиатуры: после нажатия мышью или пальцем
// браузер тоже считает вкладку focus-visible (Radix Tabs), поэтому такие вкладки помечаем data-pointer и кольцо прячем.
const triggerClass =
  'h-13! flex-1 rounded-full border-0 text-[15px] font-semibold text-primary-foreground/80 transition-none after:hidden hover:text-primary-foreground data-active:bg-accent! data-active:font-bold data-active:text-accent-foreground! focus-visible:border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary data-[pointer=true]:focus-visible:ring-0 data-[pointer=true]:focus-visible:ring-offset-0'

const pointerHandlers = {
  onPointerDown: (e) => {
    e.currentTarget.dataset.pointer = 'true'
  },
  onKeyDown: (e) => {
    delete e.currentTarget.dataset.pointer
  },
  onBlur: (e) => {
    delete e.currentTarget.dataset.pointer
  },
}

export default function TabBar({ tab, onChange }) {
  return (
    <Tabs
      value={tab}
      onValueChange={onChange}
      className="fixed bottom-4 left-1/2 z-10 w-[calc(min(100%,480px)-32px)] -translate-x-1/2 rounded-full bg-primary shadow-(--shadow-fab)"
    >
      <TabsList variant="line" className="h-16! w-full gap-1 rounded-full bg-transparent p-1.5">
        <TabsTrigger value="diary" className={triggerClass} {...pointerHandlers}>
          Дневник
        </TabsTrigger>
        <TabsTrigger value="wishlist" className={triggerClass} {...pointerHandlers}>
          Хочу
        </TabsTrigger>
        <TabsTrigger value="stats" className={triggerClass} {...pointerHandlers}>
          Итоги
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
