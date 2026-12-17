<template>
  <view class="page">
    <view class="hero">
      <text class="brand">CAMPUSHUB / LAB 07</text>
      <text class="heading">校园待办</text>
      <text class="subtitle">同题异构 · 响应式状态 · 本地存储</text>
      <view class="progress"><view class="fill" :style="{ width: progress + '%' }" /></view>
      <text class="subtitle">任务完成率 {{ progress }}%</text>
    </view>
    <view class="stats">
      <view class="stat"><text class="num">{{ todoList.length }}</text><text>全部任务</text></view>
      <view class="stat"><text class="num">{{ completedCount }}</text><text>已完成</text></view>
      <view class="stat"><text class="num">{{ todoList.length - completedCount }}</text><text>待完成</text></view>
    </view>
    <view class="panel">
      <text class="label">新增待办</text>
      <view class="input-row">
        <input v-model="inputText" class="input" placeholder="例如：复习移动开发" :maxlength="80" confirm-type="done" @confirm="addTodo" />
        <button class="add" @tap="addTodo">添加</button>
      </view>
      <text class="hint">输入任务后点击添加或键盘确认；点击圆圈切换完成状态。</text>
    </view>
    <view class="section"><text>我的任务</text><text class="hint">共 {{ todoList.length }} 条</text></view>
    <view v-if="todoList.length === 0" class="empty">
      <text class="label">暂无待办任务</text><text class="hint">从添加一条学习任务开始。</text>
    </view>
    <view v-for="item in todoList" :key="item.id" class="task">
      <view :class="['check', item.done ? 'checked' : '']" @tap="toggleTodo(item.id)">{{ item.done ? '✓' : '○' }}</view>
      <view class="task-text" @tap="toggleTodo(item.id)">
        <text :class="['task-title', item.done ? 'done' : '']">{{ item.title }}</text>
        <text class="hint">{{ item.done ? '已完成' : '待完成' }}</text>
      </view>
      <button class="remove" @tap.stop="removeTodo(item.id)">删除</button>
    </view>
    <text class="footer">任务保存在当前设备 · 无需网络连接</text>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { readTodos, saveTodos, type Todo } from '@/services/todo'

const todoList = ref<Todo[]>([])
const inputText = ref('')
const completedCount = computed(() => todoList.value.filter(item => item.done).length)
const progress = computed(() => todoList.value.length ? Math.round(completedCount.value * 100 / todoList.value.length) : 0)
let ready = false

function toast(title: string) { uni.showToast({ title, icon: 'none' }) }
onLoad(() => {
  try { todoList.value = readTodos(); ready = true }
  catch { toast('读取失败，请重新进入页面') }
})

// 修改失败则回滚，保证显示与本地存储尽量一致。
function persist(previous: Todo[]): boolean {
  try { saveTodos(todoList.value); return true }
  catch { todoList.value = previous; toast('保存失败，请重试'); return false }
}
function addTodo() {
  if (!ready) return toast('本地数据尚未读取')
  const title = inputText.value.trim()
  if (!title) return toast('请输入待办内容')
  if (title.length > 80) return toast('任务最多80字')
  const previous = todoList.value.slice()
  const id = Math.max(Date.now(), ...todoList.value.map(item => item.id + 1))
  todoList.value.push({ id, title, done: false })
  if (persist(previous)) { inputText.value = ''; toast('添加成功') }
}
function toggleTodo(id: number) {
  if (!ready) return
  const index = todoList.value.findIndex(item => item.id === id)
  if (index < 0) return
  const previous = todoList.value.slice()
  const item = todoList.value[index]
  todoList.value.splice(index, 1, { ...item, done: !item.done })
  if (persist(previous)) toast(item.done ? '已恢复待完成' : '任务已完成')
}
function removeTodo(id: number) {
  if (!ready) return
  const index = todoList.value.findIndex(item => item.id === id)
  if (index < 0) return
  const previous = todoList.value.slice()
  todoList.value.splice(index, 1)
  if (persist(previous)) toast('已删除任务')
}
</script>

<style scoped>
.page { max-width:720px; min-height:100vh; margin:0 auto; padding:24rpx; box-sizing:border-box; background:#f2f4f8; color:#172033; }
.hero { padding:34rpx; background:linear-gradient(135deg,#1f3a8c,#07a35a); color:#fff; border-radius:24rpx; display:flex; flex-direction:column; }
.brand { font-size:22rpx; letter-spacing:2rpx; }
.heading { font-size:46rpx; font-weight:700; margin:18rpx 0; }
.subtitle { font-size:25rpx; }
.progress { height:12rpx; border-radius:12rpx; background:rgba(255,255,255,.25); margin:28rpx 0 12rpx; overflow:hidden; }
.fill { height:100%; background:#fff; border-radius:12rpx; transition:width .2s; }
.stats,.panel,.task,.empty { background:#fff; border-radius:20rpx; margin-top:22rpx; padding:24rpx; box-sizing:border-box; }
.stats { display:flex; padding:26rpx 8rpx; }
.stat { flex:1; text-align:center; display:flex; flex-direction:column; color:#64748b; font-size:24rpx; }
.num { font-size:42rpx; font-weight:700; color:#1f3a8c; margin-bottom:8rpx; }
.label,.section { font-size:30rpx; font-weight:700; }
.input-row { display:flex; align-items:center; margin:20rpx 0; }
.input { flex:1; min-width:0; height:76rpx; padding:0 18rpx; background:#f5f7fb; border-radius:12rpx; font-size:27rpx; box-sizing:border-box; }
.add,.remove { margin:0 0 0 14rpx; flex-shrink:0; font-size:26rpx; border-radius:12rpx; }
.add { background:#1f3a8c; color:#fff; }
.remove { background:#fff1f0; color:#b42318; font-size:24rpx; padding:0 18rpx; }
.add::after,.remove::after { border:0; }
.section { display:flex; justify-content:space-between; align-items:center; margin:32rpx 0 0; }
.task { display:flex; align-items:center; }
.check { width:56rpx; height:56rpx; border:2rpx solid #9eabc0; border-radius:50%; display:flex; align-items:center; justify-content:center; color:#64748b; flex-shrink:0; font-size:30rpx; }
.checked { background:#078b55; border-color:#078b55; color:white; }
.task-text { flex:1; min-width:0; margin-left:20rpx; display:flex; flex-direction:column; }
.task-title { font-weight:600; font-size:29rpx; word-break:break-all; margin-bottom:8rpx; }
.done { text-decoration:line-through; color:#7c899c; }
.hint,.footer { font-size:24rpx; color:#64748b; font-weight:400; }
.empty { display:flex; flex-direction:column; text-align:center; padding:64rpx 20rpx; }
.empty .hint { margin-top:14rpx; }
.footer { display:block; text-align:center; padding:34rpx 0; }
</style>
