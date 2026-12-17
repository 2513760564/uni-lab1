<template>
  <view class="page">
    <view class="hero"><text class="brand">CAMPUSHUB / LAB 07</text><text class="heading">校园通知</text><text class="subtitle">通知列表 · 详情 · 收藏</text></view>
    <view class="nav"><text @tap="open('/pages/home/home')">原功能首页</text><text @tap="open('/pages/favorites/favorites')">我的收藏 ({{ noticeStore.shared.favIds.length }})</text><text @tap="open('/pages/profile/profile')">我的 ›</text></view>
    <view class="tools"><text @tap="load('normal')">正常请求</text><text @tap="load('empty')">空态测试</text><text @tap="load('error')">异常测试</text></view>
    <StateView v-if="feed.status === 'loading' || feed.status === 'idle'" kind="loading" title="正在加载校园通知" />
    <StateView v-else-if="feed.status === 'error'" kind="error" title="加载失败" :message="feed.error" action="重新加载" @retry="load('normal')" />
    <StateView v-else-if="feed.items.length === 0" kind="empty" title="暂无通知" message="当前请求没有返回数据" action="正常请求" @retry="load('normal')" />
    <view v-else>
      <view class="summary"><text>已显示 {{ feed.items.length }} 条通知</text><text class="link" @tap="load('normal')">刷新数据</text></view>
      <NoticeCard v-for="item in feed.items" :key="item.id" :notice="item" :favorite="noticeStore.shared.favIds.includes(item.id)" @open="openDetail" @favorite="noticeStore.toggleFavorite" />
      <text class="more" v-if="feed.more" @tap="noticeStore.loadMore">{{ feed.busy ? '正在加载更多…' : '加载更多' }}</text><text class="more" v-else>已显示全部当前结果</text>
    </view>
    <text class="footer">JSONPlaceholder 教学接口 · 非真实校园公告</text>
  </view>
</template>
<script setup lang="ts">
import { onLoad,onShow,onPullDownRefresh,onReachBottom } from '@dcloudio/uni-app'
import NoticeCard from '@/components/NoticeCard.vue'
import StateView from '@/components/StateView.vue'
import { noticeStore } from '@/stores/notice'
import type { TestMode } from '@/services/notice'
const feed = noticeStore.feed
function open(url:string) { uni.navigateTo({url,fail:()=>uni.showToast({title:'页面打开失败',icon:'none'})}) }
function openDetail(id:number) { open('/pages/notice-detail/notice-detail?id='+id) }
function load(mode:TestMode='normal') { return noticeStore.loadFeed(mode) }
onLoad(()=>{ noticeStore.restoreFavorites(); if(feed.status==='idle') load() })
onShow(()=>{ noticeStore.restoreFavorites(); if(feed.status==='idle') load() })
onPullDownRefresh(async()=>{try{await load()}finally{uni.stopPullDownRefresh()}})
onReachBottom(()=>{noticeStore.loadMore()})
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
