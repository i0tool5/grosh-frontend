import { createRouter, createWebHistory } from 'vue-router'
import TableView from '../views/TableView.vue'
import OverviewView from '../views/OverviewView.vue'
import LoginView from '../views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/overview',
      name: 'overview',
      component: OverviewView,
    },
    {
      path: '/transactions',
      name: 'transactions',
      component: TableView,
    },
    {
      path: '/account',
      redirect: '/transactions',
    },
    {
      path: '/',
      name: 'login',
      component: LoginView,
    },
  ],
})

export default router
