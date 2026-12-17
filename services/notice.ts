import { request } from './request'

export interface Notice {
  id: number
  title: string
  body: string
}

export type TestMode = 'normal' | 'empty' | 'error'

// 网络数据获取与分页
export async function fetchNotices(
  start = 0,
  limit = 20,
  mode: TestMode = 'normal'
): Promise<Notice[]> {
  if (mode === 'error') {
    return await request<Notice[]>('/lab5-not-found')
  }

  const params: Record<string, number> = {
    _start: start,
    _limit: limit
  }

  if (mode === 'empty') {
    params.userId = -1
  }

  const data = await request<Notice[]>('/posts', params)

  if (!Array.isArray(data)) {
    throw new Error('服务器返回的数据格式异常')
  }

  return data.map(item => ({
    id: Number(item.id),
    title: String(item.title),
    body: String(item.body)
  }))
}
// 详情接口：只接受正整数 ID；教学接口 404 映射为空态。
export async function fetchNoticeById(id: number): Promise<Notice | null> {
  if (!Number.isSafeInteger(id) || id < 1) return null
  try {
    const data = await request<Notice>(`/posts/${id}`)
    if (!data || Number(data.id) !== id) return null
    return { id, title: String(data.title || '未命名通知'), body: String(data.body || '暂无正文') }
  } catch (error: unknown) {
    if ((error as {statusCode?: number})?.statusCode === 404) return null
    throw error
  }
}
