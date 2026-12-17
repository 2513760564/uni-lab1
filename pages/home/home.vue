<template>
  <view class="page">

    <view class="header">
      <text class="brand">CAMPUSHUB</text>
      <text class="title">你好，欢迎回来！</text>
      <text class="subtitle">让校园生活更加简单、高效</text>
      <text class="tag">智慧校园 · 学习生活</text>
    </view>

	<view class="notice-entry" @tap="openNotice">
	  <view class="notice-icon">讯</view>

	  <view class="notice-info">
	    <text class="notice-title">校园通知</text>
	    <text class="notice-desc">网络通知与本地收藏</text>
	  </view>

	  <text class="notice-arrow">›</text>
	</view>

    <!-- 应用概览 -->
    <view class="stats">
      <view v-for="s in stats" :key="s.label" class="stat">
        <text class="number">{{ s.value }}</text>
        <text class="muted">{{ s.label }}</text>
      </view>
    </view>

    <text class="section-title">校园服务</text>

    <!-- 功能入口 -->
    <view class="grid">
      <view v-for="item in services" :key="item.id"
        class="card" @click="openPage(item.path)">

        <view class="icon"
          :style="{backgroundColor:item.bg,color:item.color}">
          {{ item.icon }}
        </view>

        <text class="card-title">{{ item.name }}</text>
        <text class="description">{{ item.desc }}</text>
        <text class="link">进入模块 ›</text>
      </view>
    </view>

    <text class="section-title">开发与学习</text>

    <!-- 保留实验一 -->
    <view class="lab-card"
      @click="openPage('/pages/index/index')">

      <view class="lab-icon">{{ codeIcon }}</view>

      <view class="lab-info">
        <text class="card-title">环境与交互测试</text>
        <text class="description">
          实验01 · 响应式数据验证
        </text>
      </view>

      <text class="arrow">›</text>
    </view>

    <text class="footer">
      CampusHub · Vue3 + TypeScript
    </text>

  </view>
</template>

<script setup lang="ts">

function openNotice() {
  const stack = getCurrentPages()
  if (stack.length > 1 && stack[stack.length - 2].route === 'pages/notice/notice') {
    uni.navigateBack()
  } else {
    uni.navigateTo({ url: '/pages/notice/notice' })
  }
}	

interface Service {
  id: number
  name: string
  desc: string
  icon: string
  color: string
  bg: string
  path: string
}

const stats = [
  { value: '04', label: '学习模块' },
  { value: '02', label: '目标平台' },
  { value: '01', label: '统一应用' }
]

const services: Service[] = [
  {
    id: 1,
    name: '校园商品',
    desc: '浏览、搜索校园好物',
    icon: '购',
    color: '#1F3A8C',
    bg: '#E4EDFF',
    path: '/pages/goods/goods'
  },
  {
    id: 3,
    name: '校园待办',
    desc: '添加、完成与管理学习任务',
    icon: '待',
    color: '#7855cb',
    bg: '#eee9ff',
    path: '/pages/todo/todo'
  },
  {
    id: 2,
    name: '个人中心',
    desc: '管理个人资料与标签',
    icon: '我',
    color: '#078B55',
    bg: '#DEF3E9',
    path: '/pages/profile/profile'
  }
]
 const codeIcon = '</>'
// 统一页面跳转
function openPage(path: string) {
  uni.navigateTo({
    url: path,
    fail: () => {
      uni.showToast({
        title: '页面打开失败，请检查路由',
        icon: 'none'
      })
    }
  })
}

</script>

<style scoped>
.page {
  min-height: 100vh;
  max-width: 720px;
  margin: 0 auto;
  padding: 28rpx;
  box-sizing: border-box;
  background: #f2f4f8;
}

.header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 40rpx 32rpx;
  background: linear-gradient(135deg,#1f3a8c,#07a35a);
  color: white;
  border-radius: 28rpx;
}

.brand {
  font-size: 22rpx;
  letter-spacing: 4rpx;
  opacity: .9;
}

.title {
  font-size: 44rpx;
  font-weight: bold;
  margin: 24rpx 0 14rpx;
}

.subtitle {
  font-size: 27rpx;
  opacity: .9;
}

.tag {
  margin-top: 24rpx;
  padding: 12rpx 24rpx;
  border-radius: 30rpx;
  background: rgba(255,255,255,.18);
  font-size: 23rpx;
}

.stats {
  display: flex;
  margin-top: 24rpx;
  padding: 28rpx 0;
  background: white;
  border-radius: 22rpx;
}

.stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.number {
  color: #1f3a8c;
  font-size: 40rpx;
  font-weight: bold;
}

.muted {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #8492a6;
}

.section-title {
  display: block;
  margin: 36rpx 0 20rpx;
  font-size: 32rpx;
  font-weight: bold;
  color: #172033;
}

.grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.card {
  width: 48%;
  margin-bottom: 18rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 28rpx;
  background: white;
  border-radius: 24rpx;
  box-shadow: 0 6rpx 20rpx rgba(31,58,140,.05);
}

.icon, .lab-icon {
  width: 84rpx;
  height: 84rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  font-weight: bold;
  border-radius: 20rpx;
}

.card-title {
  display: block;
  color: #172033;
  font-weight: bold;
  font-size: 30rpx;
  margin-top: 20rpx;
}

.description {
  display: block;
  color: #8492a6;
  font-size: 23rpx;
  margin-top: 12rpx;
}

.link {
  color: #1f3a8c;
  margin-top: 24rpx;
  font-size: 24rpx;
}

.lab-card {
  display: flex;
  align-items: center;
  padding: 28rpx;
  background: white;
  border-radius: 24rpx;
}

.lab-icon {
  background: #eee9ff;
  color: #7855cb;
  flex-shrink: 0;
}

.lab-info {
  flex: 1;
  min-width: 0;
  margin-left: 24rpx;
}

.lab-info .card-title {
  margin-top: 0;
}

.arrow {
  color: #94a3b8;
  font-size: 40rpx;
}

.footer {
  display: block;
  text-align: center;
  font-size: 23rpx;
  color: #94a3b8;
  margin-top: 48rpx;
}

.notice-entry {
  display: flex;
  flex-direction: row;
  align-items: center;
  background: #fff;
  padding: 28rpx;
  border-radius: 24rpx;
  margin-top: 20rpx;
  box-sizing: border-box;
}

.notice-icon {
  width: 86rpx;
  height: 86rpx;
  background: #d9eee8;
  color: #07884c;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 20rpx;
  font-size: 36rpx;
  font-weight: bold;
  margin-right: 24rpx;
  flex-shrink: 0;
}

.notice-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.notice-arrow {
  color: #94a3b8;
  font-size: 36rpx;
  margin-left: 16rpx;
}

.notice-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #222a35;
}

.notice-desc {
  font-size: 24rpx;
  color: #94a3b8;
  margin-top: 12rpx;
}
</style>
