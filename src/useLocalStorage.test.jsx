import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useLocalStorage } from './useLocalStorage.js'

const KEY = 'drinkDiary.u.test.entries'

describe('useLocalStorage', () => {
  it('без ключа берёт значение по умолчанию', () => {
    const { result } = renderHook(() => useLocalStorage(KEY, [{ id: 'default' }]))
    expect(result.current[0]).toEqual([{ id: 'default' }])
  })

  it('читает сохранённый массив', () => {
    localStorage.setItem(KEY, JSON.stringify([{ id: 'e1' }]))
    const { result } = renderHook(() => useLocalStorage(KEY, []))
    expect(result.current[0]).toEqual([{ id: 'e1' }])
  })

  it('записывает изменения в localStorage, и они переживают «перезагрузку»', () => {
    const first = renderHook(() => useLocalStorage(KEY, []))
    act(() => first.result.current[1]((list) => [...list, { id: 'e2' }]))
    expect(JSON.parse(localStorage.getItem(KEY))).toEqual([{ id: 'e2' }])

    first.unmount()
    const second = renderHook(() => useLocalStorage(KEY, []))
    expect(second.result.current[0]).toEqual([{ id: 'e2' }])
  })

  it('битый JSON не роняет приложение — пустой список', () => {
    localStorage.setItem(KEY, '{не json')
    const { result } = renderHook(() => useLocalStorage(KEY, [{ id: 'default' }]))
    expect(result.current[0]).toEqual([])
  })

  it('не массив в хранилище — значение по умолчанию', () => {
    localStorage.setItem(KEY, JSON.stringify({ id: 'object' }))
    const { result } = renderHook(() => useLocalStorage(KEY, []))
    expect(result.current[0]).toEqual([])
  })
})
