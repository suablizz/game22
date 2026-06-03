// GameBoard.vue - Displays the player and hazards
<template>
  <div
    class="game-board"
    :style="boardStyle"
    @keydown="handleKeyDown"
    tabindex="0"
    ref="boardRef"
  >
    <!-- Player entity -->
    <div
      class="entity player"
      :style="playerStyle"
    >
      <span class="entity-inner">P</span>
    </div>

    <!-- Hazard entities -->
    <div
      v-for="hazard in hazards"
      :key="hazard.id"
      class="entity hazard"
      :style="getHazardStyle(hazard)"
    >
      <span class="entity-inner">X</span>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue'
import { useGameStore } from '../stores/gameStore'

// Pinia store for game state
const store = useGameStore()

// Refs
const boardRef = ref(null)

// Track keys held down for smooth movement
const keysHeld = reactive({
  ArrowUp: false,
  ArrowDown: false,
  ArrowLeft: false,
  ArrowRight: false
})

// Animation frame reference for game loop
const animationFrameId = ref(null)

// Track time for delta-based movement
let lastTime = ref(0)

// Board dimensions
const BOARD_WIDTH = 600
const BOARD_HEIGHT = 400

// Entity sizes
const PLAYER_SIZE = 30
const HAZARD_SIZE = 25

// Movement speed (pixels per second)
const PLAYER_SPEED = 200

// Player position state
const playerPos = reactive({
  x: BOARD_WIDTH / 2 - PLAYER_SIZE / 2,
  y: BOARD_HEIGHT / 2 - PLAYER_SIZE / 2
})

// Hazard state
const hazards = ref([])
let hazardIdCounter = 0

// Board container style
const boardStyle = computed(() => ({
  width: `${BOARD_WIDTH}px`,
  height: `${BOARD_HEIGHT}px`
}))

// Player computed style for binding to template
const playerStyle = computed(() => ({
  left: `${playerPos.x}px`,
  top: `${playerPos.y}px`,
  width: `${PLAYER_SIZE}px`,
  height: `${PLAYER_SIZE}px`
}))

// Initialize game positions
function initBoard() {
  playerPos.x = BOARD_WIDTH / 2 - PLAYER_SIZE / 2
  playerPos.y = BOARD_HEIGHT / 2 - PLAYER_SIZE / 2
  keysHeld.ArrowUp = false
  keysHeld.ArrowDown = false
  keysHeld.ArrowLeft = false
  keysHeld.ArrowRight = false
}

// Generate random hazard spawn position
function getRandomSpawnPosition() {
  // Spawn from edges - choose random edge
  const edge = Math.floor(Math.random() * 4)
  let x, y

  switch (edge) {
    case 0: // Top
      x = Math.random() * BOARD_WIDTH - HAZARD_SIZE
      y = -HAZARD_SIZE - 10
      break
    case 1: // Bottom
      x = Math.random() * BOARD_WIDTH - HAZARD_SIZE
      y = BOARD_HEIGHT + 10
      break
    case 2: // Left
      x = -HAZARD_SIZE - 10
      y = Math.random() * BOARD_HEIGHT - HAZARD_SIZE
      break
    case 3: // Right
      x = BOARD_WIDTH + 10
      y = Math.random() * BOARD_HEIGHT - HAZARD_SIZE
      break
  }

  // Generate random velocity toward center area
  const targetX = BOARD_WIDTH * 0.3 + Math.random() * BOARD_WIDTH * 0.4
  const targetY = BOARD_HEIGHT * 0.3 + Math.random() * BOARD_HEIGHT * 0.4
  const angle = Math.atan2(targetY - y, targetX - x)
  const speed = 50 + Math.random() * 100 + store.difficulty * 30

  return {
    x: Math.max(-HAZARD_SIZE, Math.min(BOARD_WIDTH - HAZARD_SIZE, x)),
    y: Math.max(-HAZARD_SIZE, Math.min(BOARD_HEIGHT - HAZARD_SIZE, y)),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed
  }
}

// Spawn a new hazard
function spawnHazard() {
  const spawn = getRandomSpawnPosition()
  hazards.value.push({
    id: hazardIdCounter++,
    ...spawn
  })
}

