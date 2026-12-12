<template>
  <view class="placeholder-page">
    <view class="academy-banner" @tap="goIntro">
      <view class="badge">市总工会授牌 · 省级重点扶持</view>
      <view class="title">南京工匠学院</view>
      <view class="desc">赋能全市工会职工数字技能跃升</view>
      <view class="cta">查看学院资质与详情 ›</view>
    </view>

    <view class="placeholder-card">
      <view class="card-title">工匠学院视频课程</view>
      <view class="card-desc">视频课程列表、站内 HLS 点播与外链学习页将在 `academy` 模块开发中接入。</view>
    </view>
  </view>
</template>

<script setup>
function goIntro() {
  uni.navigateTo({ url: '/pages/home/academy-intro' })
}
</script>

<style scoped lang="scss">
.placeholder-page {
  min-height: 100vh;
  background: #f4f6fa;
  padding: 24rpx;
  box-sizing: border-box;
}

.academy-banner {
  border-radius: 24rpx;
  padding: 36rpx 30rpx;
  background: linear-gradient(135deg, #141e3c 0%, #24376b 100%);
  color: #ffffff;
  margin-bottom: 24rpx;
}

.badge {
  display: inline-block;
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(248, 216, 120, 0.2);
  color: #f8d878;
  font-size: 20rpx;
}

.title {
  margin-top: 16rpx;
  font-size: 38rpx;
  font-weight: 800;
}

.desc {
  margin-top: 8rpx;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
}

.cta {
  margin-top: 22rpx;
  display: inline-block;
  padding: 10rpx 24rpx;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #f3c65f 0%, #e4a93b 100%);
  color: #1f2937;
  font-size: 23rpx;
  font-weight: 600;
}

.placeholder-card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 36rpx 28rpx;
  text-align: center;
}

.card-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #0f172a;
}

.card-desc {
  margin-top: 12rpx;
  font-size: 24rpx;
  line-height: 1.7;
  color: #64748b;
}
</style>
