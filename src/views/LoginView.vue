<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '@/firebase'

const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref('')

const login = async () => {
  error.value = ''

  try {
    await signInWithEmailAndPassword(auth, email.value, password.value)
    router.push('/')
  } catch (err) {
    error.value = 'Email o contraseña incorrectos'
  }
}
</script>

<template>
  <h1>Iniciar sesión</h1>

  <form @submit.prevent="login">
    <input
      type="email"
      v-model="email"
      placeholder="Email"
      required
    />

    <input
      type="password"
      v-model="password"
      placeholder="Contraseña"
      required
    />

    <button type="submit">
      Entrar
    </button>
  </form>

  <p v-if="error" style="color: red">
    {{ error }}
  </p>

  <p>
    ¿No tienes cuenta?
    <router-link to="/register">
      Regístrate
    </router-link>
  </p>
</template>
