
<template>
  <view class="page">
    <view class="header">
      <text class="brand">CAMPUSHUB / LAB 03 / 04</text>
      <text class="title">校园好物</text>
      <text class="subtitle">发现学习与生活中的实用好物</text>
    </view>

    <!-- 搜索 -->
    <view class="search">
      <input class="search-input" v-model="keyword"
        placeholder="搜索商品名称或分类" />
      <text v-if="keyword" class="clear"
        @tap="clearSearch">清除</text>
    </view>

    <!-- 分类 -->
    <view class="categories">
      <text v-for="c in categories" :key="c"
        class="category"
        :class="{ active: category === c }"
        @tap="chooseCategory(c)">
        {{ c }}
      </text>
    </view>

<view v-if="lastResult" class="result-card">
  <text>详情页返回：{{ lastResult }}</text>
</view>
    <!-- 数量与排序 -->
    <view class="toolbar">
      <text>共 {{ totalCount }} 件商品</text>
      <text class="sort" @tap="changeSort">
        {{ sortLabel }}
      </text>
    </view>

    <scroll-view :scroll-y="true" class="list"
      :lower-threshold="50"
      @scrolltolower="loadMore">

      <!-- 加载状态 -->
      <view v-if="loading">
        <view v-for="n in skeletonRows"
          :key="n" class="skeleton">
          <view class="skeleton-thumb"></view>
          <view class="skeleton-line"></view>
        </view>
        <text class="hint">正在加载商品...</text>
      </view>

      <!-- 空数据状态 -->
      <view v-else-if="isEmpty" class="empty">
        <text class="empty-icon">∅</text>
        <text class="empty-title">暂无相关商品</text>
        <text class="hint">请尝试更换搜索关键词</text>
        <button size="mini" @tap="resetFilter">
          清除筛选
        </button>
      </view>

      <!-- 商品列表 -->
      <view v-else>
        <view v-for="item in visibleList"
          :key="item.id" class="item"
          @tap="onTap(item.id)"
          @longpress="deleteGoods(item.id)">

          <view class="thumb"
            :style="{ backgroundColor: item.color }">
            <text>{{ item.thumbText }}</text>
          </view>

          <view class="info">
            <text class="name">{{ item.name }}</text>
			<text v-if="item.favorite" class="favorite-label">
			  ★ 已收藏
			</text>
            <text class="meta">
              {{ item.category }} · 编号 {{ item.id }}
            </text>
          </view>

          <view class="price-area">
            <text class="price">¥{{ item.priceText }}</text>
            <text class="delete-link"
              @tap.stop="deleteGoods(item.id)">
              删除
            </text>
          </view>
        </view>

        <text v-if="hasMore" class="hint"
          @tap="loadMore">
          上滑或点击加载更多
        </text>

        <text class="hint">
          已渲染 {{ renderedCount }} / {{ totalCount }} 条
        </text>
      </view>
    </scroll-view>

    <!-- 测试功能 -->
    <view class="footer">
      <button class="add-button"
        :disabled="loading" @tap="addGoods">
        ＋ 新增测试商品
      </button>

      <view class="actions">
        <text @tap="reload">重新加载</text>
        <text @tap="testLongList">长列表测试</text>
        <text @tap="resetGoods">恢复数据</text>
		<text @tap="testInvalidId">异常测试</text>
        <text @tap="openProfile">个人中心 ›</text>
      </view>

      <text class="hint">
        CampusHub · 列表渲染与数据绑定
      </text>
    </view>
  </view>
</template>


<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  onLoad,
  onShow,
  onUnload
} from '@dcloudio/uni-app'

import {
  initialGoods,
  goodsList,
  findGoodsById,
  allocateGoodsId,
  lastGoodsAction,
  type Goods
} from '@/common/goods'

type SortMode = 'default' | 'asc' | 'desc'

// 初始演示数据
const keyword = ref('')
const category = ref('全部')
const categories = ['全部', '数码', '生活', '运动']
const sortMode = ref<SortMode>('default')
const loading = ref(true)
const skeletonRows = [1, 2, 3, 4, 5]

const visibleCount = ref(20)
let timer: ReturnType<typeof setTimeout> | undefined
let modalOpen = false
let lastDeleteAt = 0

// 搜索、分类筛选、价格排序
const filteredList = computed(() => {
  const k = keyword.value.trim().toLowerCase()

  const result = goodsList.value.filter(g => {
    const matchKeyword =
      g.name.toLowerCase().includes(k) ||
      g.category.toLowerCase().includes(k)

    const matchCategory =
      category.value === '全部' ||
      g.category === category.value

    return matchKeyword && matchCategory
  })

  if (sortMode.value === 'asc') {
    result.sort((a, b) => a.price - b.price)
  }

  if (sortMode.value === 'desc') {
    result.sort((a, b) => b.price - a.price)
  }

  return result
})

