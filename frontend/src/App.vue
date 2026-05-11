<template>
  <div class="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
    <div class="max-w-6xl mx-auto">
      <!-- 标题 -->
      <header class="text-center mb-12 animate-fade-in relative">
        <!-- 历史记录按钮 -->
        <button
          @click="showHistory = !showHistory"
          :class="[
            'absolute top-0 left-0 p-3 transition-colors rounded-lg',
            showHistory 
              ? 'text-blue-600 bg-blue-50' 
              : 'text-gray-500 hover:text-blue-600 hover:bg-gray-100'
          ]"
          title="历史记录"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <!-- 历史记录数量角标 -->
          <span 
            v-if="historyList.length > 0"
            class="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center"
          >
            {{ historyList.length }}
          </span>
        </button>
        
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

        <!-- 右侧：结果展示和历史记录 -->
        <div class="space-y-8">
          <!-- 结果展示 -->
          <div class="card animate-fade-in">
            <ResultDisplay :result="result" :loading="loading" :error="error" />
          </div>
          
          <!-- 历史记录面板（可折叠） -->
          <div v-show="showHistory" class="animate-fade-in">
            <HistoryRecord
              :history-list="historyList"
              @delete="deleteHistoryItem"
              @clear="clearAllHistory"
              @view-detail="viewHistoryDetail"
            />
          </div>
        </div>
      </div>

      <!-- 历史详情弹框 -->
      <Teleport to="body">
        <Transition name="modal">
          <div
            v-if="showHistoryDetail && selectedHistoryItem"
            class="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <!-- 遮罩层 -->
            <div
              class="absolute inset-0 bg-black/50 backdrop-blur-sm"
              @click="closeHistoryDetail"
            ></div>
            
            <!-- 弹框内容 -->
            <div class="relative w-full max-w-lg animate-fade-in">
              <div class="card">
                <!-- 弹框头部 -->
                <div class="flex items-center justify-between mb-6">
                  <div>
                    <h2 class="text-2xl font-bold text-gray-800">
                      📋 历史记录详情
                    </h2>
                    <div class="flex items-center gap-2 mt-1">
                      <span class="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                        {{ selectedHistoryItem.calculationType === 'timeToPace' ? '时间→配速' : '配速→时间' }}
                      </span>
                      <span class="text-xs text-gray-500">
                        {{ new Date(selectedHistoryItem.createdAt).toLocaleString('zh-CN') }}
                      </span>
                    </div>
                  </div>
                  <button
                    @click="closeHistoryDetail"
                    class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    title="关闭"
                  >
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <!-- 复用 ResultDisplay 展示详情 -->
                <ResultDisplay
                  :result="selectedHistoryItem.result"
                  :loading="false"
                  :error="null"
                />

                <!-- 底部操作按钮 -->
                <div class="mt-6 flex gap-3">
                  <button
                    @click="applyHistoryResult"
                    class="btn-primary flex-1"
                  >
                    ✅ 应用此结果
                  </button>
                  <button
                    @click="closeHistoryDetail"
                    class="btn-secondary flex-1"
                  >
                    关闭
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>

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
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import TimeToSpeedCalculator from './components/TimeToSpeedCalculator.vue'
import PaceToTimeCalculator from './components/PaceToTimeCalculator.vue'
import ResultDisplay from './components/ResultDisplay.vue'
import DistanceSettings from './components/DistanceSettings.vue'
import HistoryRecord from './components/HistoryRecord.vue'
import { calculatePaceFromTime, calculateTimeFromPace } from './api/calculator'

// localStorage 存储键名
const HISTORY_STORAGE_KEY = 'marathonCalculatorHistory'
// 最大历史记录数量
const MAX_HISTORY_COUNT = 20

const activeTab = ref('time')
const result = ref(null)
const loading = ref(false)
const error = ref(null)
const showSettings = ref(false)
const showHistory = ref(false)
const showHistoryDetail = ref(false) // 历史详情弹框显示状态
const selectedHistoryItem = ref(null) // 当前选中的历史记录项
const distanceSettings = ref({
  fullDistance: null,
  halfDistance: null
})
// 历史记录列表
const historyList = ref([])

/**
 * 校验历史记录项是否有效
 * @param {Object} item - 历史记录项
 * @returns {boolean} 是否有效
 */
const isValidHistoryItem = (item) => {
  return item && 
         item.id && 
         item.result && 
         typeof item.result === 'object' &&
         item.calculationType &&
         item.createdAt
}

/**
 * 从 localStorage 加载历史记录
 * 包含异常处理，防止缓存数据格式错误导致页面崩溃
 */
const loadHistoryFromStorage = () => {
  try {
    const saved = localStorage.getItem(HISTORY_STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      // 校验数据格式必须为数组
      if (Array.isArray(parsed)) {
        // 过滤掉无效的历史记录（result 不存在或格式错误的记录）
        historyList.value = parsed.filter(isValidHistoryItem)
        // 如果有无效记录被过滤，重新保存有效数据
        if (historyList.value.length !== parsed.length) {
          saveHistoryToStorage()
        }
      }
    }
  } catch (e) {
    console.error('加载历史记录失败:', e)
    // 加载失败时清空历史记录，避免使用损坏的数据
    historyList.value = []
  }
}

/**
 * 保存历史记录到 localStorage
 * 在每次历史记录变更时自动调用
 */
const saveHistoryToStorage = () => {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(historyList.value))
  } catch (e) {
    console.error('保存历史记录失败:', e)
  }
}

/**
 * 添加计算结果到历史记录
 * 最新的记录排在最前面，超过最大数量时删除最早的记录
 * @param {Object} resultData - 计算结果数据
 * @param {string} calculationType - 计算类型 ('timeToPace' 或 'paceToTime')
 */
const addToHistory = (resultData, calculationType) => {
  // 创建历史记录项
  const historyItem = {
    id: Date.now(), // 使用时间戳作为唯一ID
    result: resultData,
    calculationType: calculationType,
    createdAt: Date.now() // 记录创建时间
  }
  
  // 将新记录添加到列表开头（最新的在最前面）
  historyList.value.unshift(historyItem)
  
  // 限制历史记录最大数量
  if (historyList.value.length > MAX_HISTORY_COUNT) {
    historyList.value = historyList.value.slice(0, MAX_HISTORY_COUNT)
  }
  
  // 保存到 localStorage
  saveHistoryToStorage()
}

/**
 * 删除单条历史记录
 * @param {number} index - 要删除的记录索引
 */
const deleteHistoryItem = (index) => {
  historyList.value.splice(index, 1)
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
 * 查看历史记录详情（弹框显示）
 * @param {Object} item - 选中的历史记录项
 */
const viewHistoryDetail = (item) => {
  selectedHistoryItem.value = item
  showHistoryDetail.value = true
}

/**
 * 关闭历史详情弹框
 */
const closeHistoryDetail = () => {
  showHistoryDetail.value = false
  selectedHistoryItem.value = null
}

/**
 * 应用历史记录结果到主页面
 * 将历史记录的结果展示在主结果区域
 */
const applyHistoryResult = () => {
  if (selectedHistoryItem.value) {
    // 将历史结果应用到主结果区域
    result.value = selectedHistoryItem.value.result
    // 关闭弹框
    closeHistoryDetail()
  }
}

// 从 localStorage 加载距离设置和历史记录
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
    // 计算成功后添加到历史记录，类型为 'timeToPace'（时间→配速）
    addToHistory(response, 'timeToPace')
  } catch (err) {
    error.value = err.response?.data?.message || '计算失败，请检查输入并重试'
  } finally {
    loading.value = false
  }
}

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
    // 计算成功后添加到历史记录，类型为 'paceToTime'（配速→时间）
    addToHistory(response, 'paceToTime')
  } catch (err) {
    error.value = err.response?.data?.message || '计算失败，请检查输入并重试'
  } finally {
    loading.value = false
  }
}
</script>
