import request from '@/utils/request'

/**
 * 获取已上架认证课程列表（支持按 H3C / RedHat 与关键词筛选）
 * @param {{ category?: string, keyword?: string }} params
 */
export function listMiniappCourses(params = {}) {
  return request({
    url: '/miniapp/course/list',
    method: 'get',
    params,
    headers: { isToken: false }
  })
}

/**
 * 获取已上架认证课程详情及关联开放班期
 * @param {number|string} id
 */
export function getMiniappCourseDetail(id) {
  return request({
    url: `/miniapp/course/${id}`,
    method: 'get',
    headers: { isToken: false }
  })
}
