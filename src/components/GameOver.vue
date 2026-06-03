// GameOver.vue - Game Over overlay with restart functionality
<template>
  <Transition name="fade">
    <div v-if="show" class="game-over-overlay">
      <div class="game-over-card">
        <h1 class="game-over-title">GAME OVER</h1>
        <div class="game-over-stats">
          <div class="stat-item">
            <span class="stat-label">Final Score</span>
            <span class="stat-value">{{ score }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Time Survived</span>
            <span class="stat-value">{{ formatTime }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Peak Difficulty</span>
            <span class="stat-value">Level {{ difficulty }}</span>
          </div>
        </div>
        <button class="restart-btn" @click="handleRestart">
          Play Again
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { computed, watch } from 'vue'

// Props for Game Over component
const props = defineProps({
  show: {
    type: Boolean,
    required: true
  },
  score: {
    type: Number,
    default: 0
  },
  survivalTime: {
    type: Number,
    default: 0
  },
  difficulty: {
    type: Number,
    default: 1
  }
})

// Emits for restart event
const emit = defineEmits(['restart'])

// Format survival time as MM:SS
const formatTime = computed(() => {
  const minutes = Math.floor(props.survivalTime / 60)
  const seconds = props.survivalTime % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})

// Handle restart button click
function handleRestart() {
  emit('restart')
}
</script>

<style lang="scss" scoped>
// Variables
$overlay-bg: rgba(0, 0, 0, 0.85);
$card-bg: #1a0000;
$card-border: #ff0000;
$title-color: #ff3333;
$label-color: #ff6666;
$value-color: #ffffff;
$btn-bg: #ff0000;
$btn-hover: #cc0000;
$btn-shadow: rgba(255, 0, 0, 0.4);

// Transition duration
$fade-duration: 0.5s;

// Mixin for centered card
@mixin centered-card($max-width, $padding) {
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: $max-width;
  width: 90%;
  padding: $padding;
  border-radius: 12px;
}

.game-over-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: $overlay-bg;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: pulse-bg 2s ease-in-out infinite;

  .game-over-card {
    @include centered-card(420px, 40px);
    background: $card-bg;
    border: 2px solid $card-border;
    box-shadow: 0 0 40px rgba(255, 0, 0, 0.3);
  }

  .game-over-title {
    font-size: 2.5rem;
    font-weight: bold;
    color: $title-color;
    margin-bottom: 30px;
    text-shadow: 0 0 20px rgba(255, 0, 0, 0.6);
    letter-spacing: 4px;
  }

  .game-over-stats {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
    margin-bottom: 30px;

    .stat-item {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid rgba(255, 0, 0, 0.2);

      &:last-child {
        border-bottom: none;
      }

      .stat-label {
        color: $label-color;
        font-size: 1rem;
        font-weight: 500;
      }

      .stat-value {
        color: $value-color;
        font-size: 1.2rem;
        font-weight: bold;
      }
    }
  }

  .restart-btn {
    background: $btn-bg;
    color: #fff;
    border: none;
    padding: 15px 40px;
    font-size: 1.1rem;
    font-weight: bold;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px $btn-shadow;
    text-transform: uppercase;
    letter-spacing: 2px;

    &:hover {
      background: $btn-hover;
      transform: translateY(-2px);
      box-shadow: 0 6px 25px $btn-shadow;
    }

    &:active {
      transform: translateY(0);
    }
  }
}

// Transitions
.fade-enter-active,
.fade-leave-active {
  transition: opacity $fade-duration ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

// Keyframe animations
@keyframes pulse-bg {
  0%,
  100% {
    background: $overlay-bg;
  }
  50% {
    background: rgba(0, 0, 0, 0.88);
  }
}
</style>