// 分批渲染，提前计算显示字段
const visibleList = computed(() =>
  filteredList.value.slice(0, visibleCount.value)
    .map(g => ({
      ...g,
      thumbText: g.name.charAt(0),
      priceText: g.price.toFixed(2)
    }))
)

const totalCount = computed(() =>
  filteredList.value.length
)

const renderedCount = computed(() =>
  visibleList.value.length
)

const isEmpty = computed(() =>
  totalCount.value === 0
)

const hasMore = computed(() =>
  renderedCount.value < totalCount.value
)

const sortLabel = computed(() => {
  if (sortMode.value === 'asc') return '价格升序 ↑'
  if (sortMode.value === 'desc') return '价格降序 ↓'
  return '默认排序 ↕'
})

watch([keyword, category, sortMode], () => {
  visibleCount.value = 20
})

// 搜索与分类
function clearSearch() {
  keyword.value = ''
}

function chooseCategory(c: string) {
  category.value = c
}

function resetFilter() {
  keyword.value = ''
  category.value = '全部'
  sortMode.value = 'default'
  visibleCount.value = 20
}

// 排序切换
function changeSort() {
  if (sortMode.value === 'default') {
    sortMode.value = 'asc'
  } else if (sortMode.value === 'asc') {
    sortMode.value = 'desc'
  } else {
    sortMode.value = 'default'
  }
}

// 点击反馈
const lastResult = ref('')
let navigating = false

// 点击商品，携带 ID 进入详情
function onTap(id: number) {
  if (
    navigating ||
    modalOpen ||
    Date.now() - lastDeleteAt < 500
  ) return

  const item = findGoodsById(id)
  if (!item) return

  navigating = true

  uni.navigateTo({
    url: `/pages/detail/detail?id=${id}`,

    // 接收详情页返回结果
    events: {
      fromDetail(data: { action: string }) {
        lastResult.value = data.action
      }
    },

    fail: () => {
      uni.showToast({
        title: '页面跳转失败',
        icon: 'none'
      })
    },

    complete: () => {
      navigating = false
    }
  })
}

// 返回列表时同步操作结果
onShow(() => {
  lastResult.value = lastGoodsAction.value
})

// 测试无效 ID
function testInvalidId() {
  uni.navigateTo({
    url: '/pages/detail/detail?id=999999'
  })
}

// 动态新增商品
function addGoods() {
  if (loading.value) return

  goodsList.value.push({
    id: allocateGoodsId(),
    name: '校园笔记本',
    price: 29.9,
    category: '生活',
    color: '#0891B2'
  })

  resetFilter()

  uni.showToast({
    title: '商品添加成功',
    icon: 'success'
  })
}

// 长按或点击删除按钮
function deleteGoods(id: number) {
  if (modalOpen) return

  const item = goodsList.value.find(g => g.id === id)
  if (!item) return

  modalOpen = true
  lastDeleteAt = Date.now()

  uni.showModal({
    title: '删除商品',
    content: '确定删除 ' + item.name + '？',
    confirmColor: '#D0322B',

    success: res => {
      if (res.confirm) {
        goodsList.value = goodsList.value.filter(
          g => g.id !== id
        )

        uni.showToast({
          title: '删除成功',
          icon: 'success'
        })
      }
    },

    complete: () => {
      modalOpen = false
      lastDeleteAt = Date.now()
    }
  })
}

// 滚动加载下一批20条
function loadMore() {
  if (loading.value || !hasMore.value) return

  visibleCount.value = Math.min(
    visibleCount.value + 20,
    totalCount.value
  )
}

// 生成105条数据进行长列表测试
function testLongList() {
  if (loading.value) return

  const extra: Goods[] = []

  for (let i = 0; i < 100; i++) {
    extra.push({
      id: allocateGoodsId(),
      name: '测试商品 ' + (i + 1),
      price: 10 + i,
      category: '生活',
      color: '#0891B2'
    })
  }

  goodsList.value = [
    ...initialGoods.map(g => ({ ...g })),
    ...extra
  ]

  resetFilter()

  uni.showToast({
    title: '已生成105条数据',
    icon: 'none'
  })
}

// 恢复初始数据
function resetGoods() {
  goodsList.value = initialGoods.map(g => ({ ...g }))
  resetFilter()

  uni.showToast({
    title: '已恢复初始数据',
    icon: 'none'
  })
}

// 模拟异步加载
function reload() {
  if (timer !== undefined) clearTimeout(timer)

  loading.value = true

  timer = setTimeout(() => {
    loading.value = false
  }, 1200)
}

function openProfile() {
  uni.navigateTo({
    url: '/pages/profile/profile'
  })
}

onLoad(() => {
  reload()
})

onUnload(() => {
  if (timer !== undefined) clearTimeout(timer)
})
</script>



<style scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  max-width: 720px;
  margin: 0 auto;
  padding: 24rpx;
  box-sizing: border-box;
  background: #f2f4f8;
}

.header {
  display: flex;
  flex-direction: column;
  padding: 30rpx;
  border-radius: 24rpx;
  background: linear-gradient(135deg,#1f3a8c,#07a35a);
  color: #fff;
  margin-bottom: 24rpx;
}

.brand {
  font-size: 20rpx;
  letter-spacing: 2rpx;
}

.title {
  font-size: 44rpx;
  font-weight: bold;
  margin: 12rpx 0;
}

.subtitle {
  font-size: 25rpx;
  opacity: 0.9;
}

.search {
  display: flex;
  align-items: center;
  background: white;
  padding: 0 24rpx;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
}

.search-input {
  flex: 1;
  min-width: 0;
  height: 80rpx;
  font-size: 28rpx;
}

.clear {
  color: #1f3a8c;
  font-size: 26rpx;
  padding-left: 16rpx;
}

.categories {
  display: flex;
  margin-bottom: 20rpx;
}

.category {
  flex: 1;
  text-align: center;
  background: #fff;
  color: #64748b;
  margin: 0 6rpx;
  padding: 18rpx 0;
  border-radius: 14rpx;
  font-size: 26rpx;
}

.active {
  background: #1f3a8c;
  color: white;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8rpx 4rpx 20rpx;
  font-size: 24rpx;
  color: #64748b;
}

.sort {
  color: #1f3a8c;
  font-weight: bold;
}

/* 明确滚动区域高度 */
.list {
  flex: 1;
  height: 0;
  min-height: 0;
  width: 100%;
}

.item {
  display: flex;
  align-items: center;
  background: white;
  border-radius: 18rpx;
  padding: 24rpx;
  margin-bottom: 18rpx;
  box-shadow: 0 4rpx 14rpx rgba(31,58,140,0.05);
}

.thumb {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 94rpx;
  height: 94rpx;
  border-radius: 16rpx;
  margin-right: 20rpx;
  color: white;
  font-size: 38rpx;
  font-weight: bold;
}

.info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.name {
  font-size: 29rpx;
  color: #1e293b;
  font-weight: bold;
  overflow-wrap: break-word;
}

.meta {
  margin-top: 10rpx;
  font-size: 22rpx;
  color: #8a909c;
}

.price {
  flex-shrink: 0;
  margin-left: 10rpx;
  font-size: 30rpx;
  font-weight: bold;
  color: #d0322b;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80rpx 20rpx;
}

.empty-icon {
  color: #94a3b8;
  font-size: 90rpx;
}

.empty-title {
  color: #475569;
  font-size: 32rpx;
  font-weight: bold;
  margin: 20rpx 0;
}

.hint {
  display: block;
  text-align: center;
  color: #94a3b8;
  font-size: 23rpx;
  padding: 14rpx 0;
}

.empty button {
  margin-top: 24rpx;
  background: #1f3a8c;
  color: white;
}

.skeleton {
  display: flex;
  align-items: center;
  background: white;
  padding: 24rpx;
  border-radius: 18rpx;
  margin-bottom: 18rpx;
}

.skeleton-thumb {
  width: 94rpx;
  height: 94rpx;
  border-radius: 16rpx;
  background: #e2e8f0;
  margin-right: 24rpx;
}

.skeleton-line {
  flex: 1;
  height: 28rpx;
  border-radius: 10rpx;
  background: #e2e8f0;
}

.footer {
  padding-top: 18rpx;
}

.add-button {
  background: #1f3a8c;
  color: white;
  border-radius: 16rpx;
  font-size: 28rpx;
}

.actions {
  display: flex;
  justify-content: space-between;
  padding: 22rpx 10rpx 6rpx;
  font-size: 24rpx;
  color: #1f3a8c;
}

button::after {
  border: none;
}


/* 修复跨平台滚动区域高度 */
.page {
  height: auto;
  min-height: 100vh;
}

.list {
  flex: none;
  height: 52vh;
  width: 100%;
}

/* 商品价格和删除入口 */
.price-area {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex-shrink: 0;
}

.delete-link {
  color: #64748b;
  font-size: 22rpx;
  padding: 12rpx 0 4rpx 20rpx;
}

/* 底部功能按钮适配 */
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.actions text {
  padding: 10rpx 4rpx;
  font-size: 23rpx;
}

.item {
  flex-shrink: 0;
}

.favorite-label {
  color: #078b55;
  font-size: 22rpx;
  margin-top: 8rpx;
}

.result-card {
  padding: 22rpx;
  margin-bottom: 20rpx;
  border-radius: 16rpx;
  background: #e0f3e9;
  color: #087c55;
  font-size: 25rpx;
}

.actions {
  flex-wrap: wrap;
}

.actions text {
  padding: 10rpx 8rpx;
}
</style>
