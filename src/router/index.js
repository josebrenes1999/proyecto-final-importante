import { createRouter, createWebHistory } from 'vue-router'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '@/firebase'

import LoginView from '@/views/LoginView.vue'
import RegisterView from '@/views/RegisterView.vue'
import VerifyEmailView from '@/views/VerifyEmailView.vue'
import BoardView from '@/views/BoardView.vue'
import WorkspaceView from '@/views/WorkspaceView.vue'

const routes = [
  { path: '/login', component: LoginView },
  { path: '/register', component: RegisterView },
  { path: '/verify-email', component: VerifyEmailView },

  {
    path: '/',
    component: BoardView,
    meta: { requiresAuth: true },
  },
  {
    path: '/workspace',
    component: WorkspaceView,
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    unsubscribe()

    if (to.meta.requiresAuth) {
      if (!user) {
        next('/login')
        return
      }

      if (!user.emailVerified) {
        next('/verify-email')
        return
      }

      next()
      return
    }

    if (
      user &&
      user.emailVerified &&
      (to.path === '/login' || to.path === '/register')
    ) {
      next('/')
      return
    }

    next()
  })
})

export default router
