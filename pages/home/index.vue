<template>
  <view class="home-page">
    <!-- 顶部搜索栏 -->
    <view class="search-bar-wrap">
      <view class="search-pill" @tap="goSearch">
        <text class="search-icon">⌕</text>
        <text class="search-placeholder">搜索 H3C课程 / 红帽课程 / 移动云电脑 / Token</text>
      </view>
    </view>

    <!-- 顶部滚动栏（真实实景底图 + 4.8 秒自动轮播，对齐设计稿 第 3 页） -->
    <view class="banner-section">
      <view class="banner-box">
        <swiper
          class="banner-swiper"
          :autoplay="banners.length > 1"
          :interval="4800"
          :duration="450"
          circular
          @change="onSwiperChange"
        >
          <swiper-item v-for="item in banners" :key="item.id || item.title">
            <view
              :class="['banner-card', bannerThemeClass(item)]"
              @tap="handleBannerTap(item)"
            >
              <image
                class="banner-bg-img"
                :src="getBannerImage(item)"
                mode="aspectFill"
                @error="markImageBroken(item.id)"
              />
              <view :class="['banner-scrim', isCraftsmanBanner(item) ? 'is-craftsman' : '']" />
              <image
                v-if="isCraftsmanBanner(item)"
                class="banner-shield-img"
                src="/static/images/icons/craftsman-shield.png"
                mode="aspectFit"
              />
              <view class="banner-content">
                <view v-if="item.badgeText" :class="['banner-badge', isCraftsmanBanner(item) ? 'is-gold' : '']">
                  {{ item.badgeText }}
                </view>
                <view class="banner-title">{{ item.title }}</view>
                <view v-if="item.subtitle" class="banner-subtitle">{{ item.subtitle }}</view>
                <view class="banner-cta-row">
                  <view :class="['banner-cta', isCraftsmanBanner(item) ? 'is-gold' : '']">
                    <text>{{ bannerCtaText(item) }}</text>
                    <text class="cta-arrow">›</text>
                  </view>
                </view>
              </view>
            </view>
          </swiper-item>
        </swiper>
        <view v-if="banners.length > 1" class="banner-counter">
          {{ currentBannerIndex + 1 }}/{{ banners.length }}
        </view>
      </view>
    </view>

    <!-- 首页有效公告通知条 -->
    <view v-if="notices.length" class="notice-strip-wrap">
      <swiper
        class="notice-swiper"
        vertical
        autoplay
        circular
        :interval="4000"
        :duration="350"
      >
        <swiper-item v-for="notice in notices" :key="notice.id">
          <view class="notice-strip" @tap="goNoticeDetail(notice.id)">
            <view :class="['notice-tag', notice.isTop === 1 ? 'is-top' : '']">
              {{ notice.isTop === 1 ? '置顶' : noticeCategoryLabel(notice.category) }}
            </view>
            <text class="notice-title">{{ notice.title }}</text>
            <text class="notice-more">查看 ›</text>
          </view>
        </swiper-item>
      </swiper>
    </view>

    <!-- 4 宫格快捷入口（真实图形图标，对齐设计稿 第 3 页顺序） -->
    <view class="quick-grid">
      <view
        v-for="entry in QUICK_ENTRIES"
        :key="entry.key"
        class="quick-item"
        @tap="handleQuickEntry(entry)"
      >
        <view :class="['quick-icon-box', entry.bgClass]">
          <image class="quick-icon-img" :src="entry.icon" mode="aspectFit" />
        </view>
        <text class="quick-label">{{ entry.label }}</text>
      </view>
    </view>

    <!-- 热门认证课程 -->
    <view class="section-block">
      <view class="section-header">
        <text class="section-title">热门认证课程</text>
        <view class="section-more" @tap="goCourseTab('')">
          <text>全部</text>
          <text class="more-arrow">›</text>
        </view>
      </view>

      <view class="course-list">
        <view
          v-for="course in displayCourses"
          :key="course.id"
          class="course-card"
          @tap="handleCourseTap(course)"
        >
          <view :class="['course-brand-box', (course.category || course.brand) === 'RedHat' ? 'is-redhat' : 'is-h3c']">
            <image
              class="course-brand-img"
              :src="(course.category || course.brand) === 'RedHat' ? '/static/images/icons/redhat.png' : '/static/images/icons/h3c.png'"
              mode="aspectFit"
            />
          </view>
          <view class="course-info">
            <view class="course-name">{{ course.shortTitle || course.name || course.title }}</view>
            <view v-if="course.deliveryDesc || course.subtitle" class="course-sub">{{ course.deliveryDesc || course.subtitle }}</view>
            <view class="course-meta">
              <text :class="['course-tag', (course.category || course.brand) === 'RedHat' ? 'is-redhat-tag' : '']">
                {{ course.tagText || ((course.category || course.brand) === 'RedHat' ? '红帽认证' : '线下开班') }}
              </text>
              <text v-if="course.priceFen" class="course-price">¥{{ formatYuan(course.priceFen) }}</text>
              <text v-if="course.hoursDesc || course.lessonHours" class="course-hours">{{ course.hoursDesc || course.lessonHours }}</text>
            </view>
          </view>
          <view class="course-cta-btn">去报名</view>
        </view>
      </view>
    </view>

    <!-- 热销产品推荐（2×2 卡片网格，真实产品图标，对齐设计稿 第 3 页） -->
    <view class="section-block">
      <view class="section-header">
        <text class="section-title">热销产品推荐</text>
        <view class="section-more" @tap="goMallTab('', '')">
          <text>更多</text>
          <text class="more-arrow">›</text>
        </view>
      </view>

      <view class="product-grid">
        <view
          v-for="product in displayProducts"
          :key="product.id"
          class="product-card"
          @tap="handleProductTap(product)"
        >
          <view :class="['product-top-badge', product.category === 'it_hw' ? 'is-it' : 'is-cloud']">
            {{ product.highlight || (product.category === 'it_hw' ? '政企正品渠道' : '弹性云端算力') }}
          </view>
          <view class="product-body">
            <view :class="['product-icon-box', product.category === 'it_hw' ? 'is-it' : 'is-cloud']">
              <image class="product-icon-img" :src="resolveProductIcon(product)" mode="aspectFit" />
            </view>
            <view class="product-name">{{ product.name }}</view>
          </view>
          <view class="product-footer">
            <text :class="['product-price', product.priceText === '企业询价' ? 'is-inquiry' : '']">
              {{ product.priceText || '企业询价' }}
            </text>
            <view :class="['product-btn', product.category === 'it_hw' ? 'is-it-btn' : '']">
              {{ product.category === 'it_hw' ? '联系顾问' : '立即咨询' }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="bottom-safe-spacer" />
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad, onPullDownRefresh } from '@dcloudio/uni-app'
import { getHomeInit, resolveMediaUrl } from '@/api/content'
import { useNavStore } from '@/store'

const navStore = useNavStore()

const currentBannerIndex = ref(0)
const banners = ref([])
const notices = ref([])
const hotCourses = ref([])
const hotProducts = ref([])
const brokenImages = reactive({})

const QUICK_ENTRIES = [
  { key: 'h3c', label: 'H3C课程', icon: '/static/images/icons/h3c.png', bgClass: 'q-blue', type: 'course', value: 'H3C' },
  { key: 'redhat', label: '红帽课程', icon: '/static/images/icons/redhat.png', bgClass: 'q-red', type: 'course', value: 'RedHat' },
  { key: 'cloud', label: '移动云电脑', icon: '/static/images/icons/cloud-pc.png', bgClass: 'q-cyan', type: 'mall', value: 'cloud' },
  { key: 'token', label: 'Token资源', icon: '/static/images/icons/ai-token.png', bgClass: 'q-purple', type: 'mall', value: 'cloud', keyword: 'Token' }
]

const LOCAL_BANNER_MAP = {
  company_intro: '/static/images/banner/company.jpg',
  craftsman_intro: '/static/images/banner/academy.jpg',
  course_tab: '/static/images/banner/course.jpg',
  product_tab: '/static/images/banner/product.jpg'
}

const DEFAULT_BANNERS = [
  {
    id: 1,
    title: '建策科技 · 企业简介',
    subtitle: '专注 ICT 认证培训与企业云产品服务',
    badgeText: '新三板挂牌 · 830868',
    themeStyle: 'blue',
    jumpType: 'company_intro',
    imageUrl: '/static/images/banner/company.jpg'
  },
  {
    id: 2,
    title: '南京工匠学院介绍',
    subtitle: '工业和工程数字技能赋能 · 精品视频课程',
    badgeText: '市总工会授牌 · 省级重点扶持',
    themeStyle: 'red',
    jumpType: 'craftsman_intro',
    imageUrl: '/static/images/banner/academy.jpg'
  }
]

