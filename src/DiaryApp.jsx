import { useState } from 'react'
import { userKeys } from './constants.js'
import { useLocalStorage } from './useLocalStorage.js'
import AccountBar from './components/AccountBar.jsx'
import TabBar from './components/TabBar.jsx'
import DiaryScreen from './screens/DiaryScreen.jsx'
import WishlistScreen from './screens/WishlistScreen.jsx'
import EntryForm from './screens/EntryForm.jsx'
import WishForm from './screens/WishForm.jsx'
import StatsScreen from './screens/StatsScreen.jsx'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

const pageClass = 'mx-auto min-h-screen max-w-[480px]'

// Дневник и вишлист одного пользователя.
// Рендерится с key={user.id}: useLocalStorage читает ключ один раз, поэтому при смене пользователя
// компонент должен пересоздаться (см. ARCHITECTURE.md).
export default function DiaryApp({ user, onLogout }) {
  const keys = userKeys(user.id)
  const [entries, setEntries] = useLocalStorage(keys.entries, [])
  const [wishlist, setWishlist] = useLocalStorage(keys.wishlist, [])

  // Активная вкладка: 'diary' | 'wishlist' | 'stats'
  const [tab, setTab] = useState('diary')
  // Открытая форма поверх вкладок:
  // null | { kind: 'entry', entry?, initial?, fromWishId? } | { kind: 'wish' }
  const [form, setForm] = useState(null)
  // Фильтр дневника живёт здесь, чтобы не сбрасываться после возврата из формы
  const [cafeFilter, setCafeFilter] = useState('all')
  // Период на экране «Итоги»: 'month' | 'all'. Живёт здесь, чтобы не сбрасываться при смене вкладок
  const [statsPeriod, setStatsPeriod] = useState('month')
  // Запись, удаление которой ждёт подтверждения в диалоге
  const [entryToDelete, setEntryToDelete] = useState(null)

  const drinkNameSuggestions = [...new Set(entries.map((e) => e.drinkName))]

  function saveEntry(data) {
    if (form.entry) {
      setEntries((list) => list.map((e) => (e.id === form.entry.id ? { ...e, ...data } : e)))
    } else {
      setEntries((list) => [...list, { ...data, id: crypto.randomUUID(), createdAt: Date.now() }])
    }
    if (form.fromWishId) {
      setWishlist((list) => list.filter((w) => w.id !== form.fromWishId))
    }
    setForm(null)
    setTab('diary')
  }

  function confirmDeleteEntry() {
    const id = entryToDelete.id
    setEntries((list) => list.filter((e) => e.id !== id))
    setEntryToDelete(null)
  }

  function saveWish(data) {
    setWishlist((list) => [...list, { ...data, id: crypto.randomUUID(), createdAt: Date.now() }])
    setForm(null)
    setTab('wishlist')
  }

  function deleteWish(wish) {
    setWishlist((list) => list.filter((w) => w.id !== wish.id))
  }

  if (form?.kind === 'entry') {
    return (
      <div className={pageClass}>
        <EntryForm
          entry={form.entry}
          initial={form.initial}
          suggestions={drinkNameSuggestions}
          onSave={saveEntry}
          onCancel={() => setForm(null)}
        />
      </div>
    )
  }

  if (form?.kind === 'wish') {
    return (
      <div className={pageClass}>
        <WishForm onSave={saveWish} onCancel={() => setForm(null)} />
      </div>
    )
  }

  return (
    <div className={`${pageClass} pb-24`}>
      <div className="px-5 pt-4">
        <AccountBar name={user.name} onLogout={onLogout} />
      </div>
      {tab === 'diary' && (
        <DiaryScreen
          entries={entries}
          cafeFilter={cafeFilter}
          onCafeFilterChange={setCafeFilter}
          onAdd={() => setForm({ kind: 'entry' })}
          onEdit={(entry) => setForm({ kind: 'entry', entry })}
          onDelete={setEntryToDelete}
        />
      )}
      {tab === 'wishlist' && (
        <WishlistScreen
          wishlist={wishlist}
          onAdd={() => setForm({ kind: 'wish' })}
          onTried={(wish) =>
            setForm({
              kind: 'entry',
              // Подставляем только кофейню и название, остальное заполняет пользователь
              initial: { cafe: wish.cafe, drinkName: wish.drinkName },
              fromWishId: wish.id,
            })
          }
          onDelete={deleteWish}
        />
      )}
      {tab === 'stats' && <StatsScreen entries={entries} period={statsPeriod} onPeriodChange={setStatsPeriod} />}
      <TabBar tab={tab} onChange={setTab} />

      <AlertDialog open={entryToDelete !== null} onOpenChange={(open) => !open && setEntryToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить запись «{entryToDelete?.drinkName}»?</AlertDialogTitle>
            <AlertDialogDescription>Запись пропадёт из дневника, вернуть её не получится.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-11 text-base font-semibold">Отмена</AlertDialogCancel>
            <AlertDialogAction variant="destructive" className="h-11 text-base font-semibold" onClick={confirmDeleteEntry}>
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
