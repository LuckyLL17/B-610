<template>
  <div>
    <!-- 标题栏：包含清空按钮 -->
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-2xl font-bold text-gray-800 flex items-center gap-2">
        📋 计算历史
      </h2>
      <button
        v-if="historyList.length > 0"
        @click="confirmClear"
        class="text-sm text-red-500 hover:text-red-700 transition-colors px-3 py-1 rounded-lg hover:bg-red-50"
      >
        🗑️ 清空记录
      </button>
    </div>

    <!-- 空状态 -->
    <div v-if="historyList.length === 0" class="text-center py-8 text-gray-400">
      <div class="text-5xl mb-3">📭</div>
      <p>暂无计算记录</p>
      <p class="text-sm mt-1">计算结果将自动保存在这里</p>
    </div>

    <!-- 历史记录列表 -->
    <div v-else class="space-y-3 max-h-96 overflow-y-auto pr-1">
      <div
        v-for="item in historyList"
        :key="item.id"
        @click="showDetail(item)"
        class="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-blue-300 transition-all cursor-pointer relative group"
      >
        <!-- 删除按钮（hover 时显示），阻止冒泡以免触发详情弹窗 -->
        <button
          @click.stop="confirmRemove(item.id)"
          class="absolute top-2 right-2 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
          title="删除此记录"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <!-- 计算类型标签 + 时间 -->
        <div class="flex items-center gap-2 mb-2">
          <span
            :class="[
              'text-xs px-2 py-0.5 rounded-full font-semibold',
              item.calcType === 'time'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-cyan-100 text-cyan-700'
            ]"
          >
            {{ item.calcType === 'time' ? '时间→配速' : '配速→时间' }}
          </span>
          <span class="text-xs text-gray-400">{{ item.createdAt }}</span>
        </div>

        <!-- 核心数据：距离类型 + 配速 + 完赛时间 -->
        <div class="flex items-center gap-4 flex-wrap">
          <!-- 距离类型 -->
          <div>
            <span class="text-xs text-gray-500">距离</span>
            <div class="text-sm font-semibold text-gray-700">
              {{ item.distanceType }} · {{ item.distance }}km
            </div>
          </div>

          <!-- 配速 -->
          <div class="text-center">
            <span class="text-xs text-gray-500">配速</span>
            <div class="text-lg font-bold text-blue-600">{{ item.pace }}</div>
          </div>

          <!-- 完赛时间 -->
          <div class="text-center">
            <span class="text-xs text-gray-500">完赛时间</span>
            <div class="text-lg font-bold text-cyan-600">{{ item.finishTime }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 二次确认弹窗 -->
    <div
      v-if="confirmVisible"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
    >
      <div class="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-fade-in">
        <div class="text-center mb-4">
          <div class="text-4xl mb-3">⚠️</div>
          <h3 class="text-lg font-bold text-gray-800">{{ confirmTitle }}</h3>
          <p class="text-sm text-gray-500 mt-2">{{ confirmMessage }}</p>
        </div>
        <div class="flex gap-3">
          <button
            @click="cancelConfirm"
            class="btn-secondary flex-1"
          >
            取消
          </button>
          <button
            @click="executeConfirm"
            class="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 active:scale-95"
          >
            确认
          </button>
        </div>
      </div>
    </div>

    <!-- 详情弹窗 -->
    <div
      v-if="detailVisible"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
    >
      <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-fade-in">
        <!-- 弹窗标题 -->
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-xl font-bold text-gray-800">📊 计算详情</h3>
          <button
            @click="detailVisible = false"
            class="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <template v-if="detailItem">
          <!-- 计算类型 + 时间 -->
          <div class="flex items-center gap-2 mb-5">
            <span
              :class="[
                'text-xs px-2 py-0.5 rounded-full font-semibold',
                detailItem.calcType === 'time'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-cyan-100 text-cyan-700'
              ]"
            >
              {{ detailItem.calcType === 'time' ? '时间→配速' : '配速→时间' }}
            </span>
            <span class="text-xs text-gray-400">{{ detailItem.createdAt }}</span>
          </div>

          <!-- 输入数据区域 -->
          <div class="bg-gray-50 rounded-lg p-4 mb-4">
            <div class="text-sm font-semibold text-gray-600 mb-3">📝 输入数据</div>
            <div class="grid grid-cols-2 gap-3">
              <!-- 距离类型 -->
              <div>
                <span class="text-xs text-gray-500">距离类型</span>
                <div class="text-sm font-semibold text-gray-700">{{ detailItem.distanceType }}</div>
              </div>
              <!-- 距离数值 -->
              <div>
                <span class="text-xs text-gray-500">距离</span>
                <div class="text-sm font-semibold text-gray-700">{{ detailItem.distance }} km</div>
              </div>

              <!-- 时间→配速模式的输入 -->
              <template v-if="detailItem.calcType === 'time' && detailItem.inputData">
                <div>
                  <span class="text-xs text-gray-500">目标时间</span>
                  <div class="text-sm font-semibold text-gray-700">
                    {{ formatInputTime(detailItem.inputData) }}
                  </div>
                </div>
              </template>

              <!-- 配速→时间模式的输入 -->
              <template v-if="detailItem.calcType === 'pace' && detailItem.inputData">
                <div>
                  <span class="text-xs text-gray-500">目标配速</span>
                  <div class="text-sm font-semibold text-gray-700">
                    {{ formatInputPace(detailItem.inputData) }}/公里
                  </div>
                </div>
              </template>
            </div>
          </div>

          <!-- 计算结果区域 -->
          <div class="space-y-3">
            <div class="text-sm font-semibold text-gray-600">📈 计算结果</div>

            <!-- 配速结果 -->
            <div class="bg-white border-2 border-blue-200 rounded-lg p-4">
              <div class="flex items-center justify-between mb-1">
                <span class="text-xs font-semibold text-gray-500">配速</span>
                <span class="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">每公里</span>
              </div>
              <div class="text-3xl font-bold text-blue-600">{{ detailItem.pace }}</div>
              <div class="text-xs text-gray-500 mt-1">
                {{ detailItem.paceMinutes }} 分 {{ detailItem.paceSeconds }} 秒 / 公里
              </div>
            </div>

            <!-- 完赛时间结果 -->
            <div class="bg-white border-2 border-cyan-200 rounded-lg p-4">
              <div class="flex items-center justify-between mb-1">
                <span class="text-xs font-semibold text-gray-500">完赛时间</span>
                <span class="text-xs bg-cyan-100 text-cyan-700 px-2 py-0.5 rounded-full">预计</span>
              </div>
              <div class="text-3xl font-bold text-cyan-600">{{ detailItem.finishTime }}</div>
              <div class="text-xs text-gray-500 mt-1">
                {{ detailItem.finishHours }} 小时 {{ detailItem.finishMinutes }} 分 {{ detailItem.finishSeconds }} 秒
              </div>
            </div>

            <!-- 计算说明 -->
            <div v-if="detailItem.description" class="bg-gray-50 rounded-lg p-3">
              <div class="flex items-start gap-2">
                <span class="text-lg">💡</span>
                <p class="text-xs text-gray-600 leading-relaxed">{{ detailItem.description }}</p>
              </div>
            </div>
          </div>
        </template>

        <!-- 关闭按钮 -->
        <div class="mt-5">
          <button
            @click="detailVisible = false"
            class="btn-primary w-full"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * CalculationHistory 组件
 * 展示计算历史记录列表，支持：
 * - 点击单条记录查看详情（输入数据 + 计算结果）
 * - 删除/清空操作二次确认
 */
