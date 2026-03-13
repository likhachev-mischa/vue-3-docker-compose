const MUTATIONS = {
  SET_LEVEL: 'SET_LEVEL',
  ADD_TOWER: 'ADD_TOWER',
  UPGRADE_TOWER: 'UPGRADE_TOWER',
  REMOVE_TOWER: 'REMOVE_TOWER',
  ADD_ENEMY: 'ADD_ENEMY',
  SET_SELECTED_ENEMY: 'SET_SELECTED_ENEMY',
  UPDATE_GAME_CONFIG: 'UPDATE_GAME_CONFIG',
  SET_CURRENT_CURRENCY: 'SET_CURRENT_CURRENCY',
  RESTART_GAME: 'RESTART_GAME',
  APPLY_SIMULATION_TICK: 'APPLY_SIMULATION_TICK',
}

const DEFAULT_LIMITS = {
  MAX_TOWER_LEVEL: 5,
  MIN_COORDINATE: 0,
}

const DEFAULT_ECONOMY = {
  STARTING_CURRENCY: 100,
  TOWER_BUILD_COST: 100,
  TOWER_UPGRADE_COST_BASE: 60,
  TOWER_UPGRADE_COST_STEP: 40,
  ENEMY_KILL_REWARD: 40,
}

const DEFAULT_TOWER_BASE_STATS = {
  damage: 16,
  health: 120,
  rateOfFire: 1.2,
  attackRadius: 110,
}

const DEFAULT_TOWER_UPGRADE_STEP = {
  damage: 6,
  health: 40,
  rateOfFire: 0.2,
  attackRadius: 16,
}

const DEFAULT_ENEMY_BASE_STATS = {
  radius: 10,
  speed: 90,
}

const DEFAULT_PROJECTILE_BASE_STATS = {
  speed: 300,
  radius: 4,
}

export const ENEMY_TYPE_IDS = {
  RED: 'RED',
  BLUE: 'BLUE',
  YELLOW: 'YELLOW',
}

const ENEMY_TYPE_LIST = [
  { id: ENEMY_TYPE_IDS.RED, name: 'Red', colorClass: 'towerDefensePage__enemy--red' },
  { id: ENEMY_TYPE_IDS.BLUE, name: 'Blue', colorClass: 'towerDefensePage__enemy--blue' },
  { id: ENEMY_TYPE_IDS.YELLOW, name: 'Yellow', colorClass: 'towerDefensePage__enemy--yellow' },
]

const DEFAULT_ENEMY_TYPES = {
  [ENEMY_TYPE_IDS.RED]: 20,
  [ENEMY_TYPE_IDS.BLUE]: 30,
  [ENEMY_TYPE_IDS.YELLOW]: 40,
}

const createGameConfig = () => {
  return {
    limits: { ...DEFAULT_LIMITS },
    economy: { ...DEFAULT_ECONOMY },
    towerBaseStats: { ...DEFAULT_TOWER_BASE_STATS },
    towerUpgradeStep: { ...DEFAULT_TOWER_UPGRADE_STEP },
    enemyBaseStats: { ...DEFAULT_ENEMY_BASE_STATS },
    enemyTypes: { ...DEFAULT_ENEMY_TYPES },
    projectileBaseStats: { ...DEFAULT_PROJECTILE_BASE_STATS },
  }
}

const createRuntimeState = (currentLevelId = DEFAULT_LEVEL_ID) => {
  return {
    currentLevelId,
    towersByLevel: createByLevelList(),
    enemiesByLevel: createByLevelList(),
    projectilesByLevel: createByLevelList(),
    currencyByLevel: createByLevelCollection(DEFAULT_ECONOMY.STARTING_CURRENCY),
    selectedEnemyIdByLevel: createByLevelCollection(null),
    nextTowerId: 1,
    nextEnemyId: 1,
    nextProjectileId: 1,
    isGameOver: false,
  }
}

