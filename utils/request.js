import config from '@/config'
import { getToken } from '@/utils/auth'
import errorCode from '@/utils/errorCode'
import { useUserStore } from '@/store/modules/user'
import { toast, showConfirm, tansParams } from '@/utils/common'

const timeout = 10000
const baseUrl = config.baseUrl

const request = reqConfig => {
  // 是否跳过携带 token
  const skipToken = (reqConfig.headers || {}).isToken === false
  reqConfig.header = reqConfig.header || {}
  const token = getToken()
  if (token && !skipToken) {
    if ((reqConfig.url || '').startsWith('/miniapp/')) {
      reqConfig.header['X-Mp-Token'] = token
    } else {
      reqConfig.header['Authorization'] = 'Bearer ' + token
    }
  }
  // GET 请求映射 params 参数
  let requestUrl = reqConfig.url || ''
  if (reqConfig.params) {
    const queryString = tansParams(reqConfig.params)
    if (queryString) {
      requestUrl = requestUrl + '?' + queryString.slice(0, -1)
    }
  }
  return new Promise((resolve, reject) => {
    uni.request({
      method: reqConfig.method || 'get',
      timeout: reqConfig.timeout || timeout,
      url: reqConfig.baseUrl || baseUrl + requestUrl,
      data: reqConfig.data,
      header: reqConfig.header,
      dataType: 'json'
    })
      .then(response => {
        const data = response.data || {}
        const code = data.code || 200
        const msg = errorCode[code] || data.msg || errorCode['default']
        if (code === 401) {
          showConfirm('登录状态已过期，您可以继续浏览，或重新登录后操作？').then(res => {
            if (res.confirm) {
              useUserStore().logOut().then(() => {
                uni.navigateTo({ url: '/pages/login' })
              })
            }
          })
          reject('无效的会话，或者会话已过期，请重新登录。')
          return
        }
        if (code === 500) {
          toast(msg)
          reject('500')
          return
        }
        if (code !== 200) {
          toast(msg)
          reject(code)
          return
        }
        resolve(data)
      })
      .catch(error => {
        let message = (error && (error.message || error.errMsg)) || '后端接口连接异常'
        if (message === 'Network Error' || message.includes('request:fail')) {
          message = '后端接口连接异常，请检查服务是否启动'
        } else if (message.includes('timeout')) {
          message = '系统接口请求超时'
        } else if (message.includes('Request failed with status code')) {
          message = '系统接口' + message.slice(-3) + '异常'
        }
        toast(message)
        reject(error)
      })
  })
}

export default request
