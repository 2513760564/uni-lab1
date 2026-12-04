const BASE_URL = 'https://jsonplaceholder.typicode.com'
const TIMEOUT = 8000

export interface ApiError {
  statusCode: number
  message: string
}

// 统一请求入口
export function request<T>(
  path: string,
  data: Record<string, string | number> = {}
): Promise<T> {
  return new Promise((resolve, reject) => {
    uni.request({
      url: BASE_URL + path,
      method: 'GET',
      data,
      timeout: TIMEOUT,
      header: {
        Accept: 'application/json'
      },
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data as T)
        } else {
          reject({
            statusCode: res.statusCode,
            message: `服务请求失败：HTTP ${res.statusCode}`
          } as ApiError)
        }
      },
      fail(err) {
        const timeout = err.errMsg.includes('timeout')
        reject({
          statusCode: -1,
          message: timeout
            ? '请求超时，请重新加载'
            : '网络连接失败，请检查网络或域名配置'
        } as ApiError)
      }
    })
  })
}