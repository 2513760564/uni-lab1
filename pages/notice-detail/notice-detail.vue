<template>
  <view class="page">
    <view class="hero"><text class="brand">CAMPUSHUB / LAB 07</text><text class="heading">通知详情</text><text class="subtitle">路由传参 · 全局收藏</text></view>
    <StateView v-if="status==='loading'" kind="loading" title="正在加载通知详情" />
    <StateView v-else-if="status==='error'" kind="error" title="加载失败" :message="error" action="重新加载" @retry="load" />
    <StateView v-else-if="!detail" kind="empty" title="未找到该通知" message="通知编号无效或内容不存在" action="返回列表" @retry="goBack" />
    <view v-else class="content">
      <text class="meta">通知编号 {{ detail.id }} · 教学数据</text><text class="title">{{ detail.title }}</text><text class="body">{{ detail.body }}</text>
      <button class="btn" @tap="noticeStore.toggleFavorite(detail.id)">{{ noticeStore.shared.favIds.includes(detail.id) ? '★ 取消收藏' : '☆ 收藏通知' }}</button>
    </view>
    <button class="secondary" @tap="goBack">返回上一页</button>
  </view>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { onLoad,onUnload } from '@dcloudio/uni-app'
import StateView from '@/components/StateView.vue'
import { fetchNoticeById,type Notice } from '@/services/notice'
import { noticeStore } from '@/stores/notice'
const detail=ref<Notice|null>(null), status=ref<'loading'|'success'|'error'>('loading'), error=ref('')
let id=0, version=0
async function load(){
  const current=++version; status.value='loading'; detail.value=null; error.value=''
  try { const result=await fetchNoticeById(id); if(current!==version)return; detail.value=result; status.value='success' }
  catch(err:unknown){ if(current!==version)return; error.value=(err as {message?:string})?.message||'请求失败'; status.value='error' }
}
function goBack(){uni.navigateBack({fail:()=>uni.reLaunch({url:'/pages/notice/notice'})})}
onLoad(options=>{ id=Number(options?.id); noticeStore.restoreFavorites(); load() })
onUnload(()=>{version++})
</script>
<style scoped>

.page { min-height:100vh; max-width:720px; margin:0 auto; padding:24rpx; box-sizing:border-box; background:#f2f4f8; color:#172033; }
.hero { background:linear-gradient(135deg,#1f3a8c,#07a35a); color:#fff; border-radius:24rpx; padding:32rpx; display:flex; flex-direction:column; margin-bottom:22rpx; }
.brand { font-size:22rpx; letter-spacing:2rpx; }.heading { font-size:42rpx; font-weight:700; margin:16rpx 0; }.subtitle { font-size:26rpx; }
.nav,.tools,.summary { display:flex; align-items:center; justify-content:space-between; margin-bottom:18rpx; }
.nav { background:white; border-radius:16rpx; padding:22rpx 16rpx; font-size:25rpx; color:#1f3a8c; }
.tools { background:white; border-radius:16rpx; padding:20rpx 14rpx; font-size:24rpx; color:#1f3a8c; }
.summary { font-size:25rpx; color:#64748b; }.link { color:#1f3a8c; }.footer,.more { display:block; text-align:center; color:#64748b; font-size:24rpx; padding:24rpx 0; }

.content { display:flex; flex-direction:column; background:#fff; padding:30rpx; border-radius:20rpx; }.meta { color:#64748b; font-size:24rpx; }.title { font-size:36rpx; font-weight:700; margin:24rpx 0; word-break:break-word; }.body { color:#334155; font-size:29rpx; line-height:1.8; white-space:pre-wrap; word-break:break-word; }.btn,.secondary { margin-top:26rpx; font-size:28rpx; border-radius:14rpx; }.btn { background:#1f3a8c; color:white; }.secondary { background:white; color:#1f3a8c; }
</style>
