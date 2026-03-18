<template>
  <div class="towerDefensePage">
    <div v-if="isGameOver" class="towerDefensePage__gameOver">
      <div class="towerDefensePage__gameOverDialog">
        <div class="towerDefensePage__gameOverTitle">Game Over</div>
        <div class="towerDefensePage__text">An enemy reached the end of the path</div>
        <button
          type="button"
          class="towerDefensePage__actionButton"
          @click="() => page.restartGame()"
        >
          Restart
        </button>
      </div>
    </div>

    <div class="towerDefensePage__topBar">
      <div class="towerDefensePage__levelList">
        <button
          v-for="level in levels"
          :key="level.id"
          type="button"
          class="towerDefensePage__levelButton"
          :class="{ 'towerDefensePage__levelButton--active': level.id === currentLevel.id }"
          @click="() => page.selectLevel(level.id)"
        >
          {{ level.name }}
        </button>
      </div>
      <div class="towerDefensePage__currencyBox">
        Coins: {{ currency }}
      </div>
    </div>

    <div class="towerDefensePage__layout">
      <div class="towerDefensePage__main">
        <div
          ref="boardElement"
          class="towerDefensePage__boardFrame"
          tabindex="0"
        >
          <svg
            :viewBox="viewBox"
            class="towerDefensePage__board"
          >
            <polyline :points="pathPoints" class="towerDefensePage__path" />

            <circle
              v-for="tower in towers"
              :key="`range-${tower.id}`"
              :cx="tower.x"
              :cy="tower.y"
              :r="tower.attackRadius"
              class="towerDefensePage__towerRange"
            />

            <circle
              v-for="slot in currentLevel.towerSlots"
              :key="slot.id"
              :cx="slot.x"
              :cy="slot.y"
              :r="18"
              class="towerDefensePage__slot"
              :class="{
                'towerDefensePage__slot--active': slot.id === selectedSlotId,
                'towerDefensePage__slot--busy': Boolean(towerBySlotId[slot.id]),
              }"
              @click.stop="() => page.selectSlot(slot.id)"
            />

            <circle
              v-for="tower in towers"
              :key="tower.id"
              :cx="tower.x"
              :cy="tower.y"
              :r="12"
              class="towerDefensePage__tower"
            />

            <circle
              v-for="enemy in enemies"
              :key="enemy.id"
              :cx="enemy.x"
              :cy="enemy.y"
              :r="enemy.radius"
              class="towerDefensePage__enemy"
              :class="[enemy.enemyColorClass, { 'towerDefensePage__enemy--active': enemy.id === selectedEnemyId }]"
              @click.stop="() => page.selectEnemy(enemy.id)"
            />

            <circle
              v-for="projectile in projectiles"
              :key="projectile.id"
              :cx="projectile.x"
              :cy="projectile.y"
              :r="projectile.radius"
              class="towerDefensePage__projectile"
            />
          </svg>
        </div>

        <div class="towerDefensePage__adminPanel">
          <div class="towerDefensePage__sectionTitle">Admin Panel</div>
          <div class="towerDefensePage__adminList">
            <label class="towerDefensePage__pointLabel">
              Current Coins
              <input
                :value="currency"
                type="number"
                class="towerDefensePage__pointInput"
                @input="(event) => page.updateCurrentCurrencyValue(event.target.value)"
              >
            </label>
            <div
              v-for="section in adminSections"
              :key="section.id"
              class="towerDefensePage__adminSection"
            >
              <div class="towerDefensePage__adminTitle">{{ section.title }}</div>
              <label
                v-for="field in section.fields"
                :key="field.key"
                class="towerDefensePage__pointLabel"
              >
                {{ field.label }}
                <input
                  :value="gameConfig[section.id][field.key]"
                  type="number"
                  class="towerDefensePage__pointInput"
                  @input="(event) => page.updateGameConfigValue(section.id, field.key, event.target.value)"
                >
              </label>
            </div>
          </div>
        </div>
      </div>

      <div class="towerDefensePage__panel">
        <div class="towerDefensePage__panelSection">
          <div class="towerDefensePage__sectionTitle">Selected Slot</div>
          <div class="towerDefensePage__text">{{ selectedSlotText }}</div>
          <div class="towerDefensePage__actions">
            <button
              type="button"
              class="towerDefensePage__actionButton"
              :disabled="!canAddTower"
              @click="() => page.addTower()"
            >
              Add Tower {{ towerBuildCost }}
            </button>
            <button
              type="button"
              class="towerDefensePage__actionButton"
              :disabled="!canUpgradeTower"
              @click="() => page.upgradeTower()"
            >
              Upgrade Tower {{ selectedTowerUpgradeCost }}
            </button>
            <button
              type="button"
              class="towerDefensePage__actionButton towerDefensePage__actionButton--danger"
              :disabled="!selectedTower"
              @click="() => page.removeTower()"
            >
              Remove Tower
            </button>
          </div>
        </div>

        <div class="towerDefensePage__panelSection">
          <div class="towerDefensePage__sectionTitle">Economy</div>
          <div class="towerDefensePage__text">Coins: {{ currency }}</div>
          <div class="towerDefensePage__text">Build Cost: {{ towerBuildCost }}</div>
          <div class="towerDefensePage__text">Upgrade Cost: {{ selectedTowerUpgradeCost }}</div>
          <div class="towerDefensePage__text">Kill Reward: {{ enemyKillReward }}</div>
        </div>

        <div class="towerDefensePage__panelSection">
          <div class="towerDefensePage__sectionTitle">Tower Stats</div>
          <div v-if="selectedTower" class="towerDefensePage__statsList">
            <div class="towerDefensePage__text">Level: {{ selectedTower.level }}</div>
            <div class="towerDefensePage__text">Damage: {{ selectedTower.damage }}</div>
            <div class="towerDefensePage__text">Health: {{ selectedTower.health }}</div>
            <div class="towerDefensePage__text">Rate: {{ selectedTower.rateOfFire.toFixed(1) }}</div>
            <div class="towerDefensePage__text">Radius: {{ selectedTower.attackRadius }}</div>
          </div>
          <div v-else class="towerDefensePage__text">No tower in selected slot</div>
        </div>

        <div class="towerDefensePage__panelSection">
          <div class="towerDefensePage__sectionTitle">Enemy Spawn</div>
          <div class="towerDefensePage__pointInputs">
            <label class="towerDefensePage__pointLabel">
              X
              <input v-model.number="enemySpawnX" type="number" class="towerDefensePage__pointInput">
            </label>
            <label class="towerDefensePage__pointLabel">
              Y
              <input v-model.number="enemySpawnY" type="number" class="towerDefensePage__pointInput">
            </label>
            <label class="towerDefensePage__pointLabel">
              Type
              <select v-model="selectedEnemyTypeId" class="towerDefensePage__pointInput towerDefensePage__select">
                <option v-for="enemyType in enemyTypes" :key="enemyType.id" :value="enemyType.id">
                  {{ enemyType.name }}
                </option>
              </select>
            </label>
          </div>
          <button type="button" class="towerDefensePage__actionButton" @click="() => page.spawnEnemyAtCustomPoint()">
            Add Enemy On Path
          </button>
        </div>

        <div class="towerDefensePage__panelSection">
          <div class="towerDefensePage__sectionTitle">Enemy Route</div>
          <div class="towerDefensePage__text">Enemies: {{ enemies.length }}</div>
          <div class="towerDefensePage__text">Projectiles: {{ projectiles.length }}</div>
          <div class="towerDefensePage__text">{{ selectedEnemyText }}</div>
          <div class="towerDefensePage__hint">
            Enemies automatically follow the highlighted path at a constant speed
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useStore } from 'vuex'
import { ENEMY_TYPE_IDS } from '@/store/towerDefense'
import TowerDefensePageClass from '@/components/pages/towerDefense/TowerDefensePageClass'

const TICK_MS = 120
const ADMIN_SECTIONS = [
  {
    id: 'limits',
    title: 'Limits',
    fields: [
      { key: 'MAX_TOWER_LEVEL', label: 'Max Tower Level' },
      { key: 'MIN_COORDINATE', label: 'Min Coordinate' },
    ],
  },
  {
    id: 'economy',
    title: 'Economy',
    fields: [
      { key: 'STARTING_CURRENCY', label: 'Starting Currency' },
      { key: 'TOWER_BUILD_COST', label: 'Tower Build Cost' },
      { key: 'TOWER_UPGRADE_COST_BASE', label: 'Upgrade Cost Base' },
      { key: 'TOWER_UPGRADE_COST_STEP', label: 'Upgrade Cost Step' },
      { key: 'ENEMY_KILL_REWARD', label: 'Enemy Kill Reward' },
    ],
  },
  {
    id: 'towerBaseStats',
    title: 'Tower Base',
    fields: [
      { key: 'damage', label: 'Damage' },
      { key: 'health', label: 'Health' },
      { key: 'rateOfFire', label: 'Rate Of Fire' },
      { key: 'attackRadius', label: 'Attack Radius' },
    ],
  },
  {
    id: 'towerUpgradeStep',
    title: 'Tower Upgrade',
    fields: [
      { key: 'damage', label: 'Damage Step' },
      { key: 'health', label: 'Health Step' },
      { key: 'rateOfFire', label: 'Rate Of Fire Step' },
      { key: 'attackRadius', label: 'Attack Radius Step' },
    ],
  },
  {
    id: 'enemyBaseStats',
    title: 'Enemy',
    fields: [
      { key: 'radius', label: 'Radius' },
      { key: 'speed', label: 'Speed' },
    ],
  },
  {
    id: 'enemyTypes',
    title: 'Enemy Types',
    fields: [
      { key: ENEMY_TYPE_IDS.RED, label: 'Red Health' },
      { key: ENEMY_TYPE_IDS.BLUE, label: 'Blue Health' },
      { key: ENEMY_TYPE_IDS.YELLOW, label: 'Yellow Health' },
    ],
  },
  {
    id: 'projectileBaseStats',
    title: 'Projectile',
    fields: [
      { key: 'speed', label: 'Speed' },
      { key: 'radius', label: 'Radius' },
    ],
  },
]

