<template>
  <view class="detail-page">
    <view v-if="loading" class="state-box">正在加载课程详情...</view>
    <view v-else-if="!course" class="state-box">课程不存在或已下架</view>

    <template v-else>
      <!-- 深蓝顶部认证英雄头（对齐方案 PDF 第 4 页中间） -->
      <view :class="['hero-card', course.category === 'RedHat' ? 'is-redhat' : 'is-h3c']">
        <view class="hero-top-row">
          <view class="hero-badge">
            {{ course.category === 'RedHat' ? '红帽官方授权实训' : 'H3C 授权实训中心' }}
          </view>
        </view>
        <view class="hero-main-row">
          <view class="hero-text">
            <view class="hero-title">{{ course.name }}</view>
            <view class="hero-chips">
              <text class="hero-chip">{{ course.deliveryDesc || '线下开班 · 面授实训' }}</text>
              <text class="hero-chip">{{ course.hoursDesc }}</text>
            </view>
          </view>
          <image
            class="hero-emblem"
            :src="course.category === 'RedHat' ? '/static/images/icons/redhat.png' : '/static/images/icons/h3c.png'"
            mode="aspectFit"
          />
        </view>
      </view>

      <!-- 基本信息 -->
      <view class="white-card">
        <view class="card-title-row">
          <view class="title-bar" />
          <text class="card-title">基本信息</text>
        </view>
        <view class="info-rows">
          <view class="info-row">
            <text class="info-label">培训费用</text>
            <view class="info-val-right">
              <text class="fee-text">¥{{ formatYuan(course.priceFen) }}</text>
              <text class="fee-tag">官方标准学费</text>
            </view>
          </view>
          <view class="info-row">
            <text class="info-label">适合人群</text>
            <text class="info-val">{{ course.audience || 'IT 运维与网络技术从业人员' }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">课时安排</text>
            <text class="info-val">{{ course.hoursDesc }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">授课方式</text>
            <text class="info-val">{{ course.deliveryDesc || '线下实训 · 近期开班' }}</text>
          </view>
        </view>
      </view>

      <!-- 课程简介 -->
      <view class="white-card">
        <view class="card-title-row">
          <view class="title-bar" />
          <text class="card-title">课程简介</text>
        </view>
        <view class="intro-text">
          {{ course.intro || '系统化课程讲解结合真实机架实操训练，由原厂认证讲师全程面授带教。' }}
        </view>
      </view>

      <!-- 选择班期 -->
      <view class="white-card">
        <view class="card-title-row">
          <view class="title-bar" />
          <text class="card-title">选择班期</text>
        </view>

        <view v-if="!schedules.length" class="empty-schedule">
          近期暂无排期，欢迎点击左下角「联系客服」预约下一期开班通知。
        </view>

        <template v-else>
          <view class="schedule-chips">
            <view
              v-for="item in schedules"
              :key="item.id"
              :class="[
                'schedule-chip',
                { 'is-selected': selectedScheduleId === item.id, 'is-disabled': !item.canEnroll }
              ]"
              @tap="selectSchedule(item)"
            >
              <text v-if="selectedScheduleId === item.id" class="check-mark">✓</text>
              <text>{{ item.scheduleName }}</text>
              <text v-if="!item.canEnroll" class="full-tag">已满</text>
            </view>
          </view>

          <view v-if="selectedSchedule" class="schedule-detail-box">
            <view class="sd-line">
              <text class="sd-label">开班时间：</text>
              <text class="sd-val">{{ selectedSchedule.startDate }}</text>
              <text :class="['sd-status', scheduleStatusClass(selectedSchedule.enrollStatus)]">
                {{ scheduleStatusLabel(selectedSchedule.enrollStatus) }}
              </text>
            </view>
            <view class="sd-line">
              <text class="sd-label">实训地点：</text>
              <text class="sd-val">{{ selectedSchedule.location }}</text>
            </view>
            <view class="sd-line">
              <text class="sd-label">招生进度：</text>
              <text class="sd-val">
                已报 {{ selectedSchedule.enrolledCount }}/{{ selectedSchedule.capacity }} 人（剩余 {{ selectedSchedule.remainingCount }} 席）
              </text>
            </view>
          </view>
        </template>
      </view>

      <!-- 学员意向信息（不涉及支付，供后续订单模块对接） -->
      <view class="white-card">
        <view class="card-title-row">
          <view class="title-bar" />
          <text class="card-title">报名信息</text>
        </view>
        <view class="form-item">
          <text class="form-label">学员姓名</text>
          <input
            v-model="studentName"
            class="form-input"
            placeholder="请输入真实姓名"
            maxlength="30"
          />
        </view>
        <view class="form-item">
          <text class="form-label">联系电话</text>
          <input
            v-model="studentPhone"
            class="form-input"
            type="number"
            placeholder="请输入 11 位手机号，便于教务联系排班"
            maxlength="11"
          />
        </view>
        <view class="form-item">
          <text class="form-label">备注说明（选填）</text>
          <input
            v-model="buyerRemark"
            class="form-input"
            placeholder="例如：需要发票 / 企业团报人数"
            maxlength="100"
          />
        </view>
      </view>

      <!-- 底部栏（不拉起微信支付） -->
      <view class="bottom-bar">
        <view class="contact-btn" @tap="contactAdvisor">联系客服</view>
        <view class="total-box">
          <text class="total-label">合计：</text>
          <text class="total-fee">¥{{ formatYuan(course.priceFen) }}</text>
        </view>
        <view
          :class="['submit-btn', { 'is-disabled': schedules.length > 0 && !selectedSchedule }]"
          @tap="handleReserveClick"
        >预约报名</view>
      </view>
    </template>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getMiniappCourseDetail } from '@/api/course'
