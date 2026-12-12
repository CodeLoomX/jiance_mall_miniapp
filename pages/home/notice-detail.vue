<template>
  <view class="notice-detail-page">
    <view v-if="loading" class="state-box">正在加载公告内容...</view>
    <view v-else-if="!notice" class="state-box">公告不存在或已下线</view>
    <view v-else class="article-card">
      <view class="meta-badges">
        <text v-if="notice.isTop === 1" class="top-tag">置顶</text>
        <text class="cat-tag">{{ categoryLabel(notice.category) }}</text>
      </view>
      <view class="article-title">{{ notice.title }}</view>
      <view class="article-meta">
        <text>发布时间：{{ formatTime(notice.publishTime) }}</text>
        <text v-if="notice.expireTime">有效期至：{{ formatDate(notice.expireTime) }}</text>
      </view>
      <view v-if="notice.summary" class="summary-callout">
        {{ notice.summary }}
      </view>
      <view class="article-body">
        {{ notice.content }}
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getNoticeDetail } from '@/api/content'

const loading = ref(true)
const notice = ref(null)

function categoryLabel(cat) {
  const map = {
    class_open: '开班通知',
    academy_news: '学院动态',
    platform: '平台公告'
  }
  return map[cat] || '平台通知'
}

function formatTime(val) {
  if (!val) return '-'
  return String(val).replace('T', ' ').slice(0, 16)
}

function formatDate(val) {
  if (!val) return '长期有效'
  return String(val).slice(0, 10)
}

onLoad(async options => {
  const id = options && options.id
  if (!id) {
    loading.value = false
    return
  }
  try {
    const res = await getNoticeDetail(id)
    notice.value = res.data || null
  } catch {
    notice.value = null
  } finally {
    loading.value = false
  }
})
</script>

<style scoped lang="scss">
.notice-detail-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 22rpx;
  box-sizing: border-box;
}

.state-box {
  padding: 120rpx 0;
  text-align: center;
  font-size: 26rpx;
  color: #86909c;
}

.article-card {
  background: #ffffff;
  border: 1rpx solid #eaedf2;
  border-radius: 20rpx;
  padding: 30rpx 26rpx;
}

.meta-badges {
  display: flex;
  align-items: center;
  gap: 10rpx;
  margin-bottom: 14rpx;
}

.top-tag {
  padding: 3rpx 12rpx;
  border-radius: 6rpx;
  background: #fff2e8;
  color: #d4380d;
  font-size: 20rpx;
  font-weight: 600;
}

.cat-tag {
  padding: 3rpx 12rpx;
  border-radius: 6rpx;
  background: #e6f4ff;
  color: #1677ff;
  font-size: 20rpx;
  font-weight: 500;
}

.article-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #1d2129;
  line-height: 1.45;
}

.article-meta {
  margin-top: 14rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #f2f3f5;
  display: flex;
  flex-wrap: wrap;
  gap: 24rpx;
  font-size: 22rpx;
  color: #86909c;
}

.summary-callout {
  margin-top: 22rpx;
  padding: 18rpx 20rpx;
  border-radius: 12rpx;
  background: #f7f8fa;
  border-left: 6rpx solid #1677ff;
  font-size: 24rpx;
  line-height: 1.65;
  color: #4e5969;
}

.article-body {
  margin-top: 24rpx;
  font-size: 27rpx;
  line-height: 1.9;
  color: #1d2129;
  white-space: pre-wrap;
}
</style>
