<template>
  <view class="page">
    <view class="header">
      <text class="brand">CAMPUSHUB / LAB 05</text>
      <text class="heading">校园通知</text>
      <text class="subtitle">网络请求 · 异步加载 · 收藏存储</text>
    </view>

    <view class="tabs">
      <view :class="['tab', !onlyFav ? 'active' : '']"
        @tap="changeTab(false)">全部通知</view>
      <view :class="['tab', onlyFav ? 'active' : '']"
        @tap="changeTab(true)">我的收藏</view>
    </view>

    <view class="tools">
      <text @tap="load('normal')">正常请求</text>
      <text @tap="load('empty')">空态测试</text>
      <text @tap="load('error')">异常测试</text>
    </view>

    <!-- 加载中 -->
    <view v-if="status === 'loading'" class="center">
      <view class="spinner"></view>
      <text>正在加载校园通知...</text>
    </view>

    <!-- 网络失败 -->
    <view v-else-if="status === 'error'" class="center">
      <text class="symbol">!</text>
      <text class="state-title">加载失败</text>
      <text>{{ errorMsg }}</text>
      <button class="primary" @tap="load('normal')">
        重新加载
      </button>
    </view>

    <!-- 空数据 -->
    <view v-else-if="filteredList.length === 0" class="center">
      <text class="symbol">∅</text>
      <text class="state-title">
        {{ onlyFav ? '暂无收藏通知' : '暂无通知' }}
      </text>
      <text>请刷新数据或切换分类</text>
      <button class="primary" @tap="changeTab(false)">
        查看全部通知
      </button>
    </view>

    <!-- 成功状态 -->
    <view v-else>
      <view class="summary">
        <text>已显示 {{ filteredList.length }} 条通知</text>
        <text class="link" @tap="load('normal')">刷新数据</text>
      </view>

      <view v-for="item in filteredList"
        :key="item.id" class="card">
        <text class="number">NOTICE / {{ item.id }}</text>
        <text class="title">{{ item.title }}</text>
        <text class="body">{{ item.body }}</text>

        <view class="actions">
          <text class="favorite" @tap="toggleFav(item.id)">
            {{ favIds.includes(item.id) ? '★ 已收藏' : '☆ 收藏' }}
          </text>
        </view>
      </view>

      <view v-if="hasMore && !onlyFav" class="more"
        @tap="loadMore">
        {{ loadingMore ? '正在加载更多...' : '加载更多' }}
      </view>

      <view v-else class="more">已显示全部当前结果</view>
    </view>

    <text class="footer">
      数据来源：JSONPlaceholder 教学测试接口
    </text>
    <text class="footer">
      CampusHub · 网络请求与本地数据存储
    </text>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  onLoad, onShow, onUnload,
  onPullDownRefresh, onReachBottom
} from '@dcloudio/uni-app'

import {
  fetchNotices,
  type Notice,
  type TestMode
} from '@/services/notice'

import {
  getNoticeFavorites,
  saveNoticeFavorites
} from '@/common/storage'

type LoadStatus = 'loading' | 'success' | 'error'

const status = ref<LoadStatus>('loading')
const errorMsg = ref('')
const notices = ref<Notice[]>([])
const favIds = ref<number[]>([])
const onlyFav = ref(false)
const hasMore = ref(false)
const loadingMore = ref(false)

const PAGE_SIZE = 20
let requestId = 0
let active = true
let currentMode: TestMode = 'normal'

// 收藏筛选
const filteredList = computed(() => {
  return onlyFav.value
    ? notices.value.filter(item => favIds.value.includes(item.id))
    : notices.value
})

// 异步请求及状态切换
async function load(mode: TestMode = 'normal') {
  const id = ++requestId

  currentMode = mode
  status.value = 'loading'
  errorMsg.value = ''
  loadingMore.value = false
  hasMore.value = false

  try {
    // 短暂延迟用于观察加载状态
    await new Promise(resolve => setTimeout(resolve, 600))

    if (!active || id !== requestId) return

    // 收藏模式读取完整教学列表
    const limit = onlyFav.value ? 100 : PAGE_SIZE
    const data = await fetchNotices(0, limit, mode)

    // 防止旧请求覆盖新请求
    if (!active || id !== requestId) return

    notices.value = data
    hasMore.value = mode === 'normal'
      && !onlyFav.value
      && data.length === PAGE_SIZE

    status.value = 'success'
  } catch (err: any) {
    if (!active || id !== requestId) return

    notices.value = []
    errorMsg.value = err?.message || '网络请求失败'
    status.value = 'error'
  }
}

