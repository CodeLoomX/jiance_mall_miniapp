// 应用全局配置
export default {
  // 本地联调地址；发布体验版/正式版前切换为已备案 HTTPS 域名
  baseUrl: 'http://localhost:8080',
  // 应用信息
  appInfo: {
    // 应用名称
    name: '建策科技商城',
    // 应用版本
    version: '1.0.0',
    // 应用 logo
    logo: '/static/logo.png',
    // 官方网站
    site_url: 'https://www.jiancenj.com',
    // 政策协议
    agreements: [
      {
        title: '隐私政策',
        url: 'https://www.jiancenj.com'
      },
      {
        title: '用户服务协议',
        url: 'https://www.jiancenj.com'
      }
    ]
  }
}
