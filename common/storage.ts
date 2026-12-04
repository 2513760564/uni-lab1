const NOTICE_FAV_KEY = 'campushub_notice_favorites'
const GOODS_FAV_KEY = 'campushub_goods_favorites'
const USER_KEY = 'campushub_user'

// 读取收藏 ID
function readIds(key: string): number[] {
  const data = uni.getStorageSync(key)
  return Array.isArray(data)
    ? data.filter(id => typeof id === 'number')
    : []
}

// 通知收藏
export function getNoticeFavorites(): number[] {
  return readIds(NOTICE_FAV_KEY)
}

export function saveNoticeFavorites(ids: number[]) {
  uni.setStorageSync(NOTICE_FAV_KEY, ids)
}

// 商品收藏
export function getGoodsFavorites(): number[] {
  return readIds(GOODS_FAV_KEY)
}

export function saveGoodsFavorite(id: number, favorite: boolean) {
  const ids = new Set(getGoodsFavorites())

  if (favorite) {
    ids.add(id)
  } else {
    ids.delete(id)
  }

  uni.setStorageSync(GOODS_FAV_KEY, Array.from(ids))
}

// 用户资料
export interface LocalUser {
  nickname: string
  major: string
}

export function getLocalUser(): LocalUser {
  const data = uni.getStorageSync(USER_KEY)

  return {
    nickname: String(data?.nickname || ''),
    major: String(data?.major || '')
  }
}

export function saveLocalUser(user: LocalUser) {
  uni.setStorageSync(USER_KEY, user)
}

export function clearLocalUser() {
  uni.removeStorageSync(USER_KEY)
}