<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import { auth } from '@/firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { db } from '@/firebase'
import { doc, getDoc } from 'firebase/firestore'

const router = useRouter()
const tareas = ref([])
const loading = ref(true)
const error = ref('')

const volverAlBoard = () => {
  router.push('/')
}

const logout = async () => {
  await signOut(auth)
  router.push('/login')
}

const cargarWorkspace = async (uid) => {
  try {
    const refDoc = doc(db, 'workspaces', uid)
    const snap = await getDoc(refDoc)

    if (snap.exists()) {
      tareas.value = snap.data().tasks || []
    } else {
      tareas.value = []
    }
  } catch (err) {
    error.value = 'Error al cargar tu workspace'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      cargarWorkspace(user.uid)
    } else {
      error.value = 'No hay usuario autenticado'
      loading.value = false
    }
  })
})
</script>

<template>
  <h1>Mi Workspace</h1>

  <button @click="volverAlBoard">
    Volver a tareas
  </button>

  <button @click="logout">
    Cerrar sesión
  </button>

  <div v-if="loading">Cargando tareas...</div>
  <div v-else-if="error">{{ error }}</div>

  <ul v-else>
    <li v-for="tarea in tareas" :key="tarea.id">
      {{ tarea.todo }} -
      <strong>
        {{ tarea.completed ? 'Completada' : 'Pendiente' }}
      </strong>
    </li>

    <li v-if="tareas.length === 0">
      No tienes tareas asignadas
    </li>
  </ul>
</template>