// 切换全部通知与收藏
function changeTab(value: boolean) {
  onlyFav.value = value
  load('normal')
}

// 收藏与取消收藏
function toggleFav(id: number) {
  const ids = new Set(favIds.value)

  if (ids.has(id)) {
    ids.delete(id)
  } else {
    ids.add(id)
  }

  try {
    const next = Array.from(ids)
    saveNoticeFavorites(next)
    favIds.value = next

    uni.showToast({
      title: ids.has(id) ? '收藏成功' : '已取消收藏',
      icon: 'none'
    })
  } catch {
    uni.showToast({
      title: '本地存储失败',
      icon: 'none'
    })
  }
}

// 触底分页
async function loadMore() {
  if (status.value !== 'success'
    || loadingMore.value
    || !hasMore.value
    || onlyFav.value
    || currentMode !== 'normal') return

  loadingMore.value = true
  const id = requestId

  try {
    const data = await fetchNotices(
      notices.value.length,
      PAGE_SIZE
    )

    if (!active || id !== requestId) return

    notices.value = [...notices.value, ...data]
    hasMore.value = data.length === PAGE_SIZE
  } catch {
    if (active && id === requestId) {
      uni.showToast({
        title: '加载更多失败，请重试',
        icon: 'none'
      })
    }
  } finally {
    if (id === requestId) loadingMore.value = false
  }
}

onLoad(() => {
  favIds.value = getNoticeFavorites()
  load()
})

onShow(() => {
  favIds.value = getNoticeFavorites()
})

onPullDownRefresh(async () => {
  try {
    await load('normal')
  } finally {
    uni.stopPullDownRefresh()
  }
})

onReachBottom(() => {
  loadMore()
})

onUnload(() => {
  active = false
  requestId++
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  max-width: 720px;
  margin: 0 auto;
  padding: 24rpx;
  box-sizing: border-box;
  background: #f2f4f8;
}

.header {
  display: flex;
  flex-direction: column;
  padding: 32rpx;
  border-radius: 24rpx;
  background: linear-gradient(135deg, #1f3a8c, #07a35a);
  color: #fff;
  margin-bottom: 24rpx;
}

.brand { font-size: 20rpx; letter-spacing: 2rpx; }
.heading { font-size: 44rpx; font-weight: bold; margin: 16rpx 0; }
.subtitle { font-size: 25rpx; opacity: .9; }

.tabs, .tools, .summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.tab {
  flex: 1;
  text-align: center;
  background: #fff;
  color: #64748b;
  padding: 20rpx 0;
  margin: 0 6rpx;
  border-radius: 16rpx;
  font-size: 28rpx;
}

.active { color: #fff; background: #1f3a8c; }

.tools {
  background: #fff;
  padding: 24rpx;
  border-radius: 16rpx;
  color: #1f3a8c;
  font-size: 24rpx;
}

.summary { font-size: 25rpx; color: #64748b; }
.link { color: #1f3a8c; }

.card {
  background: #fff;
  padding: 28rpx;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
  display: flex;
  flex-direction: column;
  box-shadow: 0 6rpx 16rpx rgba(31,58,140,.04);
}

.number { color: #94a3b8; font-size: 22rpx; }
.title {
  color: #222a35;
  font-weight: bold;
  font-size: 30rpx;
  margin: 16rpx 0;
  line-height: 1.5;
}
.body { font-size: 26rpx; color: #64748b; line-height: 1.7; }

.actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
}

.favorite { color: #07884c; font-size: 27rpx; }

.center {
  min-height: 500rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #64748b;
  font-size: 27rpx;
  text-align: center;
}

.symbol { font-size: 90rpx; color: #94a3b8; }
.state-title {
  font-size: 34rpx;
  font-weight: bold;
  color: #334155;
  margin: 24rpx 0;
}

.spinner {
  width: 56rpx;
  height: 56rpx;
  border: 8rpx solid #dfe4ee;
  border-top-color: #1f3a8c;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 28rpx;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.primary {
  margin-top: 32rpx;
  background: #1f3a8c;
  color: #fff;
  font-size: 26rpx;
  border-radius: 14rpx;
}

.more, .footer {
  display: block;
  padding: 20rpx 0;
  text-align: center;
  font-size: 24rpx;
  color: #94a3b8;
}
</style>