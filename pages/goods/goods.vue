
<template>
  <view class="page">

    <!-- 品牌头部 -->
    <view class="header">
      <text class="brand">CAMPUSHUB / LAB 03</text>
      <text class="title">校园好物</text>
      <text class="subtitle">发现学习与生活中的实用好物</text>
    </view>

    <!-- 搜索双向绑定 -->
    <view class="search">
      <input class="search-input" v-model="keyword"
        placeholder="搜索商品名称或分类" />
      <text v-if="keyword" class="clear"
        @click="keyword = ''">清除</text>
    </view>

    <!-- 分类筛选 -->
    <view class="categories">
      <text v-for="c in categories" :key="c"
        class="category"
        :class="{ active: category === c }"
        @click="category = c">
        {{ c }}
      </text>
    </view>

    <!-- 实时计数与排序 -->
    <view class="toolbar">
      <text>共 {{ filteredList.length }} 件商品</text>
      <text class="sort" @click="changeSort">
        {{ sortLabels[sortMode] }}
      </text>
    </view>

    <!-- 滚动列表与分批渲染 -->
    <scroll-view scroll-y class="list"
      @scrolltolower="loadMore">

      <!-- 加载骨架屏 -->
      <view v-if="loading">
        <view v-for="n in 5" :key="n" class="skeleton">
          <view class="skeleton-thumb"></view>
          <view class="skeleton-line"></view>
        </view>
        <text class="hint">正在加载商品...</text>
      </view>

      <!-- 空数据状态 -->
      <view v-else-if="filteredList.length === 0"
        class="empty">
        <text class="empty-icon">∅</text>
        <text class="empty-title">暂无相关商品</text>
        <text class="hint">请尝试更换搜索关键词</text>
        <button size="mini" @click="resetFilter">
          清除筛选
        </button>
      </view>

      <!-- 稳定业务ID作为key -->
      <view v-else>
        <view v-for="item in visibleList"
          :key="item.id" class="item"
          @click="onTap(item)"
          @longpress="deleteGoods(item)">

          <view class="thumb"
            :style="{ backgroundColor: item.color }">
            <text>{{ item.name.charAt(0) }}</text>
          </view>

          <view class="info">
            <text class="name">{{ item.name }}</text>
            <text class="meta">
              {{ item.category }} · 编号 {{ item.id }}
            </text>
          </view>

          <text class="price">
            ¥{{ formatPrice(item.price) }}
          </text>
        </view>

        <text class="hint" v-if="visibleList.length < filteredList.length">
          上滑加载更多
        </text>
      </view>
    </scroll-view>

    <!-- 数据驱动测试 -->
    <view class="footer">
      <button class="add-button" :disabled="loading"
        @click="addGoods">＋ 新增测试商品</button>

      <view class="actions">
        <text @click="reload">重新加载</text>
        <text @click="openProfile">个人中心 ›</text>
      </view>

      <text class="hint">
        CampusHub · 列表渲染与数据绑定
      </text>
    </view>

  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'

// 数据模型
interface Goods {
  id: number
  name: string
  price: number
  category: string
  color: string
}

type SortMode = 'default' | 'asc' | 'desc'

// 实验演示商品
const initialGoods: Goods[] = [
  { id: 1001, name: '智能降噪耳机', price: 599,
    category: '数码', color: '#1F3A8C' },
  { id: 1002, name: '机械键盘', price: 399,
    category: '数码', color: '#07A35A' },
  { id: 1003, name: '保温杯', price: 89,
    category: '生活', color: '#E6A23C' },
  { id: 1004, name: '双肩电脑包', price: 229,
    category: '生活', color: '#D0322B' },
  { id: 1005, name: '运动跑鞋', price: 459,
    category: '运动', color: '#7A5CFF' }
]

const goodsList = ref<Goods[]>(
  initialGoods.map(g => ({ ...g }))
)

const keyword = ref('')
const category = ref('全部')
const categories = ['全部', '数码', '生活', '运动']
const sortMode = ref<SortMode>('default')
const loading = ref(true)
const visibleCount = ref(20)

let nextId = 1006
let timer: ReturnType<typeof setTimeout> | undefined

const sortLabels = {
  default: '默认排序 ↕',
  asc: '价格升序 ↑',
  desc: '价格降序 ↓'
}

// 搜索、分类及排序组合
const filteredList = computed<Goods[]>(() => {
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

  if (sortMode.value === 'asc')
    result.sort((a, b) => a.price - b.price)

  if (sortMode.value === 'desc')
    result.sort((a, b) => b.price - a.price)

  return result
})

// 分批渲染，初始最多20条
const visibleList = computed(() =>
  filteredList.value.slice(0, visibleCount.value)
)

watch([keyword, category, sortMode], () => {
  visibleCount.value = 20
})

function loadMore() {
  if (!loading.value) visibleCount.value += 20
}

function formatPrice(price: number): string {
  return price.toFixed(2)
}

function changeSort() {
  sortMode.value = sortMode.value === 'default'
    ? 'asc'
    : sortMode.value === 'asc' ? 'desc' : 'default'
}

function resetFilter() {
  keyword.value = ''
  category.value = '全部'
  sortMode.value = 'default'
}

// 点击反馈
function onTap(item: Goods) {
  uni.showToast({
    title: `已选择：${item.name}`,
    icon: 'none'
  })
}

// 动态新增并自动刷新
function addGoods() {
  goodsList.value.push({
    id: nextId++,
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

// 长按删除，通过业务ID定位
function deleteGoods(item: Goods) {
  uni.showModal({
    title: '删除商品',
    content: `确定删除${item.name}？`,
    success: res => {
      if (res.confirm) {
        goodsList.value = goodsList.value.filter(
          g => g.id !== item.id
        )
        uni.showToast({
          title: '删除成功',
          icon: 'success'
        })
      }
    }
  })
}

// 模拟异步加载，保留当前数据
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

onMounted(reload)

onUnmounted(() => {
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
</style>
