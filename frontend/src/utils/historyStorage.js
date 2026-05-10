/**
 * 计算历史记录的本地缓存工具模块
 * 使用浏览器 localStorage 存储计算历史，支持增删查清等操作
 */

const STORAGE_KEY = 'marathonCalculationHistory'
const MAX_HISTORY = 50

/**
 * 从 localStorage 读取历史记录
 * @returns {Array} 历史记录数组，按时间倒序排列（最新在前）
 */
export function getHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch (e) {
    console.error('读取历史记录失败:', e)
    return []
  }
}

/**
 * 新增一条历史记录
 * @param {Object} record - 计算结果对象，需包含后端返回的完整字段
 * @param {String} calcType - 计算类型：'time'（时间→配速）或 'pace'（配速→时间）
 * @param {Object} inputData - 用户输入的原始数据
 *   - time 模式: { distanceType, hours, minutes, seconds }
 *   - pace 模式: { distanceType, paceMinutes, paceSeconds }
 */
export function addHistory(record, calcType, inputData) {
  try {
    const history = getHistory()
    const item = {
      ...record,
      calcType,
      inputData,
      id: Date.now(),
      createdAt: new Date().toLocaleString('zh-CN')
    }
    history.unshift(item)
    if (history.length > MAX_HISTORY) {
      history.length = MAX_HISTORY
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
    return history
  } catch (e) {
    console.error('保存历史记录失败:', e)
    return getHistory()
  }
}

/**
 * 删除指定 id 的历史记录
 * @param {Number} id - 记录的唯一标识
 */
export function removeHistory(id) {
  try {
    const history = getHistory()
    const filtered = history.filter(item => item.id !== id)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
    return filtered
  } catch (e) {
    console.error('删除历史记录失败:', e)
    return getHistory()
  }
}

/**
 * 清空所有历史记录
 */
export function clearHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (e) {
    console.error('清空历史记录失败:', e)
  }
  return []
}
