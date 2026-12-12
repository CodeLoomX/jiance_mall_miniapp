<template>
  <view class="company-page">
    <!-- 顶部品牌主卡（对齐设计稿 第 3 页右侧：官方图形 Logo + 深色科技风） -->
    <view class="hero-section">
      <view class="brand-emblem-card">
        <image class="brand-logo-img" src="/static/images/brand/jiance-logo.png" mode="aspectFit" />
      </view>
      <view class="hero-tagline">认证培训 · 云产品服务</view>
      <view class="hero-website">{{ content.website || 'www.jiancenj.com' }}</view>
    </view>

    <!-- 公司概况 -->
    <view class="dark-card">
      <view class="card-title-row">
        <view class="title-bar" />
        <text class="card-title">公司概况</text>
      </view>
      <view class="summary-text">
        {{ content.summary || '建策科技专注于 IT 认证培训与云产品服务，主营 H3C 与红帽认证线下实训课程，同时提供移动云电脑、AI Token 及政企 IT 产品服务。' }}
      </view>
      <view v-if="content.tags && content.tags.length" class="tag-row">
        <view v-for="tag in content.tags" :key="tag" class="tech-tag">{{ tag }}</view>
      </view>
    </view>

    <!-- 核心业务 2×2 -->
    <view class="dark-card">
      <view class="card-title-row">
        <view class="title-bar" />
        <text class="card-title">核心业务</text>
      </view>
      <view class="biz-grid">
        <view v-for="item in CORE_BUSINESSES" :key="item.title" class="biz-item">
          <view class="biz-head">
            <image class="biz-icon-img" :src="item.icon" mode="aspectFit" />
            <text class="biz-name">{{ item.title }}</text>
          </view>
          <view class="biz-desc">{{ item.desc }}</view>
        </view>
      </view>
    </view>

    <!-- 服务方式 -->
    <view class="dark-card">
      <view class="card-title-row">
        <view class="title-bar" />
        <text class="card-title">服务方式</text>
      </view>
      <view class="service-chips">
        <view class="service-chip">线下实训开班</view>
        <view class="service-chip">课程在线支付</view>
        <view class="service-chip">顾问一对一咨询</view>
      </view>
    </view>

    <!-- 实训中心与联络信息 -->
    <view class="dark-card">
      <view class="card-title-row">
        <view class="title-bar" />
        <text class="card-title">实训中心与联络</text>
      </view>
      <view class="contact-list">
        <view class="contact-row" @tap="callHotline">
          <text class="contact-label">咨询热线</text>
          <text class="contact-value highlight">{{ content.hotline || '025-86208368' }}</text>
        </view>
        <view class="contact-row" @tap="copyWechat">
          <text class="contact-label">客服微信号</text>
          <text class="contact-value highlight">{{ content.wechat || 'jiance_edu01' }}（点击复制）</text>
        </view>
        <view class="contact-row">
          <text class="contact-label">接待时间</text>
          <text class="contact-value">{{ content.workHours || '周一至周日 09:00 - 18:30' }}</text>
        </view>
        <view class="contact-row">
          <text class="contact-label">实训地址</text>
          <text class="contact-value">{{ content.address || '南京市雨花台区软件大道180号建策实训中心' }}</text>
        </view>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="btn-outline" @tap="openContactActions">联系客服</view>
      <view class="btn-primary" @tap="goVisitBooking">预约到访</view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getIntroDetail, resolveMediaUrl } from '@/api/content'

const intro = ref({ title: '建策科技', content: {} })
const content = computed(() => intro.value.content || {})

const CORE_BUSINESSES = [
  { icon: '/static/images/icons/h3c.png', title: 'H3C 认证培训', desc: 'H3CNE / H3CSE / H3CIE / WLAN / H3CPME' },
  { icon: '/static/images/icons/redhat.png', title: '红帽认证培训', desc: 'RHCE / RHCSE 线下实训与考证带教' },
  { icon: '/static/images/icons/cloud-pc.png', title: '移动云电脑', desc: '政企办公 · 弹性云桌面与运维方案' },
  { icon: '/static/images/icons/it-switch.png', title: 'Token 与 IT 产品', desc: 'AI 算力资源包 · 数通硬件正品供货' }
]

async function loadProfile() {
  try {
    const res = await getIntroDetail('company_profile')
    if (res.data) {
      intro.value = res.data
    }
  } catch {
    // 保留默认静态兜底展示
  }
}

function callHotline() {
  const phone = content.value.hotline || '025-86208368'
  uni.makePhoneCall({ phoneNumber: phone })
}

