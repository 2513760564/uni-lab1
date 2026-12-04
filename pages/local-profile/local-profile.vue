<template>
  <view class="page">
    <view class="header">
      <text class="brand">CAMPUSHUB / LAB 05</text>
      <text class="heading">本地用户资料</text>
      <text>个人资料 · KV 持久化</text>
    </view>

    <view class="card">
      <text>用户昵称</text>
      <input v-model="nickname" placeholder="请输入昵称" />

      <text>专业方向</text>
      <input v-model="major" placeholder="请输入专业" />

      <button class="primary" @tap="save">保存资料</button>
      <button @tap="restore">重新读取本地资料</button>
      <button @tap="clear">清除本地资料</button>
    </view>

    <view class="card">
      <text>当前已保存资料</text>
      <text>昵称：{{ saved.nickname || '未设置' }}</text>
      <text>专业：{{ saved.major || '未设置' }}</text>
    </view>

    <text class="footer">仅保存普通资料，不存储密码</text>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  getLocalUser,
  saveLocalUser,
  clearLocalUser
} from '@/common/storage'

const nickname = ref('')
const major = ref('')
const saved = ref(getLocalUser())

function restore() {
  saved.value = getLocalUser()
  nickname.value = saved.value.nickname
  major.value = saved.value.major
}

function save() {
  if (!nickname.value.trim()) {
    uni.showToast({ title: '请输入昵称', icon: 'none' })
    return
  }

  saveLocalUser({
    nickname: nickname.value.trim(),
    major: major.value.trim()
  })

  restore()
  uni.showToast({ title: '资料已保存' })
}

function clear() {
  clearLocalUser()
  restore()
  uni.showToast({ title: '资料已清除', icon: 'none' })
}

onShow(restore)
</script>

<style scoped>
.page {
  min-height: 100vh;
  max-width: 720px;
  margin: 0 auto;
  background: #f2f4f8;
  padding: 24rpx;
  box-sizing: border-box;
}

.header {
  background: linear-gradient(135deg, #1f3a8c, #07a35a);
  color: #fff;
  padding: 36rpx;
  border-radius: 24rpx;
  display: flex;
  flex-direction: column;
}

.brand { font-size: 22rpx; }
.heading { font-size: 40rpx; font-weight: bold; margin: 20rpx 0; }

.card {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-top: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

input {
  padding: 20rpx;
  background: #f2f4f8;
  border-radius: 14rpx;
}

button { width: 100%; font-size: 26rpx; }
.primary { background: #1f3a8c; color: #fff; }
.footer {
  display: block;
  text-align: center;
  color: #94a3b8;
  font-size: 24rpx;
  margin-top: 30rpx;
}
</style>