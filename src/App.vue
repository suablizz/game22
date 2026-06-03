// App.vue - Main game component that manages game state
<template>
  <div class="pixel-survivor">
    <!-- Game Header -->
    <header class="game-header">
      <h1 class="game-title">PixelSurvivor</h1>
      <p class="game-subtitle">Use arrow keys to survive the red onslaught!</p>
    </header>

    <!-- Start Screen -->
    <div v-if="!store.isPlaying && !store.isGameOver" class="start-screen">
      <div class="start-card">
        <div class="pixel-logo">PS</div>
        <h2 class="start-title">PixelSurvivor</h2>
        <p class="start-description">
          Survive as long as possible!<br>
          Avoid the red hazards and keep your health above 0.
        </p>
        <div class="controls-info">
          <div class="control-item">
            <kbd class="key">↑</kbd>
            <kbd class="key">↓</kbd>
            <kbd class="key">←</kbd>
            <kbd class="key">→</kbd>
          </div>
          <p class="controls-text">Arrow Keys to Move</p>
        </div>
        <button class="start-btn" @click="startGame">
          Start Game
        </button>
      </div>
    </div>

    <!-- Gameplay Screen -->
    <div v-if="store.isPlaying" class="gameplay-container">
      <!-- Game HUD -->
      <GameHUD
        :health="store.health"
        :maxHealth="store.maxHealth"
        :score="store.score"
        :difficulty="store.difficulty"
        :survivalTime="store.survivalTime"
      />

      <!-- Game Board -->
      <div class="board-container">
        <GameBoard
          ref="gameBoardRef"
          :key="gameKey"
        />
      </div>
    </div>

    <!-- Game Over Screen -->
    <GameOver
      v-if="store.isGameOver"
      :show="store.isGameOver"
      :score="store.score"
      :survivalTime="store.survivalTime"
      :difficulty="store.difficulty"
      @restart="restartGame"
    />

    <!-- Footer -->
    <footer class="game-footer">
      <p>Survive. Dodge. Conquer.</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, onUnmounted, watch, computed } from 'vue'
import { useGameStore } from './stores/gameStore'
import GameBoard from './components/GameBoard.vue'
import GameHUD from './components/GameHUD.vue'
import GameOver from './components/GameOver.vue'

// Pinia game store
const store = useGameStore()

// Refs
const gameBoardRef = ref(null)
const gameKey = ref(0) // Force re-render of game board

// Game timer interval reference
let scoreInterval = null

// Start the game
function startGame() {
  store.isPlaying = true
  store.isGameOver = false
  store.health = store.maxHealth
  store.score = 0
  store.difficulty = 1
  store.survivalTime = 0
  store.spawnTimer = 0

  // Initialize the game board
  if (gameBoardRef.value) {
    gameBoardRef.value.resetBoard()
  }

  gameKey.value++
  startTimer()
}

// Restart the game after game over
function restartGame() {
  store.restart()

  // Reset game board
  if (gameBoardRef.value) {
    gameBoardRef.value.resetBoard()
  }

  gameKey.value++
  startTimer()
}

// Start the survival timer
function startTimer() {
  if (scoreInterval) {
    clearInterval(scoreInterval)
  }
  scoreInterval = setInterval(() => {
    if (store.isPlaying && !store.isGameOver) {
      store.tick()
    }
  }, 1000)
}

// Stop the timer
function stopTimer() {
  if (scoreInterval) {
    clearInterval(scoreInterval)
    scoreInterval = null
  }
}

// Watch for game over to ensure timers stop
watch(() => store.isGameOver, (newVal) => {
  if (newVal) {
    stopTimer()
  }
})

// Clean up on component unmount
onUnmounted(() => {
  stopTimer()
})
</script>

<style lang="scss" scoped>
// Variables - complete color palette
$bg-primary: #0a0a0a;
$bg-secondary: #111111;
$bg-card: #1a0000;
$border-color: #ff0000;
$border-glow: rgba(255, 0, 0, 0.5);
$text-primary: #ffffff;
$text-secondary: #ff6666;
$accent-red: #ff0000;
$accent-dark-red: #cc0000;
$accent-orange: #ffaa00;
$accent-pink: #ff44ff;