const LEVELS = [
  {
    id: 'MEADOW',
    name: 'Meadow',
    width: 960,
    height: 540,
    enemySpawn: { x: 80, y: 110 },
    path: [
      { x: 80, y: 110 },
      { x: 280, y: 110 },
      { x: 280, y: 300 },
      { x: 580, y: 300 },
      { x: 580, y: 180 },
      { x: 860, y: 180 },
    ],
    towerSlots: [
      { id: 'M1', x: 180, y: 190 },
      { id: 'M2', x: 360, y: 220 },
      { id: 'M3', x: 510, y: 240 },
      { id: 'M4', x: 700, y: 120 },
      { id: 'M5', x: 770, y: 300 },
    ],
  },
  {
    id: 'CANYON',
    name: 'Canyon',
    width: 960,
    height: 540,
    enemySpawn: { x: 120, y: 420 },
    path: [
      { x: 120, y: 420 },
      { x: 330, y: 420 },
      { x: 330, y: 170 },
      { x: 470, y: 170 },
      { x: 470, y: 360 },
      { x: 760, y: 360 },
      { x: 860, y: 250 },
    ],
    towerSlots: [
      { id: 'C1', x: 250, y: 310 },
      { id: 'C2', x: 395, y: 260 },
      { id: 'C3', x: 540, y: 290 },
      { id: 'C4', x: 640, y: 420 },
      { id: 'C5', x: 770, y: 250 },
    ],
  },
]

const createPathSegment = (startPoint, endPoint, distanceFromStart) => {
  const dx = endPoint.x - startPoint.x
  const dy = endPoint.y - startPoint.y
  const length = Math.sqrt(dx * dx + dy * dy)

  return {
    startPoint,
    endPoint,
    dx,
    dy,
    length,
    distanceFromStart,
  }
}

const createPathMeta = (path) => {
  let totalLength = 0
  const segments = []

  path.forEach((point, index) => {
    const nextPoint = path[index + 1]
    if (!nextPoint) {
      return
    }

    const segment = createPathSegment(point, nextPoint, totalLength)
    totalLength += segment.length
    segments.push(segment)
  })

  return {
    segments,
    totalLength,
  }
}

const LEVELS_MAP = LEVELS.reduce((accumulator, level) => {
  accumulator[level.id] = level
  return accumulator
}, {})

const LEVEL_PATH_META_MAP = LEVELS.reduce((accumulator, level) => {
  accumulator[level.id] = createPathMeta(level.path)
  return accumulator
}, {})

const DEFAULT_LEVEL_ID = LEVELS[0].id

const createByLevelCollection = (baseValue) => LEVELS.reduce((accumulator, level) => {
  accumulator[level.id] = baseValue
  return accumulator
}, {})

const createByLevelList = () => LEVELS.reduce((accumulator, level) => {
  accumulator[level.id] = []
  return accumulator
}, {})

const clampValue = (value, min, max) => Math.min(Math.max(value, min), max)
const getLevelPathMeta = (state) => LEVEL_PATH_META_MAP[state.currentLevelId]
const getTowerUpgradeCost = (state, towerLevel) => {
  const { economy } = state.gameConfig
  return economy.TOWER_UPGRADE_COST_BASE + (towerLevel - 1) * economy.TOWER_UPGRADE_COST_STEP
}

const getPointOnPathByDistance = (pathMeta, distance) => {
  if (!pathMeta.segments.length) {
    return null
  }

  const clampedDistance = clampValue(distance, 0, pathMeta.totalLength)
  const segment = pathMeta.segments.find((item) => clampedDistance <= item.distanceFromStart + item.length) || pathMeta.segments[pathMeta.segments.length - 1]
  const segmentDistance = clampedDistance - segment.distanceFromStart
  const ratio = segment.length ? segmentDistance / segment.length : 0

  return {
    x: segment.startPoint.x + segment.dx * ratio,
    y: segment.startPoint.y + segment.dy * ratio,
    pathDistance: clampedDistance,
  }
}

