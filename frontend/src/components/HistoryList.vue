<template>
  <div class="card animate-fade-in">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-2xl font-bold text-gray-800">
        📝 历史记录
      </h2>
      <div class="flex gap-2">
        <!-- 清空历史记录按钮 -->
        <button
          v-if="history.length > 0"
          @click="handleClearAll"
          class="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="清空所有历史记录"
        >
          清空
        </button>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="history.length === 0" class="flex flex-col items-center justify-center py-12 text-gray-400">
      <div class="text-6xl mb-4">📋</div>
      <p class="text-lg">暂无历史记录</p>
      <p class="text-sm mt-2">计算结果会自动保存到这里</p>
    </div>

    <!-- 历史记录列表 -->
    <div v-else class="space-y-3 max-h-96 overflow-y-auto pr-1">
      <div
        v-for="(item, index) in history"
        :key="item.id"
        @click="$emit('select', item)"
        class="p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-blue-50 transition-colors border border-transparent hover:border-blue-200 group"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <!-- 计算类型和距离 -->
            <div class="flex items-center gap-2 mb-2">
              <span
                :class="[
                  'px-2 py-0.5 text-xs font-medium rounded',
                  item.type === 'timeToPace' ? 'bg-blue-100 text-blue-700' : 'bg-cyan-100 text-cyan-700'
                ]"
              >
                {{ item.type === 'timeToPace' ? '时间→配速' : '配速→时间' }}
              </span>
              <span class="text-sm font-semibold text-gray-700">
                {{ item.distanceTypeLabel }}
              </span>
            </div>
            
            <!-- 输入信息 -->
            <div class="text-sm text-gray-600 mb-1">
              <span class="font-medium">输入：</span>
              {{ item.inputDisplay }}
            </div>
            
            <!-- 结果信息 -->
            <div class="text-sm text-gray-800">
              <span class="font-medium">结果：</span>
              <span class="font-bold text-blue-600">{{ item.resultDisplay }}</span>
            </div>
          </div>
          
          <!-- 删除按钮 -->
          <button
            @click.stop="handleDelete(item.id)"
            class="ml-2 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
            title="删除这条记录"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
        
        <!-- 时间戳 -->
        <div class="text-xs text-gray-400 mt-2">
          {{ formatTimestamp(item.timestamp) }}
        </div>
      </div>
    </div>

    <!-- 记录数量提示 -->
    <div v-if="history.length > 0" class="mt-4 pt-3 border-t border-gray-200 text-center text-xs text-gray-500">
      共 {{ history.length }} 条记录 | 点击记录可快速查看
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

// 定义组件属性
const props = defineProps({
  // 历史记录数组
  history: {
    type: Array,
    default: () => []
  }
})

// 定义组件事件
const emit = defineEmits(['delete', 'clear', 'select'])

/**
 * 格式化时间戳
 * @param {number} timestamp - 时间戳
 * @returns {string} 格式化后的时间字符串
 */
const formatTimestamp = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  
  // 如果是今天
  if (date.toDateString() === now.toDateString()) {
    return `今天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
  }
  
  // 如果是昨天
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) {
    return `昨天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
  }
  
  // 其他日期
  return `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

/**
 * 删除单条历史记录
 * @param {string} id - 记录ID
 */
const handleDelete = (id) => {
  emit('delete', id)
}

/**
 * 清空所有历史记录
 */
const handleClearAll = () => {
  if (confirm('确定要清空所有历史记录吗？此操作不可恢复。')) {
    emit('clear')
  }
}
</script>

<style scoped>
/* 自定义滚动条样式 */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
</style>