// 方案示意卡片：仅在课程/商品表尚未建表返回空数组时展示，待课程/商品模块落库后自动切换真实数据
const PREVIEW_COURSES = [
  {
    id: 'preview-h3c',
    title: 'H3CNE / H3CSE 认证班',
    subtitle: '理论+实操 · 权威讲师授课',
    brand: 'H3C',
    tagText: '线下开班',
    lessonHours: '40~64课时',
    isPreview: true
  },
  {
    id: 'preview-rh',
    title: '红帽 RHCE / RHCSE 认证班',
    subtitle: '系统运维与实践 · 提薪利器',
    brand: 'RedHat',
    tagText: '名师带教',
    lessonHours: '48~56课时',
    isPreview: true
  }
]

const PREVIEW_PRODUCTS = [
  {
    id: 'preview-p1',
    name: '移动云电脑政企版',
    category: 'cloud',
    highlight: '4核8G 云端办公',
    icon: '/static/images/icons/cloud-pc.png',
    priceText: '¥99/月起',
    isPreview: true
  },
  {
    id: 'preview-p2',
    name: '移动云电脑进阶版',
    category: 'cloud',
    highlight: '8核16G 高性能',
    icon: '/static/images/icons/cloud-pc-pro.png',
    priceText: '¥199/月起',
    isPreview: true
  },
  {
    id: 'preview-p3',
    name: 'AI Token 资源包',
    category: 'cloud',
    highlight: '企业级算力额度',
    icon: '/static/images/icons/ai-token.png',
    priceText: '¥199起',
    isPreview: true
  },
  {
    id: 'preview-p4',
    name: 'IT网络设备采购',
    category: 'it_hw',
    highlight: '正品保障 · 批量询价',
    icon: '/static/images/icons/it-switch.png',
    priceText: '企业询价',
    isPreview: true
  }
]

const displayCourses = computed(() => (hotCourses.value.length ? hotCourses.value.slice(0, 2) : PREVIEW_COURSES))
const displayProducts = computed(() => (hotProducts.value.length ? hotProducts.value.slice(0, 4) : PREVIEW_PRODUCTS))

function markImageBroken(id) {
  if (id !== undefined && id !== null) {
    brokenImages[id] = true
  }
}

function getBannerImage(item) {
  if (item.resolvedImageUrl && !brokenImages[item.id]) {
    return item.resolvedImageUrl
  }
  return LOCAL_BANNER_MAP[item.jumpType] || '/static/images/banner/company.jpg'
}

function resolveProductIcon(product) {
  if (product.coverUrl) return resolveMediaUrl(product.coverUrl)
  if (product.icon) return product.icon
  const name = (product.name || '').toLowerCase()
  if (name.includes('token') || name.includes('ai')) return '/static/images/icons/ai-token.png'
  if (name.includes('进阶')) return '/static/images/icons/cloud-pc-pro.png'
  if (product.category === 'it_hw') return '/static/images/icons/it-switch.png'
  return '/static/images/icons/cloud-pc.png'
}

function isCraftsmanBanner(item) {
  return item.themeStyle === 'red' || item.jumpType === 'craftsman_intro'
}

function bannerThemeClass(item) {
  if (isCraftsmanBanner(item)) return 'theme-craftsman'
  if (item.themeStyle === 'indigo' || item.jumpType === 'course_tab') return 'theme-indigo'
  if (item.themeStyle === 'teal' || item.jumpType === 'product_tab') return 'theme-teal'
  return 'theme-blue'
}

function bannerCtaText(item) {
  const map = {
    company_intro: '了解企业',
    craftsman_intro: '学院详情',
    course_tab: '查看课程',
    product_tab: '进入商城',
    course_detail: '立即报名',
    product_detail: '查看产品'
  }
  return map[item.jumpType] || '立即查看'
}