import { ref } from 'vue'

defineProps({
  /** 历史记录数组，每项包含计算结果及元信息 */
  historyList: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['remove', 'clear'])

// ===== 二次确认弹窗状态 =====
const confirmVisible = ref(false)
const confirmTitle = ref('')
const confirmMessage = ref('')
/** 确认回调，根据场景执行删除或清空 */
let confirmAction = null

/** 弹出清空确认 */
const confirmClear = () => {
  confirmTitle.value = '确认清空'
  confirmMessage.value = '清空后将无法恢复所有计算记录，确定要清空吗？'
  confirmAction = () => emit('clear')
  confirmVisible.value = true
}

/** 弹出删除确认 */
const confirmRemove = (id) => {
  confirmTitle.value = '确认删除'
  confirmMessage.value = '删除后将无法恢复此条记录，确定要删除吗？'
  confirmAction = () => emit('remove', id)
  confirmVisible.value = true
}

/** 取消确认 */
const cancelConfirm = () => {
  confirmVisible.value = false
  confirmAction = null
}

/** 执行确认操作 */
const executeConfirm = () => {
  if (confirmAction) confirmAction()
  confirmVisible.value = false
  confirmAction = null
}

// ===== 详情弹窗状态 =====
const detailVisible = ref(false)
const detailItem = ref(null)

/** 打开详情弹窗 */
const showDetail = (item) => {
  detailItem.value = item
  detailVisible.value = true
}

// ===== 格式化工具方法 =====

/** 格式化时间输入（时:分:秒） */
const formatInputTime = (input) => {
  if (!input) return '-'
  const h = String(input.hours || 0).padStart(2, '0')
  const m = String(input.minutes || 0).padStart(2, '0')
  const s = String(input.seconds || 0).padStart(2, '0')
  return `${h}:${m}:${s}`
}

/** 格式化配速输入（分:秒） */
const formatInputPace = (input) => {
  if (!input) return '-'
  const m = String(input.paceMinutes || 0).padStart(2, '0')
  const s = String(input.paceSeconds || 0).padStart(2, '0')
  return `${m}:${s}`
}
</script>
