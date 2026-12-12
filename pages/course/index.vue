<template>
  <view class="course-page">
    <!-- 吸顶分类筛选（对齐方案 PDF 第 4 页左侧） -->
    <view class="filter-sticky">
      <view class="filter-pills">
        <view
          :class="['filter-pill', { 'is-active': activeCategory === '' }]"
          @tap="selectCategory('')"
        >
          <text>全部课程</text>
          <text class="pill-count">{{ allCourses.length }}</text>
        </view>
        <view
          :class="['filter-pill', { 'is-active': activeCategory === 'H3C' }]"
          @tap="selectCategory('H3C')"
        >
          <text>H3C 认证</text>
          <text class="pill-count">{{ h3cCount }}</text>
        </view>
        <view
          :class="['filter-pill', { 'is-active': activeCategory === 'RedHat' }]"
          @tap="selectCategory('RedHat')"
        >
          <text>红帽认证</text>
          <text class="pill-count">{{ redhatCount }}</text>
        </view>
      </view>
      <view class="guarantee-bar">
        <text class="g-dot">•</text>
        <text>官方授权面授 · 全真机实验环境 · 小班实战带教</text>
      </view>
    </view>

    <!-- 课程列表 -->
    <view class="course-list">
      <view v-if="loading && !filteredCourses.length" class="state-box">正在加载认证课程...</view>
      <view v-else-if="!filteredCourses.length" class="state-box">当前分类暂无上架课程</view>

      <view
        v-for="course in filteredCourses"
        :key="course.id"
        class="course-card"
        @tap="goDetail(course.id)"
      >
        <view class="card-top">
          <view :class="['brand-box', course.category === 'RedHat' ? 'is-redhat' : 'is-h3c']">
            <image
              class="brand-icon"
              :src="course.category === 'RedHat' ? '/static/images/icons/redhat.png' : '/static/images/icons/h3c.png'"
              mode="aspectFit"
            />
          </view>
          <view class="top-info">
            <view class="course-name">{{ course.name }}</view>
            <view class="meta-line">
              <text class="hours-text">{{ course.hoursDesc }}</text>
              <text v-if="course.nearestStartDate" class="date-badge">
                {{ course.nearestStartDate }} 开班
              </text>
              <text v-else class="date-badge is-soft">近期开班</text>
            </view>
          </view>
        </view>

        <view v-if="course.intro" class="course-intro">{{ course.intro }}</view>

        <view v-if="course.audience" class="audience-line">
          适合人群：{{ course.audience }}
        </view>

        <view class="card-footer">
          <view class="price-group">
            <text class="price-value">¥{{ formatYuan(course.priceFen) }}</text>
            <text class="delivery-text">{{ course.deliveryDesc || '线下实训 · 近期开班' }}</text>
          </view>
          <view class="enroll-btn">立即报名</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onPullDownRefresh, onShow } from '@dcloudio/uni-app'
import { listMiniappCourses } from '@/api/course'
import { useNavStore } from '@/store'

const navStore = useNavStore()

const loading = ref(false)
const activeCategory = ref('')
const allCourses = ref([])

const h3cCount = computed(() => allCourses.value.filter(c => c.category === 'H3C').length)
const redhatCount = computed(() => allCourses.value.filter(c => c.category === 'RedHat').length)

const filteredCourses = computed(() => {
  if (!activeCategory.value) return allCourses.value
  return allCourses.value.filter(c => c.category === activeCategory.value)
})

function formatYuan(fen) {
  const num = Number(fen || 0)
  const yuan = num / 100
  return num % 100 === 0
    ? yuan.toLocaleString('zh-CN')
    : yuan.toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

function selectCategory(cat) {
  activeCategory.value = cat
}

function goDetail(id) {
  if (!id) return
  uni.navigateTo({ url: `/pages/course/detail?id=${id}` })
}

async function fetchCourses() {
  loading.value = true
  try {
    const res = await listMiniappCourses()
    allCourses.value = res.data || []
  } catch {
    allCourses.value = []
  } finally {
    loading.value = false
    uni.stopPullDownRefresh()
  }
}

onLoad(() => {
  fetchCourses()
})

onShow(() => {
  const brand = navStore.consumeCourseFilter()
  if (brand) {
    activeCategory.value = brand
  }
  if (!allCourses.value.length) {
    fetchCourses()
  }
})

onPullDownRefresh(() => {
  fetchCourses()
})
</script>

<style scoped lang="scss">
.course-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 32rpx;
}

.filter-sticky {
  position: sticky;
  top: 0;
  z-index: 10;
  background: #ffffff;
  padding: 16rpx 24rpx 14rpx;
  border-bottom: 1rpx solid #edf0f5;
}

.filter-pills {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.filter-pill {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 10rpx 22rpx;
  border-radius: 999rpx;
  background: #f2f4f8;
  color: #4e5969;
  font-size: 24rpx;
  font-weight: 500;

  &.is-active {
    background: #1677ff;
    color: #ffffff;
    font-weight: 600;

    .pill-count {
      color: rgba(255, 255, 255, 0.9);
    }
  }
}

.pill-count {
  font-size: 21rpx;
  color: #86909c;
}

.guarantee-bar {
  margin-top: 12rpx;
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 21rpx;
  color: #86909c;
}

.g-dot {
  color: #1677ff;
  font-weight: 700;
}

.course-list {
  padding: 20rpx 24rpx;
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.state-box {
  padding: 120rpx 0;
  text-align: center;
  font-size: 26rpx;
  color: #86909c;
}

.course-card {
  background: #ffffff;
  border: 1rpx solid #edf0f5;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: 0 4rpx 12rpx rgba(15, 23, 42, 0.03);
}

.card-top {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.brand-box {
  width: 84rpx;
  height: 84rpx;
  border-radius: 18rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;

  &.is-h3c {
    background: #edf4ff;
  }

  &.is-redhat {
    background: #fff1f0;
  }
}

.brand-icon {
  width: 54rpx;
  height: 54rpx;
}

.top-info {
  flex: 1;
  min-width: 0;
}

.course-name {
  font-size: 30rpx;
  font-weight: 700;
  color: #1d2129;
  line-height: 1.35;
}

.meta-line {
  margin-top: 8rpx;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
}

.hours-text {
  font-size: 22rpx;
  color: #86909c;
}

.date-badge {
  padding: 2rpx 12rpx;
  border-radius: 6rpx;
  background: #fff2e8;
  color: #d4380d;
  font-size: 20rpx;
  font-weight: 500;

  &.is-soft {
    background: #eff6ff;
    color: #2563eb;
  }
}

.course-intro {
  margin-top: 16rpx;
  font-size: 24rpx;
  line-height: 1.65;
  color: #4e5969;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.audience-line {
  margin-top: 12rpx;
  font-size: 22rpx;
  color: #86909c;
}

.card-footer {
  margin-top: 20rpx;
  padding-top: 18rpx;
  border-top: 1rpx solid #f2f3f5;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.price-group {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
}

.price-value {
  font-size: 34rpx;
  font-weight: 800;
  color: #e5484d;
}

.delivery-text {
  font-size: 21rpx;
  color: #86909c;
}

.enroll-btn {
  padding: 12rpx 28rpx;
  border-radius: 999rpx;
  background: #f96b24;
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 600;
}
</style>
