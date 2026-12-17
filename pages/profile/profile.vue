<template>
  <view class="profile-shell">

      <!-- 第一部分：头部资料区，纵向布局 -->
      <view class="header">
        <view class="brand">
          <image
            class="brand-logo"
            src="/static/logo.png"
            mode="aspectFit"
          ></image>

          <text class="brand-text">
            CAMPUSHUB / LAB 02
          </text>
        </view>

        <!-- 圆形首字头像 -->
        <view class="avatar">
          <text class="avatar-text">
            {{ nickname.charAt(0) }}
          </text>
        </view>

        <text class="nickname">{{ nickname }}</text>

        <text class="subtitle">
          {{ major || '移动应用开发 · 学习成长' }}
        </text>

        <!-- 标签区：横向布局，支持自动换行 -->
        <view class="tags">
          <text
            class="tag"
            v-for="tag in tags"
            :key="tag"
            @click="removeTag(tag)"
          >
            {{ tag }} ×
          </text>

          <text
            v-if="tags.length === 0"
            class="empty-tag"
          >
            暂无个人标签
          </text>
        </view>
      </view>

      <!-- 第二部分：三列数据概览 -->
      <view class="stats">
        <view
          class="stat"
          v-for="item in stats"
          :key="item.label"
        >
          <text class="stat-num">
            {{ item.value }}
          </text>

          <text class="stat-label">
            {{ item.label }}
          </text>
        </view>
      </view>

      <!-- 第三部分：标签管理，提高任务 -->
      <view class="tag-card">
        <text class="section-title">个人标签</text>

        <text class="section-description">
          自定义学习方向与个人兴趣
        </text>

        <view class="input-row">
          <input
            class="tag-input"
            v-model="newTag"
            placeholder="请输入新标签"
            maxlength="10"
            confirm-type="done"
            @confirm="addTag"
          />

          <button
            class="add-button"
            @click="addTag"
          >
            添加
          </button>
        </view>

        <text class="hint">
          点击上方已有标签即可删除，最多6个标签
        </text>
      </view>

	  <view class="local-profile-entry"
	    @tap="openLocalProfile">
	    <view class="local-profile-icon">我</view>

	    <view class="local-profile-info">
	      <text class="local-profile-title">本地用户资料</text>
	      <text class="local-profile-desc">
	        编辑昵称、专业与本地存储信息
	      </text>
	    </view>

	    <text class="local-profile-arrow">›</text>
	  </view>

      <view class="tag-card">
        <text class="section-title">综合项目 · 我的</text>
        <text class="section-description">已收藏 {{ noticeStore.shared.favIds.length }} 条通知</text>
        <button class="project-btn" @tap="openFavorites">查看我的收藏</button>
        <button class="project-btn" @tap="clearCache">清除通知缓存</button>
        <button class="project-btn" @tap="resetProfile">重置本地用户资料</button>
        <text class="hint">缓存仅指内存中的通知列表；重置资料不删除收藏或待办。</text>
      </view>
      <!-- 第四部分：功能菜单，自定义组件 -->
      <view class="menu">
        <text class="section-title">学习服务</text>

        <MenuItem
          v-for="(item, index) in menus"
          :key="item.id"
          :text="item.text"
          :last="index === menus.length - 1"
          @select="handleMenu"
        />
      </view>

      <view class="footer">
        <text class="footer-title">
          CampusHub · 校园助手
        </text>

        <text class="footer-text">
          UniApp · Vue 3 · TypeScript
        </text>

        <text class="footer-text">
          实验02：移动端UI布局与基础组件
        </text>

        <text class="footer-text">
          学习概览为实验示例数据
        </text>
      </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getLocalUser, clearLocalUser } from '@/common/storage'
import { noticeStore } from '@/stores/notice'
import MenuItem from '../../components/MenuItem.vue'

