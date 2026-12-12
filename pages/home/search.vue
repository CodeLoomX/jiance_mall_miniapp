<template>
  <view class="search-page">
    <!-- 搜索框 -->
    <view class="search-header">
      <view class="search-input-box">
        <text class="search-icon">⌕</text>
        <input
          v-model="keyword"
          class="search-input"
          placeholder="搜索 H3C课程 / 红帽课程 / 移动云电脑 / Token"
          confirm-type="search"
          focus
          @confirm="doSearch"
        />
        <text v-if="keyword" class="clear-btn" @tap="clearSearch">×</text>
      </view>
      <view class="search-btn" @tap="doSearch">搜索</view>
    </view>

    <!-- 热门搜索推荐 -->
    <view v-if="!hasSearched" class="hot-section">
      <view class="hot-title">热门搜索</view>
      <view class="hot-tags">
        <view
          v-for="word in HOT_KEYWORDS"
          :key="word"
          class="hot-tag"
          @tap="pickKeyword(word)"
        >{{ word }}</view>
      </view>
    </view>

    <!-- 搜索结果 -->
    <view v-else class="result-body">
      <view v-if="searching" class="state-box">正在搜索“{{ keyword }}”...</view>

      <view v-else-if="isEmptyResult" class="state-box">
        <view class="empty-title">未找到与“{{ lastKeyword }}”相关的课程、产品或视频</view>
        <view class="empty-sub">试试搜索 H3C、红帽、云电脑、Token 等关键词</view>
      </view>

      <template v-else>
        <!-- 认证课程命中 -->
        <view v-if="result.courses.length" class="result-group">
          <view class="group-title">认证课程（{{ result.courses.length }}）</view>
          <view
            v-for="item in result.courses"
            :key="'c-' + item.id"
            class="result-item"
            @tap="openCourse(item)"
          >
            <view class="item-main">
              <text class="item-badge blue">{{ item.category || item.brand || '课程' }}</text>
              <text class="item-title">{{ item.name || item.title }}</text>
            </view>
            <view v-if="item.hoursDesc || item.deliveryDesc || item.subtitle" class="item-sub">
              {{ [item.hoursDesc, item.deliveryDesc || item.subtitle].filter(Boolean).join(' · ') }}
            </view>
          </view>
        </view>

        <!-- 产品商城命中 -->
        <view v-if="result.products.length" class="result-group">
          <view class="group-title">产品商城（{{ result.products.length }}）</view>
          <view
            v-for="item in result.products"
            :key="'p-' + item.id"
            class="result-item"
            @tap="openProduct(item)"
          >
            <view class="item-main">
              <text class="item-badge teal">{{ item.category === 'it_hw' ? 'IT产品' : '云产品' }}</text>
              <text class="item-title">{{ item.name }}</text>
            </view>
            <view class="item-sub">{{ item.priceText || '企业询价' }}</view>
          </view>
        </view>

        <!-- 工匠学院视频命中 -->
        <view v-if="result.videos.length" class="result-group">
          <view class="group-title">南京工匠学院视频（{{ result.videos.length }}）</view>
          <view
            v-for="item in result.videos"
            :key="'v-' + item.id"
            class="result-item"
            @tap="openVideo(item)"
          >
            <view class="item-main">
              <text class="item-badge gold">工匠学院</text>
              <text class="item-title">{{ item.title }}</text>
            </view>
            <view v-if="item.lecturer" class="item-sub">讲师：{{ item.lecturer }}</view>
          </view>
        </view>
      </template>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { searchHome } from '@/api/content'
import { useNavStore } from '@/store'

const navStore = useNavStore()

const HOT_KEYWORDS = ['H3CNE', 'H3CSE', '红帽 RHCE', '移动云电脑', 'AI Token', 'IT设备', '工匠学院']

const keyword = ref('')
const lastKeyword = ref('')
const searching = ref(false)
const hasSearched = ref(false)

const result = reactive({
  courses: [],
  products: [],
  videos: []
})

