<template>
  <view class="academy-intro-page">
    <!-- 顶部沉稳深靛蓝鎏金荣誉横幅（真实建筑背景 + 金色盾牌徽章，对齐设计稿 第 6 页中间） -->
    <view class="honor-hero">
      <image class="honor-bg-img" src="/static/images/banner/academy.jpg" mode="aspectFill" />
      <view class="honor-overlay" />
      <view class="honor-inner">
        <image class="honor-shield-img" src="/static/images/icons/craftsman-shield.png" mode="aspectFit" />
        <view class="honor-title">{{ intro.title || '南京工匠学院' }}</view>
        <view class="honor-sub">
          {{ content.awardTitle || '南京市总工会授牌资质' }} · {{ content.supportLevel || '江苏省重点扶持名额' }}
        </view>
        <view class="honor-metrics">
          <view class="hm-item">
            <text class="hm-num">{{ content.plannedCourseCount || 20 }}+</text>
            <text class="hm-label">首批规划课程</text>
          </view>
          <view class="hm-divider" />
          <view class="hm-item">
            <text class="hm-num">市总工会</text>
            <text class="hm-label">官方授牌资质</text>
          </view>
          <view class="hm-divider" />
          <view class="hm-item">
            <text class="hm-num">双模式</text>
            <text class="hm-label">站内点播/外链</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 学院概况 -->
    <view class="white-card">
      <view class="card-title-row">
        <view class="title-bar" />
        <text class="card-title">学院概况</text>
      </view>
      <view class="overview-text">
        {{ content.overview || '南京工匠学院是由南京市总工会授牌认定的产业工人技能赋能平台，2026 年入选江苏省重点扶持建设名单。依托建策科技二十余年 ICT 行业认证培训与真机实训积淀，围绕网络架构与故障排错、Linux 运维自动化、云计算与 AI 办公提效等紧缺技能方向，打造「线上高清视频课程 + 线下实训工作坊」双轨赋能体系，助力企事业单位职工成长为新时代高技能数字工匠。' }}
      </view>
    </view>

    <!-- 授牌资质与核心优势 2×2 -->
    <view class="white-card">
      <view class="card-title-row">
        <view class="title-bar" />
        <text class="card-title">授牌资质与核心优势</text>
      </view>
      <view class="adv-grid">
        <view v-for="(card, idx) in advantageCards" :key="idx" class="adv-item">
          <view class="adv-dot" />
          <view class="adv-title">{{ card.title }}</view>
          <view class="adv-desc">{{ card.desc }}</view>
        </view>
      </view>
    </view>

    <!-- 重点赋能方向 -->
    <view v-if="directions.length" class="white-card">
      <view class="card-title-row">
        <view class="title-bar" />
        <text class="card-title">重点赋能方向</text>
      </view>
      <view class="dir-chips">
        <view v-for="dir in directions" :key="dir" class="dir-chip">{{ dir }}</view>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="consult-btn" @tap="contactAcademy">学院咨询</view>
      <view class="browse-btn" @tap="goAcademyCourses">浏览工匠学院课程</view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getIntroDetail } from '@/api/content'

const intro = ref({ title: '南京工匠学院', content: {} })
const companyContact = ref({ hotline: '025-86208368', wechat: 'jiance_edu01' })
const content = computed(() => intro.value.content || {})

const directions = computed(() => {
  const list = content.value.directions
  return Array.isArray(list) && list.length
    ? list
    : ['网络运维', 'Linux 系统', '云与 AI 赋能', '安全与实操']
})

const advantageCards = computed(() => {
  const award = content.value.awardTitle || '市总工会授牌资质'
  const support = content.value.supportLevel || '省级重点扶持名额'
  const advList = Array.isArray(content.value.advantages) ? content.value.advantages : []
  return [
    {
      title: award,
      desc: advList[0] || '官方认证授牌基地，面向南京市工会职工技能提升。'
    },
    {
      title: support,
      desc: advList[1] || '入选江苏省重点扶持计划，持续开展高质量发展数字化实训。'
    },
    {
      title: '视频点播 / 外链双模式',
      desc: advList[2] || '支持站内高清视频点播，并兼容小鹅通与百度网盘课件直达。'
    },
    {
      title: '实训基地线下联动',
      desc: advList[3] || '依托建策科技真机实验室，支撑工会与企业定制化现场实训。'
    }
  ]
})

