
<template>
  <view class="content">
    <image class="logo" src="/static/logo.png"></image>

    <text class="title">{{ message }}</text>
    <text class="subtitle">UniApp · Vue 3 · TypeScript</text>
    <text class="description">实验01：移动开发环境搭建与端实现</text>

    <view class="card">
      <text class="label">响应式数据绑定测试</text>
      <text class="count">{{ count }}</text>

      <button class="primary-btn" @click="increase">
        点击测试
      </button>

      <button class="reset-btn" @click="reset">
        重置状态
      </button>
    </view>

    <text class="footer">uni-lab1 | Mobile Application Development</text>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// 定义响应式状态
const message = ref<string>('Hello World!')
const count = ref<number>(0)

// 点击事件
function increase(): void {
  count.value++
  message.value = 'Hello UniApp!'
}

// 重置状态
function reset(): void {
  count.value = 0
  message.value = 'Hello World!'
}
</script>

<style scoped>
.content {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 60rpx 36rpx;
  background-color: #f4f7fb;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.logo {
  width: 150rpx;
  height: 150rpx;
  margin-top: 50rpx;
  margin-bottom: 36rpx;
}

.title {
  font-size: 56rpx;
  font-weight: bold;
  color: #182b49;
}

.subtitle {
  font-size: 28rpx;
  color: #16a36a;
  margin-top: 18rpx;
}

.description {
  font-size: 25rpx;
  color: #64748b;
  margin-top: 20rpx;
  text-align: center;
}

.card {
  width: 100%;
  box-sizing: border-box;
  background-color: #ffffff;
  border-radius: 28rpx;
  padding: 40rpx;
  margin-top: 50rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.05);
}

.label {
  font-size: 28rpx;
  color: #64748b;
}

.count {
  font-size: 80rpx;
  font-weight: bold;
  color: #16a36a;
  margin: 30rpx 0;
}

.primary-btn {
  width: 100%;
  background-color: #16a36a;
  color: #ffffff;
  border-radius: 16rpx;
  font-size: 30rpx;
}

.reset-btn {
  width: 100%;
  background-color: #edf2f7;
  color: #334155;
  border-radius: 16rpx;
  font-size: 28rpx;
  margin-top: 20rpx;
}

button::after {
  border: none;
}

.footer {
  font-size: 21rpx;
  color: #94a3b8;
  margin-top: 60rpx;
  text-align: center;
}
</style>
