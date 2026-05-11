<template>
  <div class="card animate-fade-in">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-2xl font-bold text-gray-800">
        📜 历史记录
      </h2>
      <div class="flex gap-2">
        <!-- 清空历史按钮 -->
        <button
          v-if="historyList.length > 0"
          @click="handleClearAll"
          class="text-sm px-3 py-1 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          title="清空所有历史记录"
        >
          清空
        </button>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="historyList.length === 0" class="flex flex-col items-center justify-center py-8 text-gray-400">
      <div class="text-5xl mb-3">📝</div>
      <p class="text-base">暂无历史记录</p>
      <p class="text-sm mt-1">完成计算后记录将自动保存</p>
    </div>

    <!-- 历史记录列表 -->
    <div v-else class="space-y-3 max-h-96 overflow-y-auto pr-1">
      <div
        v-for="(item, index) in historyList"
        :key="item.id"
        class="history-item p-4 bg-gray-50 rounded-lg hover:bg-blue-50 cursor-pointer transition-all duration-200 border border-transparent hover:border-blue-200"
        @click="handleViewDetail(item)"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <!-- 记录标题和类型 -->
            <div class="flex items-center gap-2 mb-2">
              <span class="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                {{ item.calculationType === 'timeToPace' ? '时间→配速' : '配速→时间' }}
              </span>
              <span class="text-xs text-gray-500">
                {{ item.result?.distanceType }} · {{ item.result?.distance }}km
              </span>
            </div>
            
            <!-- 核心数据展示 -->
            <div class="flex items-center gap-4">
              <div>
                <div class="text-xs text-gray-500">配速</div>
                <div class="text-lg font-bold text-blue-600">{{ item.result?.pace }}</div>
              </div>
              <div class="text-gray-300">|</div>
              <div>
                <div class="text-xs text-gray-500">完赛时间</div>
                <div class="text-lg font-bold text-cyan-600">{{ item.result?.finishTime }}</div>
              </div>
            </div>
          </div>
          
          <!-- 删除按钮 -->
          <button
            @click.stop="handleDeleteItem(index)"
            class="ml-3 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
            title="删除此条记录"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
        
        <!-- 计算时间 -->
        <div class="mt-2 text-xs text-gray-400">
          {{ formatTime(item.createdAt) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// 定义组件属性
const props = defineProps({
  // 历史记录列表
  historyList: {
    type: Array,
    default: () => []
  }
})

// 定义组件事件
const emit = defineEmits([
  'delete',      // 删除单条记录事件
  'clear',       // 清空所有记录事件
  'viewDetail'   // 查看某条记录详情事件
])

/**
 * 格式化时间显示
 * @param {number} timestamp - 时间戳
 * @returns {string} 格式化后的时间字符串
 */
const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  // 1分钟内
  if (diffMins < 1) {
    return '刚刚'
  }
  // 1小时内
  if (diffMins < 60) {
    return `${diffMins}分钟前`
  }
  // 24小时内
  if (diffHours < 24) {
    return `${diffHours}小时前`
  }
  // 7天内
  if (diffDays < 7) {
    return `${diffDays}天前`
  }
  // 超过7天显示完整日期
  return `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

/**
 * 删除单条历史记录
 * @param {number} index - 要删除的记录索引
 */
const handleDeleteItem = (index) => {
  emit('delete', index)
}

/**
 * 清空所有历史记录
 */
const handleClearAll = () => {
  if (confirm('确定要清空所有历史记录吗？此操作不可恢复。')) {
    emit('clear')
  }
}

/**
 * 查看某条历史记录详情
 * @param {Object} item - 选中的历史记录
 */
const handleViewDetail = (item) => {
  emit('viewDetail', item)
}
</script>

<style scoped>
/* 自定义滚动条样式 */
.max-h-96::-webkit-scrollbar {
  width: 6px;
}

.max-h-96::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.max-h-96::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.max-h-96::-webkit-scrollbar-thumb:hover {
  background: #a1a1a1;
}
</style>