// Collision detection between two rectangles
function checkCollision(a, b, sizeA, sizeB) {
  const aLeft = a.x
  const aRight = a.x + sizeA
  const aTop = a.y
  const aBottom = a.y + sizeA
  const bLeft = b.x
  const bRight = b.x + sizeB
  const bTop = b.y
  const bBottom = b.y + sizeB

  return (
    aLeft < bRight &&
    aRight > bLeft &&
    aTop < bBottom &&
    aBottom > bTop
  )
}

// Get hazard computed style for binding
function getHazardStyle(hazard) {
  return {
    left: `${hazard.x}px`,
    top: `${hazard.y}px`,
    width: `${HAZARD_SIZE}px`,
    height: `${HAZARD_SIZE}px`
  }
}

// Main game loop - advances hazarsd and checks collisions
function gameLoop(timestamp) {
  if (!lastTime.value) lastTime.value = timestamp
  const delta = (timestamp - lastTime.value) / 1000
  lastTime.value = timestamp

  if (store.isPlaying && !store.isGameOver) {
    // Move player based on held keys
    movePlayer(delta)

    // Update hazard positions
    updateHazards(delta)

    // Spawn hazard if interval reached
    if (timestamp > store.spawnTimer) {
      spawnHazard()
      store.spawnTimer = timestamp + getSpawnInterval()
    }

    // Check collisions
    checkCollisions()

    // Continue loop
    animationFrameId.value = requestAnimationFrame(gameLoop)
  }
}

// Move player based on keys held
function movePlayer(delta) {
  const boardEl = boardRef.value
  const bounds = boardEl ? boardEl.getBoundingClientRect() : null

  if (!bounds) return

  if (keysHeld.ArrowUp) {
    playerPos.y -= PLAYER_SPEED * delta
  }
  if (keysHeld.ArrowDown) {
    playerPos.y += PLAYER_SPEED * delta
  }
  if (keysHeld.ArrowLeft) {
    playerPos.x -= PLAYER_SPEED * delta
  }
  if (keysHeld.ArrowRight) {
    playerPos.x += PLAYER_SPEED * delta
  }

  // Clamp to board bounds
  playerPos.x = Math.max(0, Math.min(BOARD_WIDTH - PLAYER_SIZE, playerPos.x))
  playerPos.y = Math.max(0, Math.min(BOARD_HEIGHT - PLAYER_SIZE, playerPos.y))
}

// Update hazard positions
function updateHazards(delta) {
  hazards.value = hazards.value.filter((hazard) => {
    hazard.x += hazard.vx * delta
    hazard.y += hazard.vy * delta

    // Remove if far outside board
    return (
      hazard.x > -HAZARD_SIZE * 3 &&
      hazard.x < BOARD_WIDTH + HAZARD_SIZE * 3 &&
      hazard.y > -HAZARD_SIZE * 3 &&
      hazard.y < BOARD_HEIGHT + HAZARD_SIZE * 3
    )
  })
}

// Get spawn interval based on difficulty
function getSpawnInterval() {
  // Base 1.5 seconds, decreases with difficulty
  return Math.max(300, 1500 - store.difficulty * 150)
}

// Check all collisions
function checkCollisions() {
  const collisionThreshold = (PLAYER_SIZE + HAZARD_SIZE) / 2

  for (let i = hazards.value.length - 1; i >= 0; i--) {
    const hazard = hazards.value[i]
    const playerCenterX = playerPos.x + PLAYER_SIZE / 2
    const playerCenterY = playerPos.y + PLAYER_SIZE / 2
    const hazardCenterX = hazard.x + HAZARD_SIZE / 2
    const hazardCenterY = hazard.y + HAZARD_SIZE / 2

    const dx = playerCenterX - hazardCenterX
    const dy = playerCenterY - hazardCenterY
    const distance = Math.sqrt(dx * dx + dy * dy)

    if (distance < collisionThreshold) {
      // Collision detected - reduce health
      const damage = 20 + store.difficulty * 5
      store.takeDamage(damage)
      // Remove the hazard
      hazards.value.splice(i, 1)

      if (store.isGameOver) {
        return
      }
    }
  }
}

