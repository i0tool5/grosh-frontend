import { createRouter, createWebHistory } from 'vue-router'
import TableView from '../views/TableView.vue'
import OverviewView from '../views/OverviewView.vue'
import LoginView from '../views/LoginView.vue'

function isAuthenticated() {
  return window.keycloak !== undefined && window.keycloak.authenticated
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/overview',
      name: 'overview',
      component: OverviewView,
      meta: { requiresAuth: true },
    },
    {
      path: '/transactions',
      name: 'transactions',
      component: TableView,
      meta: { requiresAuth: true },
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

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !isAuthenticated()) {
    return { name: 'login' }
  }
  return true
})

export default router