function noticeCategoryLabel(category) {
  const map = {
    class_open: '开班',
    academy_news: '学院',
    platform: '公告'
  }
  return map[category] || '通知'
}

function formatYuan(fen) {
  const num = Number(fen || 0)
  return num % 100 === 0 ? String(num / 100) : (num / 100).toFixed(2)
}

function onSwiperChange(e) {
  currentBannerIndex.value = e.detail.current || 0
}

function goSearch() {
  uni.navigateTo({ url: '/pages/home/search' })
}

function goNoticeDetail(id) {
  if (!id) return
  uni.navigateTo({ url: `/pages/home/notice-detail?id=${id}` })
}

function goCourseTab(brand) {
  navStore.setCourseFilter(brand || '')
  uni.switchTab({ url: '/pages/course/index' })
}

function goMallTab(category, keyword) {
  navStore.setMallFilter(category || '', keyword || '')
  uni.switchTab({ url: '/pages/mall/index' })
}

function handleQuickEntry(entry) {
  if (entry.type === 'course') {
    goCourseTab(entry.value)
  } else {
    goMallTab(entry.value, entry.keyword || '')
  }
}

function handleBannerTap(item) {
  switch (item.jumpType) {
    case 'company_intro':
      uni.navigateTo({ url: '/pages/home/company-intro' })
      break
    case 'craftsman_intro':
      uni.navigateTo({ url: '/pages/home/academy-intro' })
      break
    case 'course_tab':
      goCourseTab('')
      break
    case 'product_tab':
      goMallTab('', '')
      break
    case 'course_detail':
      if (item.jumpTarget) {
        uni.navigateTo({
          url: `/pages/course/detail?id=${item.jumpTarget}`,
          fail: () => goCourseTab('')
        })
      } else {
        goCourseTab('')
      }
      break
    case 'product_detail':
      if (item.jumpTarget) {
        uni.navigateTo({
          url: `/pages/mall/detail?id=${item.jumpTarget}`,
          fail: () => goMallTab('', '')
        })
      } else {
        goMallTab('', '')
      }
      break
    case 'custom':
      if (item.jumpTarget) {
        uni.navigateTo({
          url: item.jumpTarget,
          fail: () => uni.showToast({ title: '目标页面暂未开放', icon: 'none' })
        })
      }
      break
    default:
      uni.navigateTo({ url: '/pages/home/company-intro' })
  }
}

function handleCourseTap(course) {
  if (course.isPreview) {
    goCourseTab(course.brand || '')
    return
  }
  uni.navigateTo({
    url: `/pages/course/detail?id=${course.id}`,
    fail: () => goCourseTab(course.brand || '')
  })
}

function handleProductTap(product) {
  if (product.isPreview) {
    goMallTab(product.category || '', '')
    return
  }
  uni.navigateTo({
    url: `/pages/mall/detail?id=${product.id}`,
    fail: () => goMallTab(product.category || '', '')
  })
}

async function fetchHomeData() {
  try {
    const res = await getHomeInit()
    const payload = res.data || {}
    const list = (payload.banners || []).map(item => ({
      ...item,
      resolvedImageUrl: item.imageUrl && item.imageUrl.startsWith('/static/')
        ? item.imageUrl
        : resolveMediaUrl(item.imageUrl)
    }))
    banners.value = list.length ? list : DEFAULT_BANNERS
    notices.value = payload.notices || []
    hotCourses.value = payload.hotCourses || []
    hotProducts.value = payload.hotProducts || []
    currentBannerIndex.value = 0
  } catch {
    if (!banners.value.length) {
      banners.value = DEFAULT_BANNERS
    }
  } finally {
    uni.stopPullDownRefresh()
  }
}

onLoad(() => {
  fetchHomeData()
})

onPullDownRefresh(() => {
  fetchHomeData()
})
</script>

<style scoped lang="scss">
.home-page {
  min-height: 100vh;
  background-color: #f5f7fa;
  padding-bottom: 24rpx;
}

.search-bar-wrap {
  background-color: #ffffff;
  padding: 12rpx 24rpx 16rpx;
}