function copyWechat() {
  const wx = content.value.wechat || 'jiance_edu01'
  uni.setClipboardData({
    data: wx,
    success: () => uni.showToast({ title: '微信号已复制', icon: 'success' })
  })
}

function openContactActions() {
  const items = ['拨打咨询热线', '复制客服微信号']
  if (content.value.qrcodeUrl) {
    items.push('查看客服微信二维码')
  }
  uni.showActionSheet({
    itemList: items,
    success: ({ tapIndex }) => {
      if (tapIndex === 0) {
        callHotline()
      } else if (tapIndex === 1) {
        copyWechat()
      } else if (tapIndex === 2 && content.value.qrcodeUrl) {
        uni.previewImage({ urls: [resolveMediaUrl(content.value.qrcodeUrl)] })
      }
    }
  })
}

function goVisitBooking() {
  uni.switchTab({ url: '/pages/mine/index' })
}

onLoad(() => {
  loadProfile()
})
</script>

<style scoped lang="scss">
.company-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #091329 0%, #0e1d3b 52%, #0a142a 100%);
  color: #e2e8f0;
  padding: 20rpx 26rpx 190rpx;
  box-sizing: border-box;
}

.hero-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12rpx 0 26rpx;
}

.brand-emblem-card {
  width: 340rpx;
  height: 150rpx;
  padding: 18rpx 26rpx;
  border-radius: 22rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10rpx 28rpx rgba(22, 119, 255, 0.24);
}

.brand-logo-img {
  width: 280rpx;
  height: 112rpx;
}

.hero-tagline {
  margin-top: 20rpx;
  font-size: 30rpx;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 2rpx;
}

.hero-website {
  margin-top: 6rpx;
  font-size: 23rpx;
  color: #7ab8ff;
}

.dark-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1rpx solid rgba(148, 163, 184, 0.12);
  border-radius: 20rpx;
  padding: 22rpx 24rpx;
  margin-bottom: 18rpx;
}

.card-title-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
  margin-bottom: 14rpx;
}

.title-bar {
  width: 6rpx;
  height: 24rpx;
  border-radius: 4rpx;
  background: #60a5fa;
}

.card-title {
  font-size: 27rpx;
  font-weight: 700;
  color: #f8fafc;
}

.summary-text {
  font-size: 24rpx;
  line-height: 1.7;
  color: #cbd5e1;
}

.tag-row {
  margin-top: 14rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.tech-tag {
  padding: 5rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(96, 165, 250, 0.12);
  border: 1rpx solid rgba(96, 165, 250, 0.25);
  color: #93c5fd;
  font-size: 20rpx;
}

.biz-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14rpx;
}

.biz-item {
  background: rgba(9, 19, 41, 0.5);
  border: 1rpx solid rgba(148, 163, 184, 0.12);
  border-radius: 14rpx;
  padding: 16rpx 18rpx;
}

.biz-head {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 8rpx;
}

.biz-icon-img {
  width: 34rpx;
  height: 34rpx;
  flex-shrink: 0;
}

.biz-name {
  font-size: 24rpx;
  font-weight: 600;
  color: #f8fafc;
}

.biz-desc {
  font-size: 20rpx;
  line-height: 1.45;
  color: #94a3b8;
}

.service-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.service-chip {
  padding: 10rpx 20rpx;
  border-radius: 999rpx;
  background: rgba(22, 119, 255, 0.16);
  border: 1rpx solid rgba(96, 165, 250, 0.26);
  color: #bfdbfe;
  font-size: 22rpx;
}

.contact-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.contact-row {
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
  font-size: 23rpx;
}

.contact-label {
  color: #94a3b8;
  flex-shrink: 0;
}

.contact-value {
  color: #e2e8f0;
  text-align: right;

  &.highlight {
    color: #7ab8ff;
  }
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 18rpx 26rpx calc(18rpx + env(safe-area-inset-bottom));
  background: rgba(9, 19, 41, 0.96);
  border-top: 1rpx solid rgba(148, 163, 184, 0.14);
  display: flex;
  gap: 18rpx;
}

.btn-outline {
  flex: 1;
  height: 80rpx;
  border-radius: 40rpx;
  border: 1rpx solid rgba(148, 163, 184, 0.4);
  color: #f8fafc;
  font-size: 27rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-primary {
  flex: 1.3;
  height: 80rpx;
  border-radius: 40rpx;
  background: #1677ff;
  color: #ffffff;
  font-size: 27rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