const isEmptyResult = computed(
  () => !result.courses.length && !result.products.length && !result.videos.length
)

function pickKeyword(word) {
  keyword.value = word
  doSearch()
}

function clearSearch() {
  keyword.value = ''
  hasSearched.value = false
  result.courses = []
  result.products = []
  result.videos = []
}

async function doSearch() {
  const kw = keyword.value.trim()
  if (!kw) {
    uni.showToast({ title: '请输入搜索关键字', icon: 'none' })
    return
  }
  lastKeyword.value = kw
  hasSearched.value = true
  searching.value = true
  try {
    const res = await searchHome(kw)
    const data = res.data || {}
    result.courses = data.courses || []
    result.products = data.products || []
    result.videos = data.videos || []
  } catch {
    result.courses = []
    result.products = []
    result.videos = []
  } finally {
    searching.value = false
  }
}

function openCourse(item) {
  uni.navigateTo({
    url: `/pages/course/detail?id=${item.id}`,
    fail: () => {
      navStore.setCourseFilter(item.brand || '')
      uni.switchTab({ url: '/pages/course/index' })
    }
  })
}

function openProduct(item) {
  uni.navigateTo({
    url: `/pages/mall/detail?id=${item.id}`,
    fail: () => {
      navStore.setMallFilter(item.category || '', item.name || '')
      uni.switchTab({ url: '/pages/mall/index' })
    }
  })
}

function openVideo(item) {
  uni.navigateTo({
    url: `/pages/academy/detail?id=${item.id}`,
    fail: () => uni.switchTab({ url: '/pages/academy/index' })
  })
}
</script>

<style scoped lang="scss">
.search-page {
  min-height: 100vh;
  background: #f4f6fa;
}

.search-header {
  background: #ffffff;
  padding: 18rpx 24rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.search-input-box {
  flex: 1;
  height: 72rpx;
  background: #f3f5f9;
  border-radius: 36rpx;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.search-icon {
  font-size: 30rpx;
  color: #8c95a6;
}

.search-input {
  flex: 1;
  font-size: 26rpx;
  color: #0f172a;
}

.clear-btn {
  font-size: 34rpx;
  color: #94a3b8;
  padding: 0 6rpx;
}

.search-btn {
  padding: 0 26rpx;
  height: 72rpx;
  border-radius: 36rpx;
  background: #1677ff;
  color: #ffffff;
  font-size: 26rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hot-section {
  padding: 28rpx 24rpx;
}

.hot-title {
  font-size: 27rpx;
  font-weight: 600;
  color: #334155;
  margin-bottom: 18rpx;
}

.hot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.hot-tag {
  padding: 12rpx 24rpx;
  border-radius: 999rpx;
  background: #ffffff;
  color: #475569;
  font-size: 24rpx;
  box-shadow: 0 2rpx 6rpx rgba(15, 23, 42, 0.04);
}

.result-body {
  padding: 20rpx 24rpx;
}

.state-box {
  padding: 110rpx 20rpx;
  text-align: center;
}

.empty-title {
  font-size: 28rpx;
  color: #475569;
  font-weight: 600;
}

.empty-sub {
  margin-top: 12rpx;
  font-size: 23rpx;
  color: #94a3b8;
}

.result-group {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 22rpx 24rpx;
  margin-bottom: 20rpx;
}

.group-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 14rpx;
}

.result-item {
  padding: 18rpx 0;
  border-top: 1rpx solid #f1f5f9;
}

.item-main {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.item-badge {
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
  font-size: 20rpx;
  font-weight: 600;
  flex-shrink: 0;

  &.blue {
    background: #eff6ff;
    color: #2563eb;
  }

  &.teal {
    background: #f0fdfa;
    color: #0d9488;
  }

  &.gold {
    background: #fffbeb;
    color: #d97706;
  }
}

.item-title {
  font-size: 27rpx;
  font-weight: 600;
  color: #0f172a;
}

.item-sub {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #64748b;
}
</style>