.search-pill {
  height: 64rpx;
  border-radius: 32rpx;
  background-color: #f2f4f8;
  display: flex;
  align-items: center;
  padding: 0 24rpx;
  gap: 10rpx;
}

.search-icon {
  font-size: 28rpx;
  color: #86909c;
}

.search-placeholder {
  font-size: 24rpx;
  color: #86909c;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.banner-section {
  background: linear-gradient(180deg, #ffffff 0%, #f5f7fa 100%);
  padding: 4rpx 24rpx 14rpx;
}

.banner-box {
  position: relative;
  border-radius: 22rpx;
  overflow: hidden;
  box-shadow: 0 8rpx 22rpx rgba(13, 43, 107, 0.14);
}

.banner-swiper {
  width: 100%;
  height: 264rpx;
}

.banner-card {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 26rpx 30rpx;
  box-sizing: border-box;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.theme-blue {
  background: linear-gradient(135deg, #0c2766 0%, #1546a3 55%, #2364d2 100%);
}

.theme-craftsman {
  background: linear-gradient(135deg, #131c36 0%, #1d2b53 58%, #283b6e 100%);
}

.theme-indigo {
  background: linear-gradient(135deg, #1e286e 0%, #34449e 60%, #4b5cc4 100%);
}

.theme-teal {
  background: linear-gradient(135deg, #0b4f5a 0%, #0d7a7f 60%, #149e99 100%);
}

.banner-bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.banner-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(10, 32, 86, 0.72) 0%, rgba(10, 32, 86, 0.25) 60%, rgba(10, 32, 86, 0.04) 100%);

  &.is-craftsman {
    background: linear-gradient(90deg, rgba(15, 23, 52, 0.86) 0%, rgba(22, 34, 70, 0.52) 65%, rgba(22, 34, 70, 0.28) 100%);
  }
}

.banner-shield-img {
  position: absolute;
  right: 28rpx;
  top: 52%;
  transform: translateY(-50%);
  width: 124rpx;
  height: 124rpx;
  z-index: 2;
}

.banner-content {
  position: relative;
  z-index: 2;
  max-width: 76%;
}

.banner-badge {
  display: inline-block;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.16);
  border: 1rpx solid rgba(255, 255, 255, 0.24);
  color: #e6f0ff;
  font-size: 19rpx;
  margin-bottom: 12rpx;

  &.is-gold {
    background: rgba(243, 200, 103, 0.16);
    color: #f4d17a;
    border-color: rgba(243, 200, 103, 0.38);
  }
}

.banner-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.3;
  margin-bottom: 8rpx;
  text-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.18);
}

.banner-subtitle {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.88);
  line-height: 1.4;
  margin-bottom: 18rpx;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.banner-cta-row {
  display: flex;
}

.banner-cta {
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
  padding: 8rpx 22rpx;
  border-radius: 999rpx;
  background: rgba(22, 119, 255, 0.85);
  border: 1rpx solid rgba(147, 197, 253, 0.45);
  color: #ffffff;
  font-size: 21rpx;
  font-weight: 600;

  &.is-gold {
    background: rgba(243, 200, 103, 0.2);
    border-color: rgba(243, 200, 103, 0.55);
    color: #f6d580;
  }
}

.cta-arrow {
  font-size: 24rpx;
  line-height: 1;
}

.banner-counter {
  position: absolute;
  right: 18rpx;
  top: 16rpx;
  z-index: 3;
  padding: 3rpx 12rpx;
  border-radius: 999rpx;
  background: rgba(15, 23, 42, 0.48);
  color: rgba(255, 255, 255, 0.92);
  font-size: 19rpx;
}

.notice-strip-wrap {
  padding: 0 24rpx 14rpx;
}

.notice-swiper {
  height: 60rpx;
  background: #ffffff;
  border-radius: 14rpx;
  border: 1rpx solid #edf0f5;
}

.notice-strip {
  height: 60rpx;
  padding: 0 18rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.notice-tag {
  flex-shrink: 0;
  padding: 3rpx 10rpx;
  border-radius: 6rpx;
  background: #e6f4ff;
  color: #1677ff;
  font-size: 19rpx;
  font-weight: 600;

  &.is-top {
    background: #fff2e8;
    color: #d4380d;
  }
}

.notice-title {
  flex: 1;
  font-size: 23rpx;
  color: #1d2129;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.notice-more {
  flex-shrink: 0;
  font-size: 21rpx;
  color: #86909c;
}

.quick-grid {
  padding: 8rpx 24rpx 20rpx;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12rpx;
}

.quick-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
}

.quick-icon-box {
  width: 82rpx;
  height: 82rpx;
  border-radius: 22rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 10rpx rgba(15, 23, 42, 0.04);
}

.q-blue {
  background: #edf4ff;
}

.q-red {
  background: #fff1f0;
}

.q-cyan {
  background: #eaf7ff;
}

.q-purple {
  background: #f5f0ff;
}

.quick-icon-img {
  width: 52rpx;
  height: 52rpx;
}

.quick-label {
  font-size: 22rpx;
  color: #4e5969;
  font-weight: 500;
}

.section-block {
  padding: 0 24rpx 18rpx;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12rpx;
}

.section-title {
  font-size: 29rpx;
  font-weight: 700;
  color: #1d2129;
}

.section-more {
  display: inline-flex;
  align-items: center;
  gap: 4rpx;
  font-size: 23rpx;
  color: #86909c;
}

.more-arrow {
  font-size: 26rpx;
}

.course-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.course-card {
  background: #ffffff;
  border: 1rpx solid #edf0f5;
  border-radius: 18rpx;
  padding: 18rpx 20rpx;
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.course-brand-box {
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

.course-brand-img {
  width: 56rpx;
  height: 56rpx;
}

.course-info {
  flex: 1;
  min-width: 0;
}

.course-name {
  font-size: 26rpx;
  font-weight: 700;
  color: #1d2129;
  line-height: 1.35;
}

.course-sub {
  margin-top: 4rpx;
  font-size: 21rpx;
  color: #86909c;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.course-meta {
  margin-top: 8rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.course-tag {
  font-size: 19rpx;
  color: #1677ff;
  background: #e6f4ff;
  padding: 2rpx 10rpx;
  border-radius: 6rpx;

  &.is-redhat-tag {
    color: #cf1322;
    background: #fff1f0;
  }
}

.course-price {
  font-size: 23rpx;
  font-weight: 700;
  color: #e5484d;
}

.course-hours {
  font-size: 20rpx;
  color: #86909c;
}

.course-cta-btn {
  flex-shrink: 0;
  padding: 10rpx 22rpx;
  border-radius: 999rpx;
  background: #f96b24;
  color: #ffffff;
  font-size: 22rpx;
  font-weight: 600;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14rpx;
}

.product-card {
  background: #ffffff;
  border: 1rpx solid #edf0f5;
  border-radius: 18rpx;
  padding: 16rpx 18rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 176rpx;
}

.product-top-badge {
  font-size: 19rpx;
  padding: 3rpx 10rpx;
  border-radius: 6rpx;
  align-self: flex-start;

  &.is-cloud {
    background: #e6f4ff;
    color: #1677ff;
  }

  &.is-it {
    background: #f2f3f5;
    color: #4e5969;
  }
}

.product-body {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin: 14rpx 0;
}

.product-icon-box {
  width: 60rpx;
  height: 60rpx;
  border-radius: 14rpx;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;

  &.is-cloud {
    background: #f0f7ff;
  }

  &.is-it {
    background: #f2f4f8;
  }
}

.product-icon-img {
  width: 44rpx;
  height: 44rpx;
}

.product-name {
  font-size: 25rpx;
  font-weight: 700;
  color: #1d2129;
  line-height: 1.3;
}

.product-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6rpx;
}

.product-price {
  font-size: 24rpx;
  font-weight: 700;
  color: #e5484d;

  &.is-inquiry {
    font-size: 22rpx;
    color: #d46b08;
  }
}

.product-btn {
  padding: 6rpx 14rpx;
  border-radius: 999rpx;
  background: #f96b24;
  color: #ffffff;
  font-size: 19rpx;
  font-weight: 600;

  &.is-it-btn {
    background: #1677ff;
  }
}

.bottom-safe-spacer {
  height: 16rpx;
}
</style>
