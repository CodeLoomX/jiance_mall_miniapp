<template>
  <view class="placeholder-page">
    <view class="placeholder-card">
      <view class="badge">A 模块 · 产品商城</view>
      <view class="title">云产品与政企 IT 商城</view>
      <view v-if="filterTip" class="filter-tip">已从首页携带筛选条件：{{ filterTip }}</view>
      <view class="desc">移动云电脑、AI Token 与 IT 设备列表、在线询价与顾问弹窗将由商品模块接入。</view>
      <view class="back-btn" @tap="backHome">返回首页</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useNavStore } from '@/store'

const navStore = useNavStore()
const filterTip = ref('')

onShow(() => {
  const { category, keyword } = navStore.consumeMallFilter()
  const parts = []
  if (category) parts.push(category === 'it_hw' ? 'IT产品' : '云产品')
  if (keyword) parts.push(keyword)
  if (parts.length) {
    filterTip.value = parts.join(' / ')
  }
})

function backHome() {
  uni.switchTab({ url: '/pages/home/index' })
}
</script>

<style scoped lang="scss">
.placeholder-page {
  min-height: 100vh;
  background: #f4f6fa;
  padding: 40rpx 28rpx;
  box-sizing: border-box;
}

.placeholder-card {
  background: #ffffff;
  border-radius: 22rpx;
  padding: 44rpx 32rpx;
  text-align: center;
  box-shadow: 0 4rpx 16rpx rgba(15, 23, 42, 0.05);
}

.badge {
  display: inline-block;
  padding: 6rpx 18rpx;
  border-radius: 999rpx;
  background: #f0fdfa;
  color: #0d9488;
  font-size: 22rpx;
  font-weight: 600;
}

.title {
  margin-top: 20rpx;
  font-size: 34rpx;
  font-weight: 700;
  color: #0f172a;
}

.filter-tip {
  margin-top: 16rpx;
  font-size: 24rpx;
  color: #0d9488;
}

.desc {
  margin-top: 16rpx;
  font-size: 25rpx;
  line-height: 1.7;
  color: #64748b;
}

.back-btn {
  margin: 36rpx auto 0;
  width: 260rpx;
  height: 76rpx;
  border-radius: 38rpx;
  background: #1677ff;
  color: #ffffff;
  font-size: 26rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
