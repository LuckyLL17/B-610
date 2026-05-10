<template>
  <div class="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
    <div class="max-w-6xl mx-auto">
      <!-- 标题 -->
      <header class="text-center mb-12 animate-fade-in relative">
        <!-- 设置按钮 -->
        <button
          @click="showSettings = true"
          class="absolute top-0 right-0 p-3 text-gray-500 hover:text-blue-600 transition-colors rounded-lg hover:bg-gray-100"
          title="距离设置"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
        
        <div class="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full mb-4 shadow-lg">
          <span class="text-4xl">🏃</span>
        </div>
        <h1 class="text-4xl md:text-5xl font-bold text-gray-800 mb-3">
          马拉松配速计算器
        </h1>
        <p class="text-gray-600 text-lg">
          精确计算您的配速和完赛时间
        </p>
      </header>

      <!-- Tab切换 -->
      <div class="flex justify-center mb-8 gap-4">
        <button
          @click="activeTab = 'time'"
          :class="[
            'tab-button',
            activeTab === 'time' ? 'tab-button-active' : 'tab-button-inactive'
          ]"
        >
          📊 时间 → 配速
        </button>
        <button
          @click="activeTab = 'pace'"
          :class="[
            'tab-button',
            activeTab === 'pace' ? 'tab-button-active' : 'tab-button-inactive'
          ]"
        >
          ⏱️ 配速 → 时间
        </button>
      </div>

      <!-- 内容区域 -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- 左侧：输入区 -->
        <div class="card animate-fade-in">
          <TimeToSpeedCalculator 
            v-if="activeTab === 'time'" 
            @calculate="handleTimeCalculation"
            :loading="loading"
            :custom-settings="distanceSettings"
          />
          <PaceToTimeCalculator 
            v-else 
            @calculate="handlePaceCalculation"
            :loading="loading"
            :custom-settings="distanceSettings"
          />
        </div>

        <!-- 右侧：结果展示 -->
        <div class="card animate-fade-in">
          <ResultDisplay :result="result" :loading="loading" :error="error" />
        </div>
      </div>

      <!-- 历史记录区域 -->
      <div class="mt-8">
        <HistoryList
          :history="historyList"
          @delete="deleteHistoryItem"
          @clear="clearAllHistory"
          @select="selectHistoryItem"
        />
      </div>

      <!-- 页脚说明 -->
      <footer class="mt-12 text-center text-gray-500 text-sm">
        <p v-if="distanceSettings.fullDistance || distanceSettings.halfDistance" class="mb-2 text-blue-600 font-semibold">
          ⚙️ 使用自定义距离：
          <span v-if="distanceSettings.fullDistance">全程 {{ distanceSettings.fullDistance }}km</span>
          <span v-if="distanceSettings.fullDistance && distanceSettings.halfDistance"> | </span>
          <span v-if="distanceSettings.halfDistance">半程 {{ distanceSettings.halfDistance }}km</span>
        </p>
        <p>💡 提示：全程马拉松为 42.195 公里，半程马拉松为 21.0975 公里</p>
      </footer>

      <!-- 距离设置弹窗 -->
      <DistanceSettings
        :is-open="showSettings"
        :settings="distanceSettings"
        @close="showSettings = false"
        @save="saveDistanceSettings"
      />

      <!-- 历史记录详情弹窗 -->
      <HistoryDetail
        :is-open="showHistoryDetail"
        :history-item="selectedHistoryItem"
        @close="showHistoryDetail = false"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import TimeToSpeedCalculator from './components/TimeToSpeedCalculator.vue'
import PaceToTimeCalculator from './components/PaceToTimeCalculator.vue'
import ResultDisplay from './components/ResultDisplay.vue'
import DistanceSettings from './components/DistanceSettings.vue'
import HistoryList from './components/HistoryList.vue'
import HistoryDetail from './components/HistoryDetail.vue'
import { calculatePaceFromTime, calculateTimeFromPace } from './api/calculator'

// ========== 基础状态 ==========
const activeTab = ref('time')
const result = ref(null)
const loading = ref(false)
const error = ref(null)
const showSettings = ref(false)
const distanceSettings = ref({
  fullDistance: null,
  halfDistance: null
})

// ========== 历史记录相关状态 ==========
// 历史记录数组，用于存储所有计算记录
const historyList = ref([])
// localStorage 存储键名
const HISTORY_STORAGE_KEY = 'marathonCalculatorHistory'
// 最大历史记录数量限制
const MAX_HISTORY_ITEMS = 50
// 历史记录详情弹窗是否显示
const showHistoryDetail = ref(false)
// 当前选中的历史记录项（用于详情弹窗）
const selectedHistoryItem = ref(null)

// ========== 页面初始化：加载缓存数据 ==========
onMounted(() => {
  // 加载距离设置
  const savedSettings = localStorage.getItem('marathonDistanceSettings')
  if (savedSettings) {
    try {
      distanceSettings.value = JSON.parse(savedSettings)
    } catch (e) {
      console.error('Failed to load distance settings:', e)
    }
  }
  
  // 加载历史记录
  loadHistoryFromStorage()
})

// ========== 历史记录相关函数 ==========
/**
 * 从 localStorage 加载历史记录
 * 包含异常处理，避免缓存数据格式错误导致页面崩溃
 */
const loadHistoryFromStorage = () => {
  const saved = localStorage.getItem(HISTORY_STORAGE_KEY)
  if (saved) {
    try {
      const parsed = JSON.parse(saved)
      // 校验数据格式是否为数组
      if (Array.isArray(parsed)) {
        historyList.value = parsed
      }
    } catch (e) {
      console.error('Failed to load history:', e)
      // 如果解析失败，清空历史记录（避免坏数据影响后续操作）
      historyList.value = []
    }
  }
}

/**
 * 保存历史记录到 localStorage
 * 每次修改历史记录后调用此方法持久化数据
 */
const saveHistoryToStorage = () => {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(historyList.value))
  } catch (e) {
    console.error('Failed to save history:', e)
  }
}

/**
 * 添加一条新的历史记录
 * @param {Object} data - 计算输入数据
 * @param {Object} response - 计算结果响应
 * @param {string} type - 计算类型 ('timeToPace' 或 'paceToTime')
 */
const addHistoryItem = (data, response, type) => {
  // 生成唯一ID（使用时间戳 + 随机数）
  const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  
  // 获取距离类型标签
  const distanceTypeLabel = data.distanceType === 'FULL' ? '全程马拉松' : '半程马拉松'
  
  // 根据计算类型生成输入和结果的显示文本
  let inputDisplay = ''
  let resultDisplay = ''
  
  if (type === 'timeToPace') {
    // 时间→配速
    inputDisplay = `${String(data.hours || 0).padStart(2, '0')}:${String(data.minutes || 0).padStart(2, '0')}:${String(data.seconds || 0).padStart(2, '0')}`
    resultDisplay = `${response.pace}/公里`
  } else {
    // 配速→时间
    inputDisplay = `${String(data.paceMinutes || 0).padStart(2, '0')}:${String(data.paceSeconds || 0).padStart(2, '0')}/公里`
    resultDisplay = response.finishTime
  }
  
  // 创建历史记录对象
  const historyItem = {
    id,
    type,
    timestamp: Date.now(),
    distanceTypeLabel,
    distanceType: data.distanceType,
    inputDisplay,
    resultDisplay,
    inputData: { ...data },
    resultData: { ...response }
  }
  
  // 将新记录添加到数组开头（最新的在最上面）
  historyList.value.unshift(historyItem)
  
  // 限制最大记录数量
  if (historyList.value.length > MAX_HISTORY_ITEMS) {
    historyList.value = historyList.value.slice(0, MAX_HISTORY_ITEMS)
  }
  
  // 保存到 localStorage
  saveHistoryToStorage()
}

/**
 * 删除单条历史记录
 * @param {string} id - 要删除的记录ID
 */
const deleteHistoryItem = (id) => {
  historyList.value = historyList.value.filter(item => item.id !== id)
  saveHistoryToStorage()
}

/**
 * 清空所有历史记录
 */
const clearAllHistory = () => {
  historyList.value = []
  saveHistoryToStorage()
}

/**
 * 点击历史记录时打开详情弹窗
 * @param {Object} item - 历史记录项
 */
const selectHistoryItem = (item) => {
  // 设置当前选中的历史记录
  selectedHistoryItem.value = item
  // 打开详情弹窗
  showHistoryDetail.value = true
}

// 保存距离设置
const saveDistanceSettings = (settings) => {
  distanceSettings.value = settings
  localStorage.setItem('marathonDistanceSettings', JSON.stringify(settings))
  showSettings.value = false
}

// 获取当前距离（自定义或默认）
const getCustomDistance = (distanceType) => {
  if (distanceType === 'FULL' && distanceSettings.value.fullDistance) {
    return distanceSettings.value.fullDistance
  }
  if (distanceType === 'HALF' && distanceSettings.value.halfDistance) {
    return distanceSettings.value.halfDistance
  }
  return null
}

/**
 * 处理"时间→配速"计算请求
 * 计算成功后自动添加到历史记录
 * @param {Object} data - 用户输入的计算数据
 */
const handleTimeCalculation = async (data) => {
  loading.value = true
  error.value = null
  result.value = null
  
  try {
    // 添加自定义距离到请求
    const requestData = {
      ...data,
      customDistance: getCustomDistance(data.distanceType)
    }
    const response = await calculatePaceFromTime(requestData)
    result.value = response
    // 计算成功后添加到历史记录
    addHistoryItem(data, response, 'timeToPace')
  } catch (err) {
    error.value = err.response?.data?.message || '计算失败，请检查输入并重试'
  } finally {
    loading.value = false
  }
}

/**
 * 处理"配速→时间"计算请求
 * 计算成功后自动添加到历史记录
 * @param {Object} data - 用户输入的计算数据
 */
const handlePaceCalculation = async (data) => {
  loading.value = true
  error.value = null
  result.value = null
  
  try {
    // 添加自定义距离到请求
    const requestData = {
      ...data,
      customDistance: getCustomDistance(data.distanceType)
    }
    const response = await calculateTimeFromPace(requestData)
    result.value = response
    // 计算成功后添加到历史记录
    addHistoryItem(data, response, 'paceToTime')
  } catch (err) {
    error.value = err.response?.data?.message || '计算失败，请检查输入并重试'
  } finally {
    loading.value = false
  }
}
</script>
