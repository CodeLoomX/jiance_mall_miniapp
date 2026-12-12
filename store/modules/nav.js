import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * 跨 Tab 导航参数暂存（uni.switchTab 不支持 URL query，通过此 Store 传递筛选条件）
 */
export const useNavStore = defineStore('nav', () => {
  const courseBrand = ref('')
  const mallCategory = ref('')
  const mallKeyword = ref('')

  function setCourseFilter(brand = '') {
    courseBrand.value = brand
  }

  function consumeCourseFilter() {
    const val = courseBrand.value
    courseBrand.value = ''
    return val
  }

  function setMallFilter(category = '', keyword = '') {
    mallCategory.value = category
    mallKeyword.value = keyword
  }

  function consumeMallFilter() {
    const val = { category: mallCategory.value, keyword: mallKeyword.value }
    mallCategory.value = ''
    mallKeyword.value = ''
    return val
  }

  return {
    courseBrand,
    mallCategory,
    mallKeyword,
    setCourseFilter,
    consumeCourseFilter,
    setMallFilter,
    consumeMallFilter
  }
})
