// GameHUD.vue - Displays score, health, difficulty, and survival timer
<template>
  <div class="game-hud">
    <!-- Score and Timer -->
    <div class="hud-section">
      <div class="hud-item score">
        <span class="hud-label">SCORE</span>
        <span class="hud-value">{{ score }}</span>
      </div>
      <div class="hud-item timer">
        <span class="hud-label">TIME</span>
        <span class="hud-value">{{ formatTime }}</span>
      </div>
    </div>

    <!-- Health Bar -->
    <div class="hud-section">
      <div class="hud-item health">
        <span class="hud-label">HEALTH</span>
        <div class="health-bar-container">
          <div
            class="health-bar"
            :style="healthBarStyle"
          >
            <span class="health-text">{{ health }} / {{ maxHealth }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Difficulty -->
    <div class="hud-section">
      <div class="hud-item difficulty">
        <span class="hud-label">DIFFICULTY</span>
        <span class="hud-value difficulty-value">Level {{ difficulty }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

// Props for Game HUD
const props = defineProps({
  health: {
    type: Number,
    required: true
  },
  maxHealth: {
    type: Number,
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  difficulty: {
    type: Number,
    required: true
  },
  survivalTime: {
    type: Number,
    required: true
  }
})

// Format survival time as MM:SS
const formatTime = computed(() => {
  const minutes = Math.floor(props.survivalTime / 60)
  const seconds = props.survivalTime % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})

// Calculate health bar width percentage
const healthPercent = computed(() => {
  return (props.health / props.maxHealth) * 100
})

// Health bar style
const healthBarStyle = computed(() => {
  let colorClass = 'full'
  let colorVar = '--health-full'

  if (props.health <= 20) {
    colorVar = '--health-critical'
  } else if (props.health <= 50) {
    colorVar = '--health-low'
  } else if (props.health <= 75) {
    colorVar = '--health-medium'
  }

  return {
    width: `${healthPercent.value}%`,
    backgroundColor: `var(${colorVar})`
  }
})
</script>

<style lang="scss" scoped>
// Variables
$hud-bg: rgba(10, 0, 0, 0.9);
$hud-border: #ff0000;
$hud-padding: 15px 25px;
$section-gap: 20px;
$label-color: #ff6666;
$value-color: #ffffff;
$score-color: #ffaa00;
$health-full: #00cc66;
$health-medium: #ffaa00;
$health-low: #ff6600;
$health-critical: #ff0000;
$health-bar-bg: rgba(255, 0, 0, 0.2);
$diff-color: #ff44ff;

// Mixin for HUD items
@mixin hud-item-base {
  display: flex;
  flex-direction: column;
  gap: 5px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 0, 0, 0.2);
  border-radius: 6px;
  padding: 10px 15px;
  min-width: 120px;
}

.game-hud {
  display: flex;
  flex-wrap: wrap;
  gap: $section-gap;
  justify-content: center;
  align-items: stretch;
  width: 100%;
  padding: $hud-padding;
  background: $hud-bg;
  border-bottom: 2px solid $hud-border;
  box-shadow: 0 4px 20px rgba(255, 0, 0, 0.3);

  .hud-section {
    display: flex;
    flex-direction: row;
    gap: 10px;
    flex-wrap: wrap;
  }

  .hud-item {
    @include hud-item-base;

    .hud-label {
      color: $label-color;
      font-size: 0.75rem;
      font-weight: bold;
      letter-spacing: 2px;
      text-transform: uppercase;
    }

    .hud-value {
      color: $value-color;
      font-size: 1.5rem;
      font-weight: bold;

      &.score-value {
        color: $score-color;
        font-size: 1.2rem;
      }

      &.difficulty-value {
        color: $diff-color;
        font-size: 1.2rem;
      }

      &.timer-value {
        color: #aaa;
        font-family: 'Courier New', monospace;
        letter-spacing: 3px;
      }
    }

    &.score {
      .hud-value {
        color: $score-color;
      }
    }

    &.timer {
      .hud-value {
        font-size: 1.2rem;
      }
    }

    &.health {
      flex-direction: row;
      align-items: center;
      gap: 15px;
      min-width: 280px;
      padding: 10px 20px;

      .health-bar-container {
        flex: 1;
        height: 22px;
        background: $health-bar-bg;
        border-radius: 11px;
        overflow: hidden;
        border: 1px solid rgba(255, 0, 0, 0.3);

        .health-bar {
          height: 100%;
          width: 100%;
          transition: width 0.3s ease, background-color 0.3s ease;
          border-radius: 11px;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding-right: 8px;
          min-width: 60px;

          .health-text {
            color: #fff;
            font-size: 0.7rem;
            font-weight: bold;
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
            white-space: nowrap;
          }
        }
      }
    }

    &.difficulty {
      .hud-value {
        color: $diff-color;
      }
    }
  }
}
</style>
