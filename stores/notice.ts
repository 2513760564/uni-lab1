import { reactive } from 'vue'
import { fetchNotices, type Notice, type TestMode } from '@/services/notice'
import { getNoticeFavorites, saveNoticeFavorites } from '@/common/storage'

export type Status = 'idle' | 'loading' | 'success' | 'error'
interface ListState {
  status: Status; items: Notice[]; error: string; more: boolean; busy: boolean;
  version: number; mode: TestMode;
}
function makeList(): ListState {
  return reactive({ status:'idle', items:[], error:'', more:false, busy:false, version:0, mode:'normal' }) as ListState
}
const feed = makeList()
const favoriteFeed = makeList()
const shared = reactive({ favIds: [] as number[] })
const PAGE = 20
function errorText(err: unknown): string {
  return (err as { message?: string })?.message || '网络请求失败，请重试'
}
function restoreFavorites() {
  try { shared.favIds = getNoticeFavorites() }
  catch { uni.showToast({ title:'收藏读取失败', icon:'none' }) }
}
function toggleFavorite(id: number) {
  const ids = new Set(shared.favIds)
  if (ids.has(id)) ids.delete(id); else ids.add(id)
  try {
    const next = Array.from(ids)
    saveNoticeFavorites(next)
    shared.favIds = next
    uni.showToast({ title:ids.has(id) ? '收藏成功' : '已取消收藏', icon:'none' })
  } catch { uni.showToast({ title:'收藏保存失败', icon:'none' }) }
}
async function load(state: ListState, mode: TestMode = 'normal', all = false) {
  const version = ++state.version
  state.status = 'loading'; state.error = ''; state.busy = false; state.more = false; state.mode = mode
  try {
    const items = await fetchNotices(0, all ? 100 : PAGE, mode)
    if (state.version !== version) return
    state.items = items
    state.more = !all && mode === 'normal' && items.length === PAGE
    state.status = 'success'
  } catch (err: unknown) {
    if (state.version !== version) return
    state.items = []; state.error = errorText(err); state.status = 'error'
  }
}
async function loadMore() {
  if (feed.status !== 'success' || feed.busy || !feed.more || feed.mode !== 'normal') return
  const version = feed.version; feed.busy = true
  try {
    const next = await fetchNotices(feed.items.length, PAGE)
    if (version !== feed.version) return
    const seen = new Set(feed.items.map(item => item.id))
    const unique = next.filter(item => !seen.has(item.id))
    feed.items = [...feed.items, ...unique]
    feed.more = next.length === PAGE && unique.length > 0
  } catch { if (version === feed.version) uni.showToast({ title:'加载更多失败，请重试', icon:'none' }) }
  finally { if (version === feed.version) feed.busy = false }
}
function clearNoticeCache() {
  for (const state of [feed, favoriteFeed]) {
    state.version++; state.status = 'idle'; state.items = []; state.error = ''; state.busy = false; state.more = false
  }
}
export const noticeStore = { feed, favoriteFeed, shared, restoreFavorites, toggleFavorite,
  loadFeed: (mode: TestMode = 'normal') => load(feed, mode),
  loadFavorites: () => load(favoriteFeed, 'normal', true), loadMore, clearNoticeCache }
