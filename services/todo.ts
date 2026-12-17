export interface Todo { id: number; title: string; done: boolean }
const KEY = 'campushub_lab7_todos'

// 只保存本实验的任务，不影响实验5的收藏或用户资料。
export function readTodos(): Todo[] {
  const value: unknown = uni.getStorageSync(KEY)
  if (!Array.isArray(value)) return []
  const seen = new Set<number>()
  return value.filter((item): item is Todo => {
    if (!item || typeof item !== 'object' || !Number.isSafeInteger(item.id)
      || item.id < 1 || typeof item.title !== 'string' || !item.title.trim()
      || typeof item.done !== 'boolean' || seen.has(item.id)) return false
    seen.add(item.id)
    return true
  }).map(item => ({ id: item.id, title: item.title, done: item.done }))
}
export function saveTodos(list: Todo[]): void {
  uni.setStorageSync(KEY, list.map(item => ({ ...item })))
}
