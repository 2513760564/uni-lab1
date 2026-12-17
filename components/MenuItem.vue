
<template>
  <view
    class="menu-item"
    :class="{ 'no-border': last }"
    hover-class="menu-hover"
    @click="handleClick"
  >
    <view class="menu-dot"></view>

    <text class="menu-text">{{ text }}</text>

    <text class="menu-arrow">›</text>
  </view>
</template>

<script setup lang="ts">
const props = defineProps<{
  text: string
  last?: boolean
}>()

const emit = defineEmits<{
  (e: 'select', text: string): void
}>()

function handleClick(): void {
  emit('select', props.text)
}
</script>

<style scoped>
.menu-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 30rpx 0;
  border-bottom: 1rpx solid #eef0f4;
}

.menu-item.no-border {
  border-bottom: none;
}

.menu-dot {
  width: 18rpx;
  height: 18rpx;
  border-radius: 50%;
  background-color: #1f3a8c;
  margin-right: 24rpx;
  flex-shrink: 0;
}

/* 文字占据剩余空间，使箭头靠右 */
.menu-text {
  flex: 1;
  min-width: 0;
  font-size: 29rpx;
  color: #222a35;
}

.menu-arrow {
  font-size: 40rpx;
  color: #a6b0bf;
  margin-left: 16rpx;
  flex-shrink: 0;
}

.menu-hover {
  background-color: #f5f7fb;
}
</style>
