<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth'
import { auth } from '@/firebase'

const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

const register = async () => {
  error.value = ''
  loading.value = true

  try {
    const cred = await createUserWithEmailAndPassword(
      auth,
      email.value,
      password.value
    )

    await sendEmailVerification(cred.user)

    router.push('/verify-email')

  } catch (err) {
    error.value = 'Error al crear la cuenta'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <h1>Registro</h1>

  <form @submit.prevent="register">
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

    <button type="submit" :disabled="loading">
      {{ loading ? 'Creando cuenta...' : 'Registrarse' }}
    </button>
  </form>

  <p v-if="error" style="color: red">
    {{ error }}
  </p>

  <p>
    ¿Ya tienes cuenta?
    <router-link to="/login">
      Inicia sesión
    </router-link>
  </p>
</template>
