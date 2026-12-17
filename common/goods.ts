import { ref } from 'vue'
import { getGoodsFavorites } from './storage'

// 商品数据模型
export interface Goods {
  id: number
  name: string
  price: number
  category: string
  color: string
  desc?: string
  favorite?: boolean
}

// 初始模拟商品数据
export const initialGoods: Goods[] = [
  {
    id: 1001,
    name: '智能降噪耳机',
    price: 599,
    category: '数码',
    color: '#1F3A8C',
    desc: '适合校园学习与日常通勤的无线降噪耳机。'
  },
  {
    id: 1002,
    name: '机械键盘',
    price: 399,
    category: '数码',
    color: '#07A35A',
    desc: '适合日常编程、办公与学习。'
  },
  {
    id: 1003,
    name: '保温杯',
    price: 89,
    category: '生活',
    color: '#E6A23C',
    desc: '便携式保温杯，满足校园日常饮水需求。'
  },
  {
    id: 1004,
    name: '双肩电脑包',
    price: 229,
    category: '生活',
    color: '#D0322B',
    desc: '多功能收纳设计，适合携带电脑与学习用品。'
  },
  {
    id: 1005,
    name: '运动跑鞋',
    price: 459,
    category: '运动',
    color: '#7A5CFF',
    desc: '轻便透气，适合日常运动。'
  }
]

// 列表页与详情页共享响应式数据
export const goodsList = ref<Goods[]>(
  initialGoods.map(g => ({ ...g }))
)

export const lastGoodsAction = ref('')

// 统一分配唯一 ID
let nextId = 1006

export function allocateGoodsId(): number {
  return nextId++
}

// 根据业务 ID 查询商品
export function findGoodsById(id: number) {
  return goodsList.value.find(g => g.id === id)
}
const savedFavoriteIds = getGoodsFavorites()

goodsList.value.forEach(item => {
  item.favorite = savedFavoriteIds.includes(item.id)
})