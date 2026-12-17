<template>
  <view class="card" @tap="$emit('open', notice.id)">
    <text class="meta">NOTICE / {{ notice.id }}</text>
    <text class="title">{{ notice.title }}</text>
    <text class="body">{{ notice.body }}</text>
    <view class="actions"><text class="open">查看详情 ›</text><text class="fav" @tap.stop="$emit('favorite', notice.id)">{{ favorite ? '★ 已收藏' : '☆ 收藏' }}</text></view>
  </view>
</template>
<script setup lang="ts">
import type { Notice } from '@/services/notice'
defineProps<{ notice: Notice; favorite: boolean }>()
defineEmits<{ (e:'open', id:number):void; (e:'favorite', id:number):void }>()
</script>
<style scoped>
.card { background:#fff; border-radius:20rpx; padding:28rpx; margin-bottom:20rpx; display:flex; flex-direction:column; }
.meta { font-size:22rpx; color:#64748b; }
.title { font-size:30rpx; font-weight:700; color:#172033; margin:14rpx 0; word-break:break-word; }
.body { color:#64748b; font-size:26rpx; line-height:1.6; white-space:pre-wrap; word-break:break-word; }
.actions { display:flex; justify-content:space-between; margin-top:22rpx; font-size:26rpx; }
.open { color:#1f3a8c; }.fav { color:#078b55; }
</style>
