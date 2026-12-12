<script setup>
  import config from './config'
  import { useConfigStore } from '@/store'
  import { onLaunch } from '@dcloudio/uni-app'

  onLaunch(() => {
    initApp()
  })

  // 初始化应用（游客优先浏览模式，不强制首屏跳转登录）
  function initApp() {
    useConfigStore().setConfig(config)
  }
</script>

<style lang="scss">
  @import '@/static/scss/index.scss';
</style>