const getClosestPointOnSegment = (segment, point) => {
  if (!segment.length) {
    return {
      x: segment.startPoint.x,
      y: segment.startPoint.y,
      pathDistance: segment.distanceFromStart,
      distanceSquare: 0,
    }
  }

  const pointDx = point.x - segment.startPoint.x
  const pointDy = point.y - segment.startPoint.y
  const projection = ((pointDx * segment.dx) + (pointDy * segment.dy)) / (segment.length * segment.length)
  const ratio = clampValue(projection, 0, 1)
  const closestX = segment.startPoint.x + segment.dx * ratio
  const closestY = segment.startPoint.y + segment.dy * ratio
  const dx = point.x - closestX
  const dy = point.y - closestY

  return {
    x: closestX,
    y: closestY,
    pathDistance: segment.distanceFromStart + segment.length * ratio,
    distanceSquare: dx * dx + dy * dy,
  }
}

const getClosestPointOnPath = (pathMeta, point) => {
  if (!pathMeta.segments.length) {
    return null
  }

  const closestPoint = pathMeta.segments.reduce((nearestPoint, segment) => {
    const candidatePoint = getClosestPointOnSegment(segment, point)
    if (!nearestPoint || candidatePoint.distanceSquare < nearestPoint.distanceSquare) {
      return candidatePoint
    }
    return nearestPoint
  }, null)

  return {
    x: closestPoint.x,
    y: closestPoint.y,
    pathDistance: closestPoint.pathDistance,
  }
}

const createEnemyPosition = (pathMeta, point) => {
  const pathPoint = point ? getClosestPointOnPath(pathMeta, point) : getPointOnPathByDistance(pathMeta, 0)

  if (pathPoint) {
    return pathPoint
  }

  return {
    x: point ? point.x : 0,
    y: point ? point.y : 0,
    pathDistance: 0,
  }
}

const moveEnemyAlongPath = (enemy, deltaMs, pathMeta, speed) => {
  const nextDistance = enemy.pathDistance + (speed * deltaMs) / 1000
  const nextPoint = getPointOnPathByDistance(pathMeta, nextDistance)

  if (!nextPoint) {
    return enemy
  }

  return {
    ...enemy,
    x: nextPoint.x,
    y: nextPoint.y,
    pathDistance: nextPoint.pathDistance,
    hasReachedPathEnd: nextPoint.pathDistance >= pathMeta.totalLength,
  }
}

const getLevel = (state) => LEVELS_MAP[state.currentLevelId] || LEVELS_MAP[DEFAULT_LEVEL_ID]
const getTowers = (state) => state.towersByLevel[state.currentLevelId] || []
const getEnemies = (state) => state.enemiesByLevel[state.currentLevelId] || []
const getProjectiles = (state) => state.projectilesByLevel[state.currentLevelId] || []
const getCurrency = (state) => state.currencyByLevel[state.currentLevelId] || 0

class TowerEntity {
  constructor(payload) {
    this.id = payload.id
    this.slotId = payload.slotId
    this.x = payload.x
    this.y = payload.y
    this.level = 1
    this.damage = payload.baseStats.damage
    this.health = payload.baseStats.health
    this.rateOfFire = payload.baseStats.rateOfFire
    this.attackRadius = payload.baseStats.attackRadius
    this.cooldownMs = 0
  }
}

class EnemyEntity {
  constructor(payload) {
    this.id = payload.id
    this.enemyTypeId = payload.enemyTypeId
    this.enemyColorClass = payload.enemyColorClass
    this.x = payload.x
    this.y = payload.y
    this.health = payload.health
    this.radius = payload.baseStats.radius
    this.speed = payload.baseStats.speed
    this.pathDistance = payload.pathDistance || 0
    this.hasReachedPathEnd = false
  }
}

class ProjectileEntity {
  constructor(payload) {
    this.id = payload.id
    this.sourceTowerId = payload.sourceTowerId
    this.targetEnemyId = payload.targetEnemyId
    this.damage = payload.damage
    this.speed = payload.speed
    this.radius = payload.radius
    this.x = payload.x
    this.y = payload.y
  }
}

