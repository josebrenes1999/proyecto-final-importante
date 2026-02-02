<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { auth } from '@/firebase'
import { reload, sendEmailVerification } from 'firebase/auth'

const router = useRouter()

const mensaje = ref('Te hemos enviado un correo de verificación.')
const reenviando = ref(false)
const error = ref('')

const comprobarVerificacion = async () => {
  const user = auth.currentUser
  if (!user) return

  await reload(user)

  if (user.emailVerified) {
    router.push('/')
  }
}

const reenviarCorreo = async () => {
  error.value = ''
  const user = auth.currentUser
  if (!user) return

  try {
    reenviando.value = true
    await sendEmailVerification(user)
    mensaje.value = 'Correo reenviado. Revisa tu bandeja.'
  } catch (err) {
    error.value = 'No se pudo reenviar el correo. Inténtalo más tarde.'
  } finally {
    // pequeño cooldown para evitar spam
    setTimeout(() => {
      reenviando.value = false
    }, 5000)
  }
}

onMounted(() => {
  const interval = setInterval(async () => {
    await comprobarVerificacion()
  }, 2000)

  setTimeout(() => {
    clearInterval(interval)
  }, 120000)
})
</script>

<template>
  <h1>Verifica tu correo</h1>

  <p>
    Hemos enviado un correo de verificación a tu email.
    Cuando lo confirmes, entrarás automáticamente.
  </p>

  <p>{{ mensaje }}</p>

  <button
    @click="reenviarCorreo"
    :disabled="reenviando"
  >
    {{ reenviando ? 'Reenviando...' : 'Reenviar correo' }}
  </button>

  <p v-if="error" style="color: red">
    {{ error }}
  </p>
</template>
