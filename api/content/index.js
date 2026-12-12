import request from '@/utils/request'
import config from '@/config'

/**
 * 首页聚合初始化（轮播图、有效公告、热门认证课程、热销产品、工匠推荐视频）
 */
export function getHomeInit() {
  return request({
    url: '/miniapp/content/home/init',
    method: 'get',
    headers: { isToken: false }
  })
}

/**
 * 首页全局聚合搜索
 * @param {string} keyword 搜索关键字
 */
export function searchHome(keyword) {
  return request({
    url: '/miniapp/content/home/search',
    method: 'get',
    params: { q: keyword },
    headers: { isToken: false }
  })
}

/**
 * 获取企业简介或南京工匠学院介绍配置
 * @param {'company_profile'|'craftsman_academy'} key
 */
export function getIntroDetail(key) {
  return request({
    url: `/miniapp/content/intro/${key}`,
    method: 'get',
    headers: { isToken: false }
  })
}

/**
 * 获取已发布公告详情
 * @param {number|string} id
 */
export function getNoticeDetail(id) {
  return request({
    url: `/miniapp/content/notice/${id}`,
    method: 'get',
    headers: { isToken: false }
  })
}

/**
 * 将相对资源路径补全为完整 URL
 * @param {string} path
 */
export function resolveMediaUrl(path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  const base = (config.baseUrl || '').replace(/\/$/, '')
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${base}${normalized}`
}