// Keyboard event handlers
function handleKeyDown(e) {
  if (e.key in keysHeld) {
    keysHeld[e.key] = true
    e.preventDefault()
  }
}

function handleKeyUp(e) {
  if (e.key in keysHeld) {
    keysHeld[e.key] = false
    e.preventDefault()
  }
}

// Focus board for keyboard input
function focusBoard() {
  if (boardRef.value) {
    boardRef.value.focus()
  }
}

// Start the game loop
function startGameLoop() {
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value)
  }
  lastTime.value = 0
  animationFrameId.value = requestAnimationFrame(gameLoop)
}

// Stop the game loop
function stopGameLoop() {
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value)
    animationFrameId.value = null
  }
  lastTime.value = 0
}

// Watch for isPlaying changes to start/stop loop
watch(() => store.isPlaying, (newVal) => {
  if (newVal) {
    initBoard()
    focusBoard()
    startGameLoop()
  } else {
    stopGameLoop()
  }
})

// Watch for isGameOver to ensure loop stops
watch(() => store.isGameOver, (newVal) => {
  if (newVal) {
    stopGameLoop()
  }
})

// Lifecycle hooks
onMounted(() => {
  if (store.isPlaying) {
    initBoard()
    focusBoard()
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    startGameLoop()
  }
})

onUnmounted(() => {
  stopGameLoop()
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
})

// Expose methods for parent component
defineExpose({
  stopGameLoop,
  resetBoard: initBoard
})
</script>

<style lang="scss" scoped>
// Variables
$board-width: 600px;
$board-height: 400px;
$board-bg: linear-gradient(180deg, #0a0a0a 0%, #1a0000 100%);
$board-border: #ff0000;
$player-color: #00cc66;
$player-border: #00ff88;
$hazard-color: #ff0000;
$hazard-border: #ff4444;
$cell-size: 2px;
$glow-player: rgba(0, 204, 102, 0.3);
$glow-hazard: rgba(255, 0, 0, 0.3);

// Mixin for entity positioning
@mixin entity-absolute($size) {
  position: absolute;
  width: $size;
  height: $size;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  border-radius: 4px;
}

.game-board {
  position: relative;
  width: $board-width;
  height: $board-height;
  background: $board-bg;
  border: 2px solid $board-border;
  border-radius: 8px;
  overflow: hidden;
  outline: none;
  user-select: none;

  // Grid background
  background-image:
    linear-gradient(rgba(255, 0, 0, 0.03) $cell-size transparent $cell-size),
    linear-gradient(90deg, rgba(255, 0, 0, 0.03) $cell-size transparent $cell-size),
    linear-gradient(rgba(255, 0, 0, 0.05) 1px transparent 1px),
    linear-gradient(90deg, rgba(255, 0, 0, 0.05) 1px transparent 1px);
  background-size: 10px 10px, 10px 10px, 50px 50px, 50px 50px;

  &:focus {
    border-color: $player-border;
    box-shadow: 0 0 20px $glow-player;
  }

  .entity {
    @include entity-absolute(30px);
    font-size: 0.9rem;
    transition: left 0.05s ease-out, top 0.05s ease-out;

    .entity-inner {
      position: relative;
      z-index: 2;
    }

    &.player {
      background: $player-color;
      border: 2px solid $player-border;
      box-shadow: 0 0 10px $glow-player, inset 0 0 5px rgba(0, 255, 136, 0.3);
      z-index: 10;

      .entity-inner {
        color: $player-border;
        font-size: 1rem;
      }

      &::before {
        content: '';
        position: absolute;
        top: 2px;
        left: 2px;
        right: 2px;
        bottom: 2px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
      }
    }

    &.hazard {
      background: $hazard-color;
      border: 2px solid $hazard-border;
      box-shadow: 0 0 10px $glow-hazard;
      z-index: 5;
      border-radius: 50%;
      width: 25px;
      height: 25px;

      .entity-inner {
        color: #fff;
        font-size: 0.8rem;
      }

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 40%;
        height: 40%;
        background: rgba(255, 255, 255, 0.15);
        border-radius: 50%;
        transform: translate(-50%, -50%);
      }
    }
  }
}
</style>