export default {
  namespaced: true,
  state () {
    return {
      levels: LEVELS,
      gameConfig: createGameConfig(),
      ...createRuntimeState(),
    }
  },
  getters: {
    getLevels: (state) => state.levels,
    getCurrentLevel: (state) => getLevel(state),
    getTowers: (state) => getTowers(state),
    getEnemies: (state) => getEnemies(state),
    getProjectiles: (state) => getProjectiles(state),
    getCurrency: (state) => getCurrency(state),
    getGameConfig: (state) => state.gameConfig,
    getEnemyTypes: () => ENEMY_TYPE_LIST,
    getIsGameOver: (state) => state.isGameOver,
    getSelectedEnemyId: (state) => state.selectedEnemyIdByLevel[state.currentLevelId],
  },
  mutations: {
    [MUTATIONS.SET_LEVEL]: (state, levelId) => {
      if (state.isGameOver) {
        return
      }
      if (!LEVELS_MAP[levelId]) {
        return
      }
      state.currentLevelId = levelId
    },
    [MUTATIONS.ADD_TOWER]: (state, slotId) => {
      if (state.isGameOver) {
        return
      }
      const level = getLevel(state)
      const slot = level.towerSlots.find((item) => item.id === slotId)
      if (!slot) {
        return
      }

      const towers = getTowers(state)
      const hasTower = towers.find((item) => item.slotId === slotId)
      if (hasTower) {
        return
      }

      if (getCurrency(state) < state.gameConfig.economy.TOWER_BUILD_COST) {
        return
      }

      const tower = new TowerEntity({
        id: state.nextTowerId,
        slotId: slot.id,
        x: slot.x,
        y: slot.y,
        baseStats: state.gameConfig.towerBaseStats,
      })

      state.nextTowerId += 1
      state.towersByLevel[state.currentLevelId] = [...towers, tower]
      state.currencyByLevel[state.currentLevelId] = getCurrency(state) - state.gameConfig.economy.TOWER_BUILD_COST
    },
    [MUTATIONS.UPGRADE_TOWER]: (state, slotId) => {
      if (state.isGameOver) {
        return
      }
      const towers = getTowers(state)
      const towerIndex = towers.findIndex((item) => item.slotId === slotId)
      if (towerIndex < 0) {
        return
      }

      const tower = towers[towerIndex]
      if (tower.level >= state.gameConfig.limits.MAX_TOWER_LEVEL) {
        return
      }

      const upgradeCost = getTowerUpgradeCost(state, tower.level)
      if (getCurrency(state) < upgradeCost) {
        return
      }

      const upgradedTower = {
        ...tower,
        level: tower.level + 1,
        damage: tower.damage + state.gameConfig.towerUpgradeStep.damage,
        health: tower.health + state.gameConfig.towerUpgradeStep.health,
        rateOfFire: tower.rateOfFire + state.gameConfig.towerUpgradeStep.rateOfFire,
        attackRadius: tower.attackRadius + state.gameConfig.towerUpgradeStep.attackRadius,
      }

      state.towersByLevel[state.currentLevelId] = towers.map((item, index) => {
        if (index === towerIndex) {
          return upgradedTower
        }
        return item
      })
      state.currencyByLevel[state.currentLevelId] = getCurrency(state) - upgradeCost
    },
    [MUTATIONS.REMOVE_TOWER]: (state, slotId) => {
      if (state.isGameOver) {
        return
      }
      const towers = getTowers(state)
      state.towersByLevel[state.currentLevelId] = towers.filter((item) => item.slotId !== slotId)
    },
    [MUTATIONS.ADD_ENEMY]: (state, payload) => {
      if (state.isGameOver) {
        return
      }
      const level = getLevel(state)
      const pathMeta = getLevelPathMeta(state)
      const enemies = getEnemies(state)
      const point = payload && payload.point ? payload.point : payload
      const enemyTypeId = payload && payload.enemyTypeId ? payload.enemyTypeId : ENEMY_TYPE_IDS.RED
      const enemyType = ENEMY_TYPE_LIST.find((item) => item.id === enemyTypeId)
      const enemyPosition = createEnemyPosition(pathMeta, point || level.enemySpawn)
      if (!enemyType) {
        return
      }
      const enemy = new EnemyEntity({
        id: state.nextEnemyId,
        enemyTypeId,
        enemyColorClass: enemyType.colorClass,
        x: clampValue(enemyPosition.x, state.gameConfig.limits.MIN_COORDINATE, level.width),
        y: clampValue(enemyPosition.y, state.gameConfig.limits.MIN_COORDINATE, level.height),
        pathDistance: enemyPosition.pathDistance,
        baseStats: state.gameConfig.enemyBaseStats,
        health: state.gameConfig.enemyTypes[enemyTypeId],
      })

      state.nextEnemyId += 1
      state.enemiesByLevel[state.currentLevelId] = [...enemies, enemy]
      state.selectedEnemyIdByLevel[state.currentLevelId] = enemy.id
    },
    [MUTATIONS.SET_SELECTED_ENEMY]: (state, enemyId) => {
      if (state.isGameOver) {
        return
      }
      const enemies = getEnemies(state)
      const targetEnemy = enemies.find((item) => item.id === enemyId)
      if (!targetEnemy) {
        state.selectedEnemyIdByLevel[state.currentLevelId] = null
        return
      }
      state.selectedEnemyIdByLevel[state.currentLevelId] = targetEnemy.id
    },
    [MUTATIONS.UPDATE_GAME_CONFIG]: (state, payload) => {
      const section = state.gameConfig[payload.section]
      if (!section || typeof section[payload.key] === 'undefined') {
        return
      }

      const nextValue = Number(payload.value)
      if (Number.isNaN(nextValue)) {
        return
      }

      state.gameConfig = {
        ...state.gameConfig,
        [payload.section]: {
          ...section,
          [payload.key]: nextValue,
        },
      }
    },
    [MUTATIONS.SET_CURRENT_CURRENCY]: (state, value) => {
      const nextValue = Number(value)
      if (Number.isNaN(nextValue)) {
        return
      }
      state.currencyByLevel[state.currentLevelId] = Math.max(0, nextValue)
    },
    [MUTATIONS.RESTART_GAME]: (state) => {
      Object.assign(state, createRuntimeState(state.currentLevelId))
    },
    [MUTATIONS.APPLY_SIMULATION_TICK]: (state, deltaMs) => {
      if (state.isGameOver) {
        return
      }
      const pathMeta = getLevelPathMeta(state)
      const towers = getTowers(state)
      const enemies = getEnemies(state)
      const projectiles = getProjectiles(state)

      const nextEnemies = enemies.map((enemy) => moveEnemyAlongPath(enemy, deltaMs, pathMeta, state.gameConfig.enemyBaseStats.speed))
      const movedProjectiles = []

      projectiles.forEach((projectile) => {
        const targetEnemy = nextEnemies.find((enemy) => enemy.id === projectile.targetEnemyId)
        if (!targetEnemy) {
          return
        }

        const dx = targetEnemy.x - projectile.x
        const dy = targetEnemy.y - projectile.y
        const distance = Math.sqrt(dx * dx + dy * dy)
        const hitDistance = targetEnemy.radius + projectile.radius

        if (distance <= hitDistance) {
          targetEnemy.health -= projectile.damage
          return
        }

        const step = (projectile.speed * deltaMs) / 1000
        if (step >= distance) {
          targetEnemy.health -= projectile.damage
          return
        }

        const normalizer = distance || 1
        movedProjectiles.push({
          ...projectile,
          x: projectile.x + (dx / normalizer) * step,
          y: projectile.y + (dy / normalizer) * step,
        })
      })

      const createdProjectiles = []
      const enemiesForTargeting = nextEnemies.filter((enemy) => enemy.health > 0)

      const nextTowers = towers.map((tower) => {
        const nextCooldown = Math.max(0, tower.cooldownMs - deltaMs)
        if (nextCooldown > 0 || !enemiesForTargeting.length) {
          return {
            ...tower,
            cooldownMs: nextCooldown,
          }
        }

        const attackRadiusSquare = tower.attackRadius * tower.attackRadius
        const targetEnemy = enemiesForTargeting.find((enemy) => {
          const dx = enemy.x - tower.x
          const dy = enemy.y - tower.y
          return dx * dx + dy * dy <= attackRadiusSquare
        })
        if (!targetEnemy) {
          return {
            ...tower,
            cooldownMs: 0,
          }
        }

        const projectile = new ProjectileEntity({
          id: state.nextProjectileId,
          sourceTowerId: tower.id,
          targetEnemyId: targetEnemy.id,
          damage: tower.damage,
          speed: state.gameConfig.projectileBaseStats.speed,
          radius: state.gameConfig.projectileBaseStats.radius,
          x: tower.x,
          y: tower.y,
        })
        state.nextProjectileId += 1
        createdProjectiles.push(projectile)

        return {
          ...tower,
          cooldownMs: 1000 / tower.rateOfFire,
        }
      })

      const defeatedEnemies = nextEnemies.filter((enemy) => enemy.health <= 0)
      const escapedEnemy = nextEnemies.find((enemy) => enemy.hasReachedPathEnd)
      const aliveEnemies = nextEnemies.filter((enemy) => enemy.health > 0 && !enemy.hasReachedPathEnd)
      const aliveEnemyMap = aliveEnemies.reduce((accumulator, enemy) => {
        accumulator[enemy.id] = true
        return accumulator
      }, {})
      const aliveProjectiles = [...movedProjectiles, ...createdProjectiles].filter((projectile) => aliveEnemyMap[projectile.targetEnemyId])
      const selectedEnemyId = state.selectedEnemyIdByLevel[state.currentLevelId]
      const selectedEnemyAlive = aliveEnemies.find((enemy) => enemy.id === selectedEnemyId)

      state.towersByLevel[state.currentLevelId] = nextTowers
      state.enemiesByLevel[state.currentLevelId] = aliveEnemies
      state.projectilesByLevel[state.currentLevelId] = aliveProjectiles
      state.currencyByLevel[state.currentLevelId] = getCurrency(state) + defeatedEnemies.length * state.gameConfig.economy.ENEMY_KILL_REWARD
      state.selectedEnemyIdByLevel[state.currentLevelId] = selectedEnemyAlive ? selectedEnemyId : null
      state.isGameOver = Boolean(escapedEnemy)
    },
  },
  actions: {
    selectLevel: (store, levelId) => {
      store.commit(MUTATIONS.SET_LEVEL, levelId)
    },
    addTowerAtSlot: (store, slotId) => {
      store.commit(MUTATIONS.ADD_TOWER, slotId)
    },
    upgradeTowerAtSlot: (store, slotId) => {
      store.commit(MUTATIONS.UPGRADE_TOWER, slotId)
    },
    removeTowerAtSlot: (store, slotId) => {
      store.commit(MUTATIONS.REMOVE_TOWER, slotId)
    },
    addEnemyAtPoint: (store, point) => {
      store.commit(MUTATIONS.ADD_ENEMY, point)
    },
    selectEnemy: (store, enemyId) => {
      store.commit(MUTATIONS.SET_SELECTED_ENEMY, enemyId)
    },
    updateGameConfigValue: (store, payload) => {
      store.commit(MUTATIONS.UPDATE_GAME_CONFIG, payload)
    },
    setCurrentCurrency: (store, value) => {
      store.commit(MUTATIONS.SET_CURRENT_CURRENCY, value)
    },
    restartGame: (store) => {
      store.commit(MUTATIONS.RESTART_GAME)
    },
    runSimulationTick: (store, deltaMs) => {
      store.commit(MUTATIONS.APPLY_SIMULATION_TICK, deltaMs)
    },
  }
}