const store = useStore()

const boardElement = ref(null)
const selectedSlotId = ref(null)
const simulationIntervalId = ref(null)
const enemySpawnX = ref(0)
const enemySpawnY = ref(0)
const selectedEnemyTypeId = ref(ENEMY_TYPE_IDS.RED)

const levels = computed(() => store.getters['towerDefense/getLevels'])
const currentLevel = computed(() => store.getters['towerDefense/getCurrentLevel'])
const towers = computed(() => store.getters['towerDefense/getTowers'])
const enemies = computed(() => store.getters['towerDefense/getEnemies'])
const projectiles = computed(() => store.getters['towerDefense/getProjectiles'])
const currency = computed(() => store.getters['towerDefense/getCurrency'])
const gameConfig = computed(() => store.getters['towerDefense/getGameConfig'])
const enemyTypes = computed(() => store.getters['towerDefense/getEnemyTypes'])
const isGameOver = computed(() => store.getters['towerDefense/getIsGameOver'])
const selectedEnemyId = computed(() => store.getters['towerDefense/getSelectedEnemyId'])

const viewBox = computed(() => `0 0 ${currentLevel.value.width} ${currentLevel.value.height}`)
const pathPoints = computed(() => currentLevel.value.path.map((point) => `${point.x},${point.y}`).join(' '))
const adminSections = computed(() => ADMIN_SECTIONS)
const towerBuildCost = computed(() => gameConfig.value.economy.TOWER_BUILD_COST)
const towerUpgradeCostBase = computed(() => gameConfig.value.economy.TOWER_UPGRADE_COST_BASE)
const towerUpgradeCostStep = computed(() => gameConfig.value.economy.TOWER_UPGRADE_COST_STEP)
const enemyKillReward = computed(() => gameConfig.value.economy.ENEMY_KILL_REWARD)