import { getIntroDetail } from '@/api/content'

const loading = ref(true)
const course = ref(null)
const selectedScheduleId = ref(null)
const studentName = ref('')
const studentPhone = ref('')
const buyerRemark = ref('')
const companyContact = ref({ hotline: '025-86208368', wechat: 'jiance_edu01' })

const schedules = computed(() => (course.value && course.value.schedules) || [])
const selectedSchedule = computed(() =>
  schedules.value.find(item => item.id === selectedScheduleId.value) || null
)

function formatYuan(fen) {
  const num = Number(fen || 0)
  const yuan = num / 100
  return num % 100 === 0
    ? yuan.toLocaleString('zh-CN')
    : yuan.toLocaleString('zh-CN', { minimumFractionDigits: 2 })
}

function scheduleStatusLabel(status) {
  const map = { open: '招生中', nearly_full: '即将满班', full: '已满班', closed: '已截止' }
  return map[status] || status || ''
}

function scheduleStatusClass(status) {
  if (status === 'open') return 'is-open'
  if (status === 'nearly_full') return 'is-nearly'
  return 'is-full'
}

function selectSchedule(item) {
  if (!item.canEnroll) {
    uni.showToast({ title: '该班期已满班，请选择其他班期', icon: 'none' })
    return
  }
  selectedScheduleId.value = item.id
}