async function loadData() {
  try {
    const [academyRes, companyRes] = await Promise.all([
      getIntroDetail('craftsman_academy'),
      getIntroDetail('company_profile').catch(() => null)
    ])
    if (academyRes && academyRes.data) {
      intro.value = academyRes.data
    }
    if (companyRes && companyRes.data && companyRes.data.content) {
      companyContact.value = {
        hotline: companyRes.data.content.hotline || '025-86208368',
        wechat: companyRes.data.content.wechat || 'jiance_edu01'
      }
    }
  } catch {
    // 保持默认兜底展示
  }
}

function contactAcademy() {
  uni.showActionSheet({
    itemList: [`拨打咨询热线 ${companyContact.value.hotline}`, `复制客服微信 ${companyContact.value.wechat}`],
    success: ({ tapIndex }) => {
      if (tapIndex === 0) {
        uni.makePhoneCall({ phoneNumber: companyContact.value.hotline })
      } else {
        uni.setClipboardData({
          data: companyContact.value.wechat,
          success: () => uni.showToast({ title: '微信号已复制', icon: 'success' })
        })
      }
    }
  })
}

function goAcademyCourses() {
  uni.switchTab({ url: '/pages/academy/index' })
}

onLoad(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.academy-intro-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20rpx 24rpx 160rpx;
  box-sizing: border-box;
}

.honor-hero {
  position: relative;
  overflow: hidden;
  border-radius: 22rpx;
  padding: 32rpx 26rpx 26rpx;
  background: linear-gradient(145deg, #131c36 0%, #1d2b53 56%, #283b6e 100%);
  color: #ffffff;
  margin-bottom: 20rpx;
  box-shadow: 0 10rpx 24rpx rgba(19, 28, 54, 0.2);
}

.honor-bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0.45;
}

.honor-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(16, 24, 52, 0.55) 0%, rgba(16, 24, 52, 0.82) 100%);
}

.honor-inner {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.honor-shield-img {
  width: 112rpx;
  height: 112rpx;
}

.honor-title {
  margin-top: 20rpx;
  font-size: 38rpx;
  font-weight: 800;
  letter-spacing: 2rpx;
}

.honor-sub {
  margin-top: 10rpx;
  font-size: 23rpx;
  color: #f8d878;
  text-align: center;
}

.honor-metrics {
  width: 100%;
  margin-top: 28rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.14);
  display: flex;
  align-items: center;
  justify-content: space-around;
}

.hm-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
}

.hm-num {
  font-size: 28rpx;
  font-weight: 700;
  color: #ffffff;
}

.hm-label {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.72);
}

.hm-divider {
  width: 1rpx;
  height: 44rpx;
  background: rgba(255, 255, 255, 0.16);
}

.white-card {
  background: #ffffff;
  border-radius: 22rpx;
  padding: 26rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(15, 23, 42, 0.04);
}

.card-title-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 18rpx;
}

.title-bar {
  width: 6rpx;
  height: 24rpx;
  border-radius: 4rpx;
  background: #1677ff;
}

.card-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #1d2129;
}

.overview-text {
  font-size: 25rpx;
  line-height: 1.75;
  color: #4e5969;
  white-space: pre-line;
}

.adv-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14rpx;
}

.adv-item {
  background: #f7f8fa;
  border: 1rpx solid #eef0f4;
  border-radius: 14rpx;
  padding: 18rpx;
}

.adv-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #d99b26;
  margin-bottom: 10rpx;
}

.adv-title {
  font-size: 24rpx;
  font-weight: 700;
  color: #1d2129;
  margin-bottom: 6rpx;
}

.adv-desc {
  font-size: 20rpx;
  line-height: 1.5;
  color: #86909c;
}

.dir-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.dir-chip {
  padding: 8rpx 20rpx;
  border-radius: 999rpx;
  background: #e6f4ff;
  color: #1677ff;
  font-size: 22rpx;
  font-weight: 500;
}

.bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 16rpx 24rpx calc(16rpx + env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1rpx solid #eaedf2;
  display: flex;
  gap: 16rpx;
}

.consult-btn {
  width: 200rpx;
  height: 80rpx;
  border-radius: 40rpx;
  background: #f2f3f5;
  color: #4e5969;
  font-size: 25rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.browse-btn {
  flex: 1;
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