const towerBySlotId = computed(() => {
  const map = {}
  towers.value.forEach((tower) => {
    map[tower.slotId] = tower
  })
  return map
})

const selectedSlot = computed(() => {
  const slotList = currentLevel.value.towerSlots || []
  return slotList.find((slot) => slot.id === selectedSlotId.value) || null
})

const selectedTower = computed(() => {
  if (!selectedSlotId.value) {
    return null
  }
  return towerBySlotId.value[selectedSlotId.value] || null
})

const canAddTower = computed(() => {
  if (!selectedSlotId.value) {
    return false
  }
  if (selectedTower.value) {
    return false
  }
  return currency.value >= towerBuildCost.value
})

const selectedTowerUpgradeCost = computed(() => {
  if (!selectedTower.value) {
    return towerUpgradeCostBase.value
  }
  return towerUpgradeCostBase.value + (selectedTower.value.level - 1) * towerUpgradeCostStep.value
})

const canUpgradeTower = computed(() => {
  if (!selectedTower.value) {
    return false
  }
  if (selectedTower.value.level >= gameConfig.value.limits.MAX_TOWER_LEVEL) {
    return false
  }
  return currency.value >= selectedTowerUpgradeCost.value
})

const selectedSlotText = computed(() => {
  if (!selectedSlot.value) {
    return 'No slot selected'
  }
  return `${selectedSlot.value.id}  x:${Math.round(selectedSlot.value.x)} y:${Math.round(selectedSlot.value.y)}`
})

const selectedEnemy = computed(() => {
  if (!selectedEnemyId.value) {
    return null
  }
  return enemies.value.find((enemy) => enemy.id === selectedEnemyId.value) || null
})

const selectedEnemyText = computed(() => {
  if (!selectedEnemy.value) {
    return 'No enemy selected'
  }
  return `Enemy #${selectedEnemy.value.id}  type:${selectedEnemy.value.enemyTypeId}  hp:${Math.round(selectedEnemy.value.health)}  x:${Math.round(selectedEnemy.value.x)} y:${Math.round(selectedEnemy.value.y)}  route:${Math.round(selectedEnemy.value.pathDistance)}`
})

const normalizeSpawnCoordinate = (value, fallback, max) => {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return fallback
  }
  return Math.min(Math.max(value, 0), max)
}

const page = new TowerDefensePageClass({
  store,
  boardElement,
  currentLevel,
  enemySpawnX,
  enemySpawnY,
  selectedEnemyTypeId,
  normalizeSpawnCoordinate,
  selectedSlotId,
  simulationIntervalId,
  tickMs: TICK_MS,
})

onMounted(() => page.mount())
onBeforeUnmount(() => page.unmount())
</script>

