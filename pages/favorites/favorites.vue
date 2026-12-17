<template>
  <view class="page">
    <view class="hero"><text class="brand">CAMPUSHUB / LAB 07</text><text class="heading">我的收藏</text><text class="subtitle">本地已保存 {{ noticeStore.shared.favIds.length }} 条通知 ID</text></view>
    <StateView v-if="noticeStore.shared.favIds.length === 0" kind="empty" title="暂无收藏通知" message="在通知列表或详情中点击收藏" action="返回" @retry="goBack" />
    <StateView v-else-if="state.status === 'loading' || state.status === 'idle'" kind="loading" title="正在读取收藏通知" />
    <StateView v-else-if="state.status === 'error'" kind="error" title="加载失败" :message="state.error" action="重新加载" @retry="noticeStore.loadFavorites" />
    <StateView v-else-if="items.length === 0" kind="empty" title="暂无可展示的收藏" message="教学接口未返回对应内容" action="刷新" @retry="noticeStore.loadFavorites" />
    <view v-else>
      <view class="summary"><text>显示 {{ items.length }} 条收藏</text><text class="link" @tap="noticeStore.loadFavorites">刷新数据</text></view>
      <NoticeCard v-for="item in items" :key="item.id" :notice="item" :favorite="true" @open="openDetail" @favorite="noticeStore.toggleFavorite" />
    </view>
    <text class="footer">收藏 ID 本地持久化；通知正文需联网获取</text>
  </view>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import NoticeCard from '@/components/NoticeCard.vue'
import StateView from '@/components/StateView.vue'
import { noticeStore } from '@/stores/notice'
const state = noticeStore.favoriteFeed
const items = computed(()=>state.items.filter(item=>noticeStore.shared.favIds.includes(item.id)))
function goBack(){uni.navigateBack({fail:()=>uni.reLaunch({url:'/pages/notice/notice'})})}
function openDetail(id:number){uni.navigateTo({url:'/pages/notice-detail/notice-detail?id='+id})}
onShow(()=>{ noticeStore.restoreFavorites(); if(noticeStore.shared.favIds.length) noticeStore.loadFavorites() })
</script>
<style scoped>

.page { min-height:100vh; max-width:720px; margin:0 auto; padding:24rpx; box-sizing:border-box; background:#f2f4f8; color:#172033; }
.hero { background:linear-gradient(135deg,#1f3a8c,#07a35a); color:#fff; border-radius:24rpx; padding:32rpx; display:flex; flex-direction:column; margin-bottom:22rpx; }
.brand { font-size:22rpx; letter-spacing:2rpx; }.heading { font-size:42rpx; font-weight:700; margin:16rpx 0; }.subtitle { font-size:26rpx; }
.nav,.tools,.summary { display:flex; align-items:center; justify-content:space-between; margin-bottom:18rpx; }
.nav { background:white; border-radius:16rpx; padding:22rpx 16rpx; font-size:25rpx; color:#1f3a8c; }
.tools { background:white; border-radius:16rpx; padding:20rpx 14rpx; font-size:24rpx; color:#1f3a8c; }
.summary { font-size:25rpx; color:#64748b; }.link { color:#1f3a8c; }.footer,.more { display:block; text-align:center; color:#64748b; font-size:24rpx; padding:24rpx 0; }
</style>
