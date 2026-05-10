<template>
  <div v-if="isOpen && historyItem" class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
    <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-fade-in">
      <!-- 标题 -->
      <div class="flex items-center justify-between mb-6 p-6 pb-0">
        <h3 class="text-2xl font-bold text-gray-800 flex items-center gap-2">
          📋 历史记录详情
        </h3>
        <button
          @click="close"
          class="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="p-6 pt-0 space-y-6">
        <!-- 基本信息 -->
        <div class="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4">
          <div class="flex items-center justify-between">
            <div>
              <span
                :class="[
                  'px-3 py-1 text-sm font-medium rounded-full',
                  historyItem.type === 'timeToPace' ? 'bg-blue-100 text-blue-700' : 'bg-cyan-100 text-cyan-700'
                ]"
              >
                {{ historyItem.type === 'timeToPace' ? '时间→配速' : '配速→时间' }}
              </span>
            </div>
            <span class="text-sm text-gray-500">
              {{ formatTimestamp(historyItem.timestamp) }}
            </span>
          </div>
          <div class="mt-3 text-lg font-bold text-gray-800">
            {{ historyItem.distanceTypeLabel }}
          </div>
        </div>

        <!-- 输入数据 -->
        <div>
          <h4 class="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
            ⌨️ 输入数据
          </h4>
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="grid grid-cols-2 gap-4">
              <!-- 时间→配速的输入 -->
              <template v-if="historyItem.type === 'timeToPace'">
                <div>
                  <div class="text-xs text-gray-500 mb-1">小时</div>
                  <div class="text-xl font-bold text-gray-800">{{ historyItem.inputData.hours ?? 0 }}</div>
                </div>
                <div>
                  <div class="text-xs text-gray-500 mb-1">分钟</div>
                  <div class="text-xl font-bold text-gray-800">{{ historyItem.inputData.minutes ?? 0 }}</div>
                </div>
                <div>
                  <div class="text-xs text-gray-500 mb-1">秒</div>
                  <div class="text-xl font-bold text-gray-800">{{ historyItem.inputData.seconds ?? 0 }}</div>
                </div>
                <div>
                  <div class="text-xs text-gray-500 mb-1">完成时间</div>
                  <div class="text-xl font-bold text-blue-600">{{ historyItem.inputDisplay }}</div>
                </div>
              </template>

              <!-- 配速→时间的输入 -->
              <template v-else>
                <div>
                  <div class="text-xs text-gray-500 mb-1">配速分钟</div>
                  <div class="text-xl font-bold text-gray-800">{{ historyItem.inputData.paceMinutes ?? 0 }}</div>
                </div>
                <div>
                  <div class="text-xs text-gray-500 mb-1">配速秒</div>
                  <div class="text-xl font-bold text-gray-800">{{ historyItem.inputData.paceSeconds ?? 0 }}</div>
                </div>
                <div class="col-span-2">
                  <div class="text-xs text-gray-500 mb-1">配速</div>
                  <div class="text-xl font-bold text-blue-600">{{ historyItem.inputDisplay }}</div>
                </div>
              </template>
            </div>
          </div>
        </div>

        <!-- 计算结果 -->
        <div>
          <h4 class="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
            📊 计算结果
          </h4>
          <div class="space-y-3">
            <!-- 距离信息 -->
            <div class="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4">
              <div class="text-sm text-gray-600 mb-1">比赛距离</div>
              <div class="text-xl font-bold text-gray-800">
                {{ historyItem.resultData.distanceType }}
                <span class="text-base font-normal text-gray-600">
                  （{{ historyItem.resultData.distance }} 公里）
                </span>
              </div>
            </div>

            <!-- 配速信息 -->
            <div class="bg-white border-2 border-blue-200 rounded-lg p-4">
              <div class="flex items-center justify-between mb-1">
                <span class="text-sm font-semibold text-gray-600">配速</span>
                <span class="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                  每公里
                </span>
              </div>
              <div class="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-600">
                {{ historyItem.resultData.pace }}
              </div>
              <div class="text-sm text-gray-500 mt-1">
                {{ historyItem.resultData.paceMinutes }} 分 {{ historyItem.resultData.paceSeconds }} 秒 / 公里
              </div>
            </div>

            <!-- 完赛时间 -->
            <div class="bg-white border-2 border-cyan-200 rounded-lg p-4">
              <div class="flex items-center justify-between mb-1">
                <span class="text-sm font-semibold text-gray-600">完赛时间</span>
                <span class="text-xs bg-cyan-100 text-cyan-700 px-2 py-0.5 rounded-full">
                  预计
                </span>
              </div>
              <div class="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">
                {{ historyItem.resultData.finishTime }}
              </div>
              <div class="text-sm text-gray-500 mt-1">
                {{ historyItem.resultData.finishHours }} 小时 {{ historyItem.resultData.finishMinutes }} 分 {{ historyItem.resultData.finishSeconds }} 秒
              </div>
            </div>
          </div>
        </div>

        <!-- 说明文字 -->
        <div class="bg-gray-50 rounded-lg p-4">
          <div class="flex items-start gap-3">
            <span class="text-2xl">💡</span>
            <p class="text-sm text-gray-600 leading-relaxed">
              {{ historyItem.resultData.description }}
            </p>
          </div>
        </div>

        <!-- 关闭按钮 -->
        <button
          @click="close"
          class="btn-primary w-full text-lg"
        >
          关闭
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  // 弹窗是否打开
  isOpen: Boolean,
  // 历史记录项
  historyItem: Object
})

const emit = defineEmits(['close'])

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
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

/**
 * 关闭弹窗
 */
const close = () => {
  emit('close')
}
</script>