<style scoped lang="scss">
.towerDefensePage {
  display: flex;
  flex-direction: column;
  gap: 12px;

  &__topBar {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  &__gameOver {
    position: fixed;
    inset: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(15, 24, 19, 0.52);
    padding: 16px;
  }

  &__gameOverDialog {
    width: min(100%, 320px);
    border: 1px solid #c3d0c8;
    border-radius: 10px;
    padding: 20px;
    background: #f8fbf9;
    display: flex;
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }

  &__gameOverTitle {
    color: #1d2b22;
    font-size: 22px;
    font-weight: 700;
  }

  &__levelList {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  &__currencyBox {
    border: 1px solid #c3d0c8;
    border-radius: 6px;
    padding: 6px 10px;
    background: #f8fbf9;
    color: #26382f;
    font-size: 13px;
    font-weight: 700;
  }

  &__levelButton,
  &__actionButton {
    border: 1px solid #bac7bf;
    background: #ffffff;
    color: #1d2b22;
    border-radius: 6px;
    padding: 6px 10px;
    cursor: pointer;

    &:disabled {
      opacity: 0.55;
      cursor: default;
    }
  }

  &__levelButton--active {
    background: #d8f0de;
    border-color: #5f9d74;
  }

  &__layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 290px;
    gap: 12px;
  }

  &__main {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  &__boardFrame {
    border: 1px solid #c3d0c8;
    border-radius: 8px;
    overflow: hidden;
    background: #eef5f2;
    outline: none;

    &:focus {
      box-shadow: 0 0 0 2px #5f9d74;
    }
  }

  &__board {
    width: 100%;
    display: block;
    aspect-ratio: 16 / 9;
  }

  &__path {
    fill: none;
    stroke: #4f6369;
    stroke-width: 18;
    stroke-linejoin: round;
    stroke-linecap: round;
  }

  &__towerRange {
    fill: rgba(58, 125, 74, 0.12);
    stroke: rgba(58, 125, 74, 0.35);
    stroke-width: 1;
    pointer-events: none;
  }

  &__slot {
    fill: #f1ebd7;
    stroke: #9a936d;
    stroke-width: 2;
    cursor: pointer;
  }

  &__slot--busy {
    fill: #ddd4b0;
  }

  &__slot--active {
    stroke: #2a7d45;
  }

  &__tower {
    fill: #336f53;
    stroke: #103e28;
    stroke-width: 2;
  }

  &__enemy {
    fill: #7d7d7d;
    stroke: #434343;
    stroke-width: 2;
    cursor: pointer;

    &--red {
      fill: #b83c3c;
      stroke: #631212;
    }

    &--blue {
      fill: #4077c9;
      stroke: #1b3b72;
    }

    &--yellow {
      fill: #ddb93f;
      stroke: #7d6412;
    }

    &--active {
      stroke: #ffe17d;
      stroke-width: 3;
    }
  }

  &__projectile {
    fill: #f4c841;
    stroke: #7a6018;
    stroke-width: 1;
    pointer-events: none;
  }

  &__panel {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__panelSection {
    border: 1px solid #c3d0c8;
    border-radius: 8px;
    padding: 10px;
    background: #f8fbf9;
  }

  &__adminPanel {
    border: 1px solid #c3d0c8;
    border-radius: 8px;
    padding: 10px;
    background: #f8fbf9;
  }

  &__adminList,
  &__adminSection {
    display: grid;
    gap: 12px;
  }

  &__adminList {
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    align-items: start;
  }

  &__adminSection {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    padding: 12px;
    border: 1px solid #dbe5df;
    border-radius: 6px;
    background: #ffffff;
  }

  &__adminTitle {
    grid-column: 1 / -1;
    color: #1d2b22;
    font-size: 13px;
    font-weight: 700;
  }

  &__sectionTitle {
    font-size: 14px;
    font-weight: 700;
    margin-bottom: 8px;
    color: #000000;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }

  &__pointInputs {
    display: flex;
    gap: 8px;
    margin-bottom: 8px;
  }

  &__pointLabel {
    display: flex;
    flex-direction: column;
    gap: 4px;
    color: #30443a;
    font-size: 12px;
  }

  &__pointInput {
    border: 1px solid #bac7bf;
    border-radius: 6px;
    padding: 4px 6px;
    width: 90px;
  }

  &__select {
    background: #ffffff;
  }

  &__actionButton--danger {
    border-color: #cb9999;
    color: #7f2323;
  }

  &__statsList,
  &__text {
    display: flex;
    flex-direction: column;
    gap: 4px;
    color: #26382f;
    font-size: 13px;
  }

  &__hint {
    margin-top: 8px;
    color: #4b6257;
    font-size: 12px;
    line-height: 1.3;
  }

  @media (max-width: 1040px) {
    &__layout {
      grid-template-columns: minmax(0, 1fr);
    }
  }
}
</style>
