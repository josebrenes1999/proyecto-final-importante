<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

import { auth } from '@/firebase'
import { signOut } from 'firebase/auth'
import { db } from '@/firebase'
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  arrayUnion,
  collection,
  getDocs,
} from 'firebase/firestore'

const router = useRouter()

const tareas = ref([])
const filtro = ref('todas')
const loading = ref(true)
const error = ref('')

const tareasAsignadasGlobales = ref([])

const estaAsignadaGlobal = (tareaId) => {
  return tareasAsignadasGlobales.value.includes(String(tareaId))
}

const tareasFiltradas = computed(() => {
  if (filtro.value === 'todas') {
    return tareas.value
  }

  if (filtro.value === 'completadas') {
    return tareas.value.filter(t => t.completed)
  }

  if (filtro.value === 'pendientes') {
    return tareas.value.filter(
      t => !t.completed && !estaAsignadaGlobal(t.id)
    )
  }

  if (filtro.value === 'asignadas') {
    return tareas.value.filter(
      t => !t.completed && estaAsignadaGlobal(t.id)
    )
  }

  return tareas.value
})

const logout = async () => {
  await signOut(auth)
  router.push('/login')
}

const irAWorkspace = () => {
  router.push('/workspace')
}

const cargarTareas = async () => {
  try {
    loading.value = true
    const res = await axios.get('https://dummyjson.com/todos')
    tareas.value = res.data.todos
  } catch {
    error.value = 'Error al cargar las tareas'
  } finally {
    loading.value = false
  }
}

const agregarTarea = async (tarea) => {
  if (tarea.completed) return

  const taskRef = doc(db, 'assignedTasks', String(tarea.id))
  const snap = await getDoc(taskRef)
  if (snap.exists()) return

  const user = auth.currentUser
  const workspaceRef = doc(db, 'workspaces', user.uid)
  const wsSnap = await getDoc(workspaceRef)

  if (!wsSnap.exists()) {
    await setDoc(workspaceRef, {
      tasks: [{ id: tarea.id, todo: tarea.todo, completed: tarea.completed }],
    })
  } else {
    await updateDoc(workspaceRef, {
      tasks: arrayUnion({
        id: tarea.id,
        todo: tarea.todo,
        completed: tarea.completed,
      }),
    })
  }

  await setDoc(taskRef, {
    taskId: tarea.id,
    userId: user.uid,
  })

  tareasAsignadasGlobales.value.push(String(tarea.id))
}

const cargarAsignadasGlobales = async () => {
  const snap = await getDocs(collection(db, 'assignedTasks'))
  tareasAsignadasGlobales.value = snap.docs.map(d => d.id)
}

onMounted(() => {
  cargarTareas()
  cargarAsignadasGlobales()
})
</script>

<template>
  <h1>Task Board</h1>

  <button @click="logout">Cerrar sesión</button>
  <button @click="irAWorkspace">Mi Workspace</button>

  <div v-if="loading">Cargando tareas...</div>
  <div v-else-if="error">{{ error }}</div>

  <div v-else>
    <select v-model="filtro">
      <option value="todas">Todas</option>
      <option value="completadas">Completadas</option>
      <option value="pendientes">Pendientes</option>
      <option value="asignadas">Asignadas</option>
    </select>

    <ul>
      <li v-for="tarea in tareasFiltradas" :key="tarea.id">
        {{ tarea.todo }} -
        <strong>
          {{ tarea.completed ? 'Completada' : 'Pendiente' }}
        </strong>

        <button
          v-if="!tarea.completed && !estaAsignadaGlobal(tarea.id)"
          @click="agregarTarea(tarea)"
        >
          Agregar
        </button>

        <span
          v-else-if="!tarea.completed && estaAsignadaGlobal(tarea.id)"
        >
          Asignada
        </span>
      </li>
    </ul>
  </div>
</template>
