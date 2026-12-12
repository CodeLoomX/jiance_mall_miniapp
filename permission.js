import { getToken } from '@/utils/auth'

// 登录页面
const loginPage = '/pages/login'

// 游客可免登录浏览的公开页面白名单
const whiteList = [
  '/pages/login',
  '/pages/register',
  '/pages/home/index',
  '/pages/home/company-intro',
  '/pages/home/academy-intro',
  '/pages/home/notice-detail',
  '/pages/home/search',
  '/pages/course/index',
  '/pages/course/detail',
  '/pages/mall/index',
  '/pages/academy/index',
  '/pages/mine/index',
  '/pages/common/webview/index',
  '/pages/common/textview/index'
]

function checkWhite(url) {
  if (!url) return true
  const path = url.split('?')[0]
  return whiteList.indexOf(path) !== -1
}

// 页面跳转验证拦截器
const interceptors = ['navigateTo', 'redirectTo', 'reLaunch', 'switchTab']
interceptors.forEach(item => {
  uni.addInterceptor(item, {
    invoke(to) {
      if (getToken()) {
        if (to.url === loginPage) {
          uni.switchTab({ url: '/pages/home/index' })
          return false
        }
        return true
      }
      if (checkWhite(to.url)) {
        return true
      }
      uni.navigateTo({ url: loginPage })
      return false
    },
    fail(err) {
      console.log(err)
    }
  })
})
