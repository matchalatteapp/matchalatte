import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { userKeys } from './constants.js'
import DiaryApp from './DiaryApp.jsx'

const USER = { id: 'u-test', name: 'Аня', email: 'anya@example.com' }
const KEYS = userKeys(USER.id)
const stored = (key) => JSON.parse(localStorage.getItem(key))

function renderDiary({ entries = [], wishlist = [] } = {}) {
  localStorage.setItem(KEYS.entries, JSON.stringify(entries))
  localStorage.setItem(KEYS.wishlist, JSON.stringify(wishlist))
  const user = userEvent.setup()
  render(<DiaryApp user={USER} onLogout={() => {}} />)
  return user
}

describe('Сценарий «Попробовала» (PRD, проверка 2)', () => {
  it('подставляет только кофейню и название, требует оценку и переносит напиток в дневник', async () => {
    const user = renderDiary({
      wishlist: [{ id: 'w1', cafe: 'Stars Coffee', drinkName: 'Юдзу-матча', note: 'Взять холодную', createdAt: 1 }],
    })

    await user.click(screen.getByRole('tab', { name: 'Хочу' }))
    await user.click(screen.getByRole('button', { name: 'Попробовала' }))

    // Подставлены только кофейня и название
    expect(screen.getByLabelText('Кофейня *')).toHaveValue('Stars Coffee')
    expect(screen.getByLabelText('Название напитка *')).toHaveValue('Юдзу-матча')
    expect(screen.getByLabelText('Заметка о вкусе')).toHaveValue('')
    expect(screen.getByLabelText('Цена, ₽')).toHaveValue(null)
    expect(screen.queryAllByRole('radio', { checked: true })).toHaveLength(0)

    // Без оценки не сохраняется
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))
    expect(screen.getByText('Поставьте оценку от 1 до 10')).toBeInTheDocument()
    expect(stored(KEYS.entries)).toEqual([])

    // С оценкой — запись в дневнике, напиток ушёл из вишлиста
    await user.click(screen.getByRole('radio', { name: '8' }))
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(screen.getByRole('heading', { name: 'Дневник' })).toBeInTheDocument()
    expect(screen.getByText('Юдзу-матча')).toBeInTheDocument()
    expect(stored(KEYS.wishlist)).toEqual([])
    expect(stored(KEYS.entries)).toEqual([
      expect.objectContaining({ cafe: 'Stars Coffee', drinkName: 'Юдзу-матча', rating: 8, price: null, note: '' }),
    ])
  })
})

describe('Новая запись (PRD, проверка 1)', () => {
  it('показывает ошибки обязательных полей и ничего не сохраняет', async () => {
    const user = renderDiary()

    await user.click(screen.getByRole('button', { name: 'Добавить запись' }))
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(screen.getByText('Выберите кофейню')).toBeInTheDocument()
    expect(screen.getByText('Введите название напитка')).toBeInTheDocument()
    expect(screen.getByText('Поставьте оценку от 1 до 10')).toBeInTheDocument()
    expect(stored(KEYS.entries)).toEqual([])
  })

  it('сохраняет все поля, цену числом и показывает карточку в ленте', async () => {
    const user = renderDiary()

    await user.click(screen.getByRole('button', { name: 'Добавить запись' }))
    await user.selectOptions(screen.getByLabelText('Кофейня *'), 'Surf Coffee')
    await user.type(screen.getByLabelText('Название напитка *'), '  Матча латте  ')
    await user.click(screen.getByRole('radio', { name: 'Холодный' }))
    await user.selectOptions(screen.getByLabelText('Молоко'), 'Овсяное')
    await user.type(screen.getByLabelText('Сиропы и добавки'), 'Ваниль')
    await user.type(screen.getByLabelText('Цена, ₽'), '340')
    await user.click(screen.getByRole('radio', { name: '9' }))
    await user.type(screen.getByLabelText('Заметка о вкусе'), 'Нежная')
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(stored(KEYS.entries)).toEqual([
      expect.objectContaining({
        id: expect.any(String),
        createdAt: expect.any(Number),
        cafe: 'Surf Coffee',
        drinkName: 'Матча латте',
        temperature: 'cold',
        milk: 'Овсяное',
        extras: 'Ваниль',
        price: 340,
        rating: 9,
        note: 'Нежная',
        date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      }),
    ])

    const card = screen.getByText('Матча латте').closest('[data-slot=card]')
    expect(within(card).getByText('9/10')).toBeInTheDocument()
    expect(within(card).getByText('Surf Coffee · Холодный · 340 ₽')).toBeInTheDocument()
  })

  it('не сохраняет отрицательную цену и показывает ошибку, а 0 принимает', async () => {
    const user = renderDiary()

    await user.click(screen.getByRole('button', { name: 'Добавить запись' }))
    await user.selectOptions(screen.getByLabelText('Кофейня *'), 'Дринкит')
    await user.type(screen.getByLabelText('Название напитка *'), 'Раф')
    await user.click(screen.getByRole('radio', { name: '7' }))
    await user.type(screen.getByLabelText('Цена, ₽'), '-50')
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    // Ошибка под полем цены, запись не сохранена, форма открыта
    expect(screen.getByText('Цена не может быть отрицательной')).toBeInTheDocument()
    expect(screen.getByLabelText('Цена, ₽')).toHaveAttribute('aria-invalid', 'true')
    expect(stored(KEYS.entries)).toEqual([])
    expect(screen.getByRole('heading', { name: 'Новая запись' })).toBeInTheDocument()

    // Цена 0 — допустима
    await user.clear(screen.getByLabelText('Цена, ₽'))
    await user.type(screen.getByLabelText('Цена, ₽'), '0')
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(screen.queryByText('Цена не может быть отрицательной')).not.toBeInTheDocument()
    expect(stored(KEYS.entries)).toEqual([expect.objectContaining({ drinkName: 'Раф', price: 0, rating: 7 })])
  })
})
