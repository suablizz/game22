// stores/gameStore.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useGameStore = defineStore('game', () => {
  const health = ref(100)
  const maxHealth = ref(100)
  const score = ref(0)
  const difficulty = ref(1)
  const survivalTime = ref(0)
  const isPlaying = ref(false)
  const isGameOver = ref(false)
  const spawnTimer = ref(0)

  function tick() {
    if (isGameOver.value) return
    score.value++
    survivalTime.value = Math.floor(score.value)
    if (score.value % 10 === 0) {
      difficulty.value++
    }
  }

  function takeDamage(amount) {
    health.value = Math.max(0, health.value - amount)
    if (health.value <= 0) {
      health.value = 0
      isGameOver.value = true
      isPlaying.value = false
    }
  }

  function restart() {
    health.value = maxHealth.value
    score.value = 0
    difficulty.value = 1
    survivalTime.value = 0
    isGameOver.value = false
    isPlaying.value = true
    spawnTimer.value = 0
  }

  return {
    health,
    maxHealth,
    score,
    difficulty,
    survivalTime,
    isPlaying,
    isGameOver,
    spawnTimer,
    tick,
    takeDamage,
    restart
  }
})