function contactAdvisor() {
  uni.showActionSheet({
    itemList: [
      `拨打教务热线 ${companyContact.value.hotline}`,
      `复制教务微信 ${companyContact.value.wechat}`
    ],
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

function handleReserveClick() {
  if (schedules.value.length > 0 && !selectedSchedule.value) {
    uni.showToast({ title: '请先选择可选班期', icon: 'none' })
    return
  }
  if (!studentName.value.trim()) {
    uni.showToast({ title: '请填写学员姓名', icon: 'none' })
    return
  }
  if (!/^1\d{10}$/.test(studentPhone.value.trim())) {
    uni.showToast({ title: '请输入正确的 11 位手机号', icon: 'none' })
    return
  }
  const scheduleTip = selectedSchedule.value
    ? `「${selectedSchedule.value.scheduleName}（${selectedSchedule.value.startDate}）」`
    : '「近期排期」'
  uni.showModal({
    title: '报名意向已校验',
    content: `已选课程：${course.value.name} ${scheduleTip}。\n当前版本暂未接入在线微信支付，您可直接联系教务顾问（${companyContact.value.hotline}）为您预留席位。`,
    confirmText: '联系教务',
    cancelText: '知道了',
    success: res => {
      if (res.confirm) {
        contactAdvisor()
      }
    }
  })
}

onLoad(async options => {
  const id = options && options.id
  if (!id) {
    loading.value = false
    return
  }
  try {
    const [detailRes, introRes] = await Promise.all([
      getMiniappCourseDetail(id),
      getIntroDetail('company_profile').catch(() => null)
    ])
    course.value = detailRes.data || null
    const firstOpen = schedules.value.find(item => item.canEnroll)
    if (firstOpen) {
      selectedScheduleId.value = firstOpen.id
    }
    if (introRes && introRes.data && introRes.data.content) {
      companyContact.value = {
        hotline: introRes.data.content.hotline || '025-86208368',
        wechat: introRes.data.content.wechat || 'jiance_edu01'
      }
    }
  } catch {
    course.value = null
  } finally {
    loading.value = false
  }
})
</script>

<style scoped lang="scss">
.detail-page {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20rpx 24rpx 170rpx;
  box-sizing: border-box;
}

.state-box {
  padding: 140rpx 0;
  text-align: center;
  font-size: 26rpx;
  color: #86909c;
}

.hero-card {
  border-radius: 22rpx;
  padding: 28rpx 28rpx 30rpx;
  color: #ffffff;
  margin-bottom: 20rpx;

  &.is-h3c {
    background: linear-gradient(135deg, #0c2766 0%, #1546a3 58%, #2364d2 100%);
    box-shadow: 0 10rpx 24rpx rgba(13, 43, 107, 0.18);
  }

  &.is-redhat {
    background: linear-gradient(135deg, #6b1016 0%, #a51822 58%, #cf232e 100%);
    box-shadow: 0 10rpx 24rpx rgba(138, 22, 30, 0.18);
  }
}

.hero-badge {
  display: inline-block;
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.18);
  border: 1rpx solid rgba(255, 255, 255, 0.25);
  font-size: 20rpx;
  color: #f0f6ff;
}

.hero-main-row {
  margin-top: 18rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.hero-text {
  flex: 1;
}

.hero-title {
  font-size: 38rpx;
  font-weight: 800;
  line-height: 1.3;
}

.hero-chips {
  margin-top: 16rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.hero-chip {
  padding: 5rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.16);
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.92);
}

.hero-emblem {
  width: 104rpx;
  height: 104rpx;
  flex-shrink: 0;
  opacity: 0.92;
}

.white-card {
  background: #ffffff;
  border: 1rpx solid #edf0f5;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 18rpx;
}

.card-title-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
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

.info-rows {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  font-size: 25rpx;
}

.info-label {
  color: #86909c;
  flex-shrink: 0;
}

.info-val {
  color: #1d2129;
  text-align: right;
}

.info-val-right {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.fee-text {
  font-size: 32rpx;
  font-weight: 800;
  color: #e5484d;
}

.fee-tag {
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
  background: #eff6ff;
  color: #2563eb;
  font-size: 19rpx;
}

.intro-text {
  font-size: 25rpx;
  line-height: 1.75;
  color: #4e5969;
  white-space: pre-line;
}

.empty-schedule {
  font-size: 24rpx;
  color: #86909c;
  padding: 12rpx 0;
}

.schedule-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
  margin-bottom: 18rpx;
}

.schedule-chip {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 12rpx 22rpx;
  border-radius: 12rpx;
  background: #f5f7fa;
  border: 1.5rpx solid #e5e8ef;
  color: #1d2129;
  font-size: 24rpx;
  font-weight: 500;

  &.is-selected {
    background: #eff6ff;
    border-color: #1677ff;
    color: #1677ff;
    font-weight: 600;
  }

  &.is-disabled {
    background: #f2f3f5;
    border-color: #e5e8ef;
    color: #a9b2be;
  }
}

.check-mark {
  font-weight: 800;
}

.full-tag {
  font-size: 19rpx;
  padding: 1rpx 8rpx;
  border-radius: 6rpx;
  background: #e5e8ef;
  color: #86909c;
}

.schedule-detail-box {
  background: #f7f8fa;
  border: 1rpx solid #eef0f4;
  border-radius: 14rpx;
  padding: 18rpx 20rpx;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.sd-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6rpx;
  font-size: 23rpx;
}

.sd-label {
  color: #86909c;
}

.sd-val {
  color: #1d2129;
  font-weight: 500;
}

.sd-status {
  margin-left: 8rpx;
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
  font-size: 19rpx;
  font-weight: 600;

  &.is-open {
    background: #ecfdf5;
    color: #10b981;
  }

  &.is-nearly {
    background: #fff7ed;
    color: #d97706;
  }

  &.is-full {
    background: #fff1f2;
    color: #f43f5e;
  }
}

.form-item {
  margin-bottom: 18rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  display: block;
  font-size: 23rpx;
  color: #86909c;
  margin-bottom: 8rpx;
}

.form-input {
  width: 100%;
  height: 76rpx;
  padding: 0 20rpx;
  border-radius: 12rpx;
  background: #f7f8fa;
  border: 1rpx solid #e5e8ef;
  font-size: 26rpx;
  color: #1d2129;
  box-sizing: border-box;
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
  align-items: center;
  gap: 16rpx;
}

.contact-btn {
  padding: 0 22rpx;
  height: 78rpx;
  border-radius: 39rpx;
  background: #f2f4f8;
  color: #4e5969;
  font-size: 24rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.total-box {
  flex: 1;
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  padding-right: 6rpx;
}

.total-label {
  font-size: 23rpx;
  color: #86909c;
}

.total-fee {
  font-size: 34rpx;
  font-weight: 800;
  color: #e5484d;
}

.submit-btn {
  width: 220rpx;
  height: 78rpx;
  border-radius: 39rpx;
  background: #f96b24;
  color: #ffffff;
  font-size: 27rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &.is-disabled {
    background: #cbd5e1;
  }
}
</style>
