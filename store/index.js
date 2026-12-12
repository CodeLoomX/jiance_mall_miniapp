import { createPinia } from 'pinia'
import { useUserStore } from './modules/user'
import { useConfigStore } from './modules/config'
import { useNavStore } from './modules/nav'

const pinia = createPinia()

export default pinia

export { useUserStore, useConfigStore, useNavStore }
