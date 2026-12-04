<template>
  <view class="page">

    <!-- 加载状态 -->
    <view v-if="loading" class="empty">
      <text>正在加载商品详情...</text>
    </view>

    <!-- 正常商品详情 -->
    <view v-else-if="goods">

      <view class="header">
        <text class="brand">CAMPUSHUB / LAB 04</text>

        <view class="thumb"
          :style="{ backgroundColor: goods.color }">
          {{ thumbText }}
        </view>

        <text class="title">{{ goods.name }}</text>
        <text class="meta">
          {{ goods.category }} · 编号 {{ goods.id }}
        </text>
      </view>

      <view class="card">
        <text class="label">商品价格</text>
        <text class="price">¥{{ priceText }}</text>
      </view>

      <view class="card">
        <text class="section-title">商品介绍</text>
        <text class="desc">
          {{ goods.desc || '该商品暂无详细介绍。' }}
        </text>
        <text class="note">CampusHub · 模拟商品数据</text>
      </view>

      <view class="card">
        <text class="section-title">商品信息</text>

        <view class="info-row">
          <text>商品编号</text>
          <text>{{ goods.id }}</text>
        </view>

        <view class="info-row">
          <text>商品分类</text>
          <text>{{ goods.category }}</text>
        </view>

        <view class="info-row">
          <text>收藏状态</text>
          <text>{{ favoriteText }}</text>
        </view>
      </view>

      <!-- 收藏及页面返回 -->
      <button class="primary" @tap="toggleFavorite">
        {{ favoriteButtonText }}
      </button>

      <button class="success" @tap="backWithResult">
        返回并带回结果
      </button>

      <button class="secondary" @tap="goBack">
        普通返回
      </button>

    </view>

    <!-- 参数异常或商品不存在 -->
    <view v-else class="empty">
      <text class="empty-icon">∅</text>
      <text class="section-title">未找到该商品</text>
      <text class="desc">{{ errorMessage }}</text>

      <button class="primary" @tap="loadGoods">
        重新加载
      </button>

      <button class="secondary" @tap="goBack">
        返回商品列表
      </button>
    </view>

    <text class="footer">
      CampusHub · 交互事件与页面导航
    </text>

  </view>
</template>

<script setup lang="ts">
import { saveGoodsFavorite } from '@/common/storage'
import {
  ref,
  computed,
  getCurrentInstance
} from 'vue'

import {
  onLoad,
  onUnload
} from '@dcloudio/uni-app'

import {
  findGoodsById,
  lastGoodsAction,
  type Goods
} from '@/common/goods'

const id = ref(0)
const goods = ref<Goods>()
const loading = ref(true)
const errorMessage = ref('')
const action = ref('')

const instance = getCurrentInstance()

let timer: ReturnType<typeof setTimeout> | undefined

// 提前计算模板显示内容，兼顾小程序
const thumbText = computed(() =>
  goods.value?.name.charAt(0) || ''
)

const priceText = computed(() =>
  goods.value?.price.toFixed(2) || '0.00'
)

const favoriteText = computed(() =>
  goods.value?.favorite ? '已收藏' : '未收藏'
)

const favoriteButtonText = computed(() =>
  goods.value?.favorite ? '★ 取消收藏' : '☆ 收藏商品'
)

// 接收 URL 参数并校验
onLoad(options => {
  id.value = Number(options?.id || 0)
  loadGoods()
})

// 模拟异步读取商品详情
function loadGoods() {
  if (timer !== undefined) clearTimeout(timer)

  loading.value = true
  goods.value = undefined

  timer = setTimeout(() => {
    if (!Number.isInteger(id.value) || id.value <= 0) {
      errorMessage.value = '商品 ID 缺失或格式错误'
    } else {
      goods.value = findGoodsById(id.value)

      if (!goods.value) {
        errorMessage.value = `商品 ID ${id.value} 不存在`
      }
    }

    loading.value = false
  }, 600)
}

// 更新共享商品的收藏状态
function toggleFavorite() {
  if (!goods.value) return

  goods.value.favorite = !goods.value.favorite
  saveGoodsFavorite(
    goods.value.id,
    Boolean(goods.value.favorite)
  )

  action.value = goods.value.favorite
    ? '已收藏：' + goods.value.name
    : '已取消收藏：' + goods.value.name

  lastGoodsAction.value = action.value

  uni.showToast({
    title: goods.value.favorite ? '收藏成功' : '已取消收藏',
    icon: 'none'
  })
}

// 回传操作结果
function backWithResult() {
  if (!goods.value) return

  const result = action.value ||
    '已查看：' + goods.value.name

  lastGoodsAction.value = result

  const vm = instance?.proxy as any
  const pages = getCurrentPages()
  const current = pages[pages.length - 1] as any

  const channel =
    vm?.getOpenerEventChannel?.() ||
    current?.getOpenerEventChannel?.()

  channel?.emit?.('fromDetail', {
    id: id.value,
    action: result
  })

  goBack()
}

// 普通返回，兼顾直接打开详情页的情况
function goBack() {
  if (getCurrentPages().length > 1) {
    uni.navigateBack({ delta: 1 })
  } else {
    uni.reLaunch({
      url: '/pages/goods/goods'
    })
  }
}

onUnload(() => {
  if (timer !== undefined) clearTimeout(timer)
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
  align-items: center;
  padding: 40rpx 28rpx;
  border-radius: 26rpx;
  background: linear-gradient(135deg, #1f3a8c, #07a35a);
  color: white;
}

.brand {
  align-self: flex-start;
  font-size: 22rpx;
  letter-spacing: 2rpx;
}

.thumb {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 160rpx;
  height: 160rpx;
  border: 2rpx solid rgba(255,255,255,.5);
  border-radius: 30rpx;
  margin: 30rpx 0;
  font-size: 70rpx;
  font-weight: bold;
}

.title {
  font-size: 42rpx;
  font-weight: bold;
}

.meta {
  margin-top: 16rpx;
  font-size: 25rpx;
  color: #e2e8f0;
}

.card {
  display: flex;
  flex-direction: column;
  margin-top: 24rpx;
  padding: 30rpx;
  border-radius: 20rpx;
  background: white;
  box-shadow: 0 6rpx 20rpx rgba(31,58,140,.05);
}

.label, .note {
  font-size: 24rpx;
  color: #94a3b8;
}

.price {
  margin-top: 12rpx;
  font-size: 54rpx;
  font-weight: bold;
  color: #d0322b;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #1e293b;
}

.desc {
  margin: 20rpx 0;
  font-size: 28rpx;
  color: #64748b;
  line-height: 1.8;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 22rpx 0;
  border-bottom: 1rpx solid #eef0f4;
  font-size: 27rpx;
  color: #64748b;
}

.primary, .success, .secondary {
  margin-top: 22rpx;
  border-radius: 16rpx;
  font-size: 29rpx;
}

.primary {
  background: #1f3a8c;
  color: white;
}

.success {
  background: #078b55;
  color: white;
}

.secondary {
  background: white;
  color: #1f3a8c;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 100rpx 24rpx;
  text-align: center;
  color: #64748b;
}

.empty button {
  width: 100%;
}

.empty-icon {
  font-size: 100rpx;
  color: #94a3b8;
  margin-bottom: 30rpx;
}

.footer {
  display: block;
  text-align: center;
  padding: 36rpx 0;
  color: #94a3b8;
  font-size: 23rpx;
}
</style>