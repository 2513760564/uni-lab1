<template>
  <view class="state">
    <view v-if="kind === 'loading'" class="spinner" />
    <text v-else class="symbol">{{ kind === 'error' ? '!' : '∅' }}</text>
    <text class="title">{{ title }}</text>
    <text v-if="message" class="message">{{ message }}</text>
    <button v-if="action && kind !== 'loading'" class="btn" @tap="$emit('retry')">{{ action }}</button>
  </view>
</template>
<script setup lang="ts">
defineProps<{ kind:'loading'|'empty'|'error'; title:string; message?:string; action?:string }>()
defineEmits<{ (e:'retry'):void }>()
</script>
<style scoped>
.state { min-height:420rpx; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:24rpx; box-sizing:border-box; }
.symbol { font-size:86rpx; color:#94a3b8; }.title { font-size:32rpx; font-weight:700; color:#334155; margin:20rpx 0; }.message { font-size:26rpx; color:#64748b; }
.btn { margin-top:24rpx; background:#1f3a8c; color:white; font-size:27rpx; border-radius:14rpx; }
.spinner { width:54rpx; height:54rpx; border:7rpx solid #dfe4ee; border-top-color:#1f3a8c; border-radius:50%; animation:spin 1s linear infinite; }
@keyframes spin { to { transform:rotate(360deg); } }
</style>