// 一、响应式个人信息
const nickname = ref<string>('访客')
const major = ref('')
function restoreProfile() {
  try { const user=getLocalUser(); nickname.value=user.nickname||'访客'; major.value=user.major }
  catch { uni.showToast({title:'资料读取失败',icon:'none'}) }
}
onShow(()=>{restoreProfile();noticeStore.restoreFavorites()})
function openFavorites(){uni.navigateTo({url:'/pages/favorites/favorites'})}
function clearCache(){noticeStore.clearNoticeCache();uni.showToast({title:'通知缓存已清除',icon:'none'})}
function resetProfile(){uni.showModal({title:'重置资料',content:'仅清除本地昵称和专业，确定吗？',success(res){if(!res.confirm)return;try{clearLocalUser();restoreProfile();uni.showToast({title:'已重置',icon:'none'})}catch{uni.showToast({title:'重置失败',icon:'none'})}}})}

const tags = ref<string[]>([
  'UniApp 达人',
  '前端工程师'
])

const newTag = ref<string>('')

// 二、定义数据概览类型
interface StatItem {
  label: string
  value: string
}

const stats = ref<StatItem[]>([
  { label: '学习时长', value: '128h' },
  { label: '完成实验', value: '7' },
  { label: '获得勋章', value: '12' }
])

// 三、定义功能菜单类型
interface MenuData {
  id: number
  text: string
}

const menus = ref<MenuData[]>([
  { id: 1, text: '我的课程' },
  { id: 2, text: '学习进度' },
  { id: 3, text: '成就勋章' },
  { id: 4, text: '消息通知' },
  { id: 5, text: '设置' }
])

// 四、添加标签
function addTag(): void {
  const value = newTag.value.trim()

  if (!value) {
    uni.showToast({
      title: '请输入标签内容',
      icon: 'none'
    })
    return
  }

  if (tags.value.includes(value)) {
    uni.showToast({
      title: '该标签已存在',
      icon: 'none'
    })
    return
  }

  if (tags.value.length >= 6) {
    uni.showToast({
      title: '最多添加6个标签',
      icon: 'none'
    })
    return
  }

  tags.value.push(value)
  newTag.value = ''

  uni.showToast({
    title: '添加成功',
    icon: 'success'
  })
}

function openLocalProfile() {
  uni.navigateTo({
    url: '/pages/local-profile/local-profile',
    fail(err) {
      console.error('页面跳转失败：', err)
      uni.showToast({
        title: '页面跳转失败，请检查路由配置',
        icon: 'none'
      })
    }
  })
}

// 五、删除标签
function removeTag(tag: string): void {
  tags.value = tags.value.filter(
    item => item !== tag
  )

  uni.showToast({
    title: '标签已删除',
    icon: 'none'
  })
}

// 六、接收子组件传递的点击事件
function handleMenu(text: string): void {
  uni.showToast({
    title: '点击了：' + text,
    icon: 'none'
  })
}
</script>