// Mixins
@mixin glass-panel($bg-opacity) {
  background: rgba(20, 0, 0, $bg-opacity);
  border: 1px solid rgba(255, 0, 0, 0.3);
  border-radius: 12px;
  backdrop-filter: blur(10px);
}

@mixin pixel-text-shadow($color) {
  text-shadow:
    2px 2px 0px #800000,
    0 0 10px $color,
    0 0 20px $color;
}

.pixel-survivor {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  background:
    radial-gradient(ellipse at top, rgba(80, 0, 0, 0.3) 0%, transparent 50%),
    radial-gradient(ellipse at bottom, rgba(0, 0, 50, 0.3) 0%, transparent 50%),
    $bg-primary;
  font-family: 'Segoe UI', 'Roboto', 'Helvetica Neue', sans-serif;
  color: $text-primary;
  overflow-x: hidden;

  .game-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20px 0;
    text-align: center;

    .game-title {
      font-size: 3rem;
      font-weight: bold;
      color: $accent-red;
      margin: 0;
      letter-spacing: 4px;
      @include pixel-text-shadow($accent-red);

      span {
        color: $text-secondary;
      }
    }

    .game-subtitle {
      color: $text-secondary;
      font-size: 0.9rem;
      margin-top: 5px;
      letter-spacing: 1px;
    }
  }

  // Start Screen
  .start-screen {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 1;
    padding: 40px 20px;
    width: 100%;
    max-width: 600px;

    .start-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      @include glass-panel(0.8);
      padding: 50px 40px;
      box-shadow: 0 0 60px rgba(255, 0, 0, 0.2);
      text-align: center;

      .pixel-logo {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100px;
        height: 100px;
        margin-bottom: 20px;
        background: linear-gradient(135deg, $accent-red, $accent-dark-red);
        border: 3px solid $text-primary;
        border-radius: 10px;
        font-size: 2.5rem;
        font-weight: bold;
        color: #fff;
        box-shadow:
          0 6px 20px rgba(255, 0, 0, 0.4),
          inset 0 2px 4px rgba(255, 255, 255, 0.1);
      }

      .start-title {
        font-size: 2rem;
        color: $accent-red;
        margin: 0 0 15px;
        font-weight: bold;
        letter-spacing: 3px;
      }

      .start-description {
        color: #cccccc;
        font-size: 1rem;
        line-height: 1.6;
        margin: 0 0 30px;
      }

      .controls-info {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        margin-bottom: 30px;
        padding: 15px 25px;
        background: rgba(0, 0, 0, 0.5);
        border-radius: 8px;
        border: 1px solid rgba(255, 0, 0, 0.2);

        .control-item {
          display: flex;
          gap: 8px;

          .key {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 36px;
            height: 36px;
            background: #2a0000;
            border: 1px solid $border-color;
            border-radius: 6px;
            color: $text-secondary;
            font-size: 1rem;
            font-weight: bold;
            box-shadow: 0 2px 0 $accent-dark-red;

            &:first-child {
              margin-bottom: 8px;
            }
          }
        }

        .controls-text {
          color: #888;
          font-size: 0.85rem;
          margin: 0;
        }
      }

      .start-btn {
        background: linear-gradient(135deg, $accent-red, $accent-dark-red);
        color: #ffffff;
        border: none;
        padding: 15px 50px;
        font-size: 1.2rem;
        font-weight: bold;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 6px 20px rgba(255, 0, 0, 0.4);
        letter-spacing: 3px;
        text-transform: uppercase;

        &:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 30px rgba(255, 0, 0, 0.6);
        }
      }
    }
  }

  // Gameplay Container
  .gameplay-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0;
    width: 100%;
    padding: 0 10px;

    .board-container {
      padding: 15px 0;
    }
  }

  // Footer
  .game-footer {
    padding: 20px 0 15px;
    text-align: center;

    p {
      color: #666;
      font-size: 0.8rem;
      letter-spacing: 2px;
      text-transform: uppercase;
    }
  }
}
</style>
