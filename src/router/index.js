import { createRouter, createWebHistory } from 'vue-router'
import TableView from '../views/TableView.vue'
import LoginView from '../views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/account',
      name: 'account',
      component: TableView,
    },
    {
      path: '/',
      name: 'login',
      component: LoginView,
    },
  ],
})

export default router