<style scoped>
.profile-shell { max-width:720px; min-height:100vh; margin:0 auto; background:#f2f4f8; padding-bottom:24rpx; box-sizing:border-box; }
.project-btn { width:100%; margin-top:16rpx; color:#1f3a8c; font-size:26rpx; background:#edf2fa; }
/* 页面整体：纵向弹性布局 */
.page {
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  box-sizing: border-box;
  min-height: 100vh;
  background-color: #f2f4f8;
  display: flex;
  flex-direction: column;
  align-items: center;

}

.container {
  width: 100%;
  max-width: 640px;
  box-sizing: border-box;
  padding-bottom: 40rpx;
}

/* 第一部分：头部资料区 */
.header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32rpx 36rpx 74rpx;
  background: linear-gradient(
    135deg,
    #1f3a8c 0%,
    #07a35a 100%
  );
}

.brand {
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-bottom: 30rpx;
}

.brand-logo {
  width: 32rpx;
  height: 32rpx;
  margin-right: 12rpx;
}

.brand-text {
  font-size: 20rpx;
  color: #ffffff;
  letter-spacing: 2rpx;
}

.avatar {
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.22);
  border: 3rpx solid rgba(255, 255, 255, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 22rpx;
}

.avatar-text {
  font-size: 60rpx;
  color: #ffffff;
  font-weight: bold;
}

.nickname {
  font-size: 40rpx;
  color: #ffffff;
  font-weight: bold;
  margin-bottom: 12rpx;
}

.subtitle {
  font-size: 24rpx;
  color: #e1e9f3;
  margin-bottom: 22rpx;
}

/* 标签横向排列，空间不足时自动换行 */
.tags {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: center;
}

.tag {
  font-size: 23rpx;
  color: #ffffff;
  background-color: rgba(255, 255, 255, 0.22);
  padding: 10rpx 22rpx;
  border-radius: 28rpx;
  margin: 6rpx;
}

.empty-tag {
  color: #ffffff;
  font-size: 23rpx;
}

/* 第二部分：统计卡片 */
.stats {
  display: flex;
  flex-direction: row;
  margin: -34rpx 24rpx 0;
  background-color: #ffffff;
  border-radius: 24rpx;
  box-shadow: 0 8rpx 28rpx rgba(31, 58, 140, 0.1);
}

/* flex: 1 使三个统计项等宽 */
.stat {
  flex: 1;
  min-width: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32rpx 8rpx;
}

.stat-num {
  font-size: 40rpx;
  font-weight: bold;
  color: #1f3a8c;
}

.stat-label {
  font-size: 24rpx;
  color: #8490a1;
  margin-top: 10rpx;
  text-align: center;
}

/* 第三部分：标签管理卡片 */
.tag-card {
  margin: 24rpx;
  padding: 28rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4rpx 20rpx rgba(31, 58, 140, 0.04);
}

.section-title {
  display: block;
  font-size: 30rpx;
  color: #26334a;
  font-weight: bold;
  margin-bottom: 12rpx;
}

.section-description {
  color: #8490a1;
  font-size: 24rpx;
  margin-bottom: 24rpx;
}

.input-row {
  display: flex;
  flex-direction: row;
  align-items: center;
}

/* 输入框自动占据剩余空间 */
.tag-input {
  flex: 1;
  min-width: 0;
  height: 76rpx;
  box-sizing: border-box;
  padding: 0 20rpx;
  border: 1rpx solid #dbe2eb;
  border-radius: 14rpx;
  font-size: 26rpx;
  color: #26334a;
  background-color: #f8fafc;
}

.add-button {
  flex-shrink: 0;
  height: 76rpx;
  line-height: 76rpx;
  padding: 0 28rpx;
  margin: 0 0 0 16rpx;
  border-radius: 14rpx;
  background-color: #1f3a8c;
  color: #ffffff;
  font-size: 26rpx;
}

.add-button::after {
  border: none;
}

.hint {
  color: #94a3b8;
  font-size: 22rpx;
  margin-top: 18rpx;
}

/* 第四部分：功能菜单卡片 */
.menu {
  margin: 24rpx;
  padding: 28rpx 30rpx 4rpx;
  background-color: #ffffff;
  border-radius: 24rpx;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4rpx 20rpx rgba(31, 58, 140, 0.04);
}

/* 页脚 */
.footer {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 26rpx 20rpx;
}

.footer-title {
  font-size: 26rpx;
  font-weight: bold;
  color: #64748b;
  margin-bottom: 12rpx;
}

.footer-text {
  font-size: 21rpx;
  color: #94a3b8;
  margin-top: 8rpx;
  text-align: center;
}

/* 挑战任务：超窄屏幕下自动切换为两行 */
@media screen and (max-width: 340px) {
  .stats {
    flex-wrap: wrap;
  }

  .stat {
    flex: 0 0 50%;
  }



  .stat:last-child {
    flex: 0 0 100%;
    border-top: 1rpx solid #eef0f4;
  }

  .tag-card {
    padding: 22rpx;
  }

  .tag-input {
    padding: 0 12rpx;
  }

  .add-button {
    padding: 0 20rpx;
    margin-left: 12rpx;
  }
}

.local-profile-entry {
  display: flex;
  align-items: center;
  background: #ffffff;
  padding: 28rpx;
  margin: 24rpx 0;
  border-radius: 20rpx;
  box-sizing: border-box;
}

.local-profile-icon {
  width: 80rpx;
  height: 80rpx;
  flex-shrink: 0;
  background: #d9eee8;
  color: #07884c;
  border-radius: 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: bold;
  margin-right: 24rpx;
}

.local-profile-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.local-profile-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #222a35;
}

.local-profile-desc {
  font-size: 24rpx;
  color: #94a3b8;
  margin-top: 10rpx;
}

.local-profile-arrow {
  font-size: 36rpx;
  color: #94a3b8;
}

</style>
