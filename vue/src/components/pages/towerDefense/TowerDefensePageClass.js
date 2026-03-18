const ACTIONS = {
  UPDATE_GAME_CONFIG_VALUE: 'towerDefense/updateGameConfigValue',
  SET_CURRENT_CURRENCY: 'towerDefense/setCurrentCurrency',
  SELECT_LEVEL: 'towerDefense/selectLevel',
  ADD_TOWER_AT_SLOT: 'towerDefense/addTowerAtSlot',
  UPGRADE_TOWER_AT_SLOT: 'towerDefense/upgradeTowerAtSlot',
  REMOVE_TOWER_AT_SLOT: 'towerDefense/removeTowerAtSlot',
  ADD_ENEMY_AT_POINT: 'towerDefense/addEnemyAtPoint',
  SELECT_ENEMY: 'towerDefense/selectEnemy',
  RESTART_GAME: 'towerDefense/restartGame',
  RUN_SIMULATION_TICK: 'towerDefense/runSimulationTick',
}

class TowerDefensePageClass {
  constructor(payload) {
    this.store = payload.store
    this.boardElement = payload.boardElement
    this.currentLevel = payload.currentLevel
    this.enemySpawnX = payload.enemySpawnX
    this.enemySpawnY = payload.enemySpawnY
    this.selectedEnemyTypeId = payload.selectedEnemyTypeId
    this.normalizeSpawnCoordinate = payload.normalizeSpawnCoordinate
    this.selectedSlotId = payload.selectedSlotId
    this.simulationIntervalId = payload.simulationIntervalId
    this.tickMs = payload.tickMs
  }

  focusBoard = () => {
    if (!this.boardElement.value) {
      return
    }
    this.boardElement.value.focus()
  }

  resetSlotSelection = () => {
    const firstSlot = this.currentLevel.value.towerSlots[0]
    this.selectedSlotId.value = firstSlot ? firstSlot.id : null
  }

  resetEnemySpawnPoint = () => {
    this.enemySpawnX.value = Math.round(this.currentLevel.value.enemySpawn.x)
    this.enemySpawnY.value = Math.round(this.currentLevel.value.enemySpawn.y)
  }

  selectLevel = (levelId) => {
    this.store.dispatch(ACTIONS.SELECT_LEVEL, levelId)
    this.resetSlotSelection()
    this.resetEnemySpawnPoint()
    this.focusBoard()
  }

  selectSlot = (slotId) => {
    this.selectedSlotId.value = slotId
    this.focusBoard()
  }

  addTower = () => {
    if (!this.selectedSlotId.value) {
      return
    }
    this.store.dispatch(ACTIONS.ADD_TOWER_AT_SLOT, this.selectedSlotId.value)
    this.focusBoard()
  }

  upgradeTower = () => {
    if (!this.selectedSlotId.value) {
      return
    }
    this.store.dispatch(ACTIONS.UPGRADE_TOWER_AT_SLOT, this.selectedSlotId.value)
    this.focusBoard()
  }

  removeTower = () => {
    if (!this.selectedSlotId.value) {
      return
    }
    this.store.dispatch(ACTIONS.REMOVE_TOWER_AT_SLOT, this.selectedSlotId.value)
    this.focusBoard()
  }

  spawnEnemyAtCustomPoint = () => {
    const level = this.currentLevel.value
    this.store.dispatch(ACTIONS.ADD_ENEMY_AT_POINT, {
      point: {
        x: this.normalizeSpawnCoordinate(this.enemySpawnX.value, level.enemySpawn.x, level.width),
        y: this.normalizeSpawnCoordinate(this.enemySpawnY.value, level.enemySpawn.y, level.height),
      },
      enemyTypeId: this.selectedEnemyTypeId.value,
    })
    this.focusBoard()
  }

  selectEnemy = (enemyId) => {
    this.store.dispatch(ACTIONS.SELECT_ENEMY, enemyId)
    this.focusBoard()
  }

  updateGameConfigValue = (sectionId, fieldKey, value) => {
    this.store.dispatch(ACTIONS.UPDATE_GAME_CONFIG_VALUE, {
      section: sectionId,
      key: fieldKey,
      value,
    })
  }

  updateCurrentCurrencyValue = (value) => {
    this.store.dispatch(ACTIONS.SET_CURRENT_CURRENCY, value)
  }

  restartGame = () => {
    this.store.dispatch(ACTIONS.RESTART_GAME)
    this.resetSlotSelection()
    this.resetEnemySpawnPoint()
    this.focusBoard()
  }

  runTick = () => {
    this.store.dispatch(ACTIONS.RUN_SIMULATION_TICK, this.tickMs)
  }

  mount = () => {
    this.resetSlotSelection()
    this.resetEnemySpawnPoint()
    this.focusBoard()
    this.simulationIntervalId.value = window.setInterval(() => this.runTick(), this.tickMs)
  }

  unmount = () => {
    if (this.simulationIntervalId.value) {
      window.clearInterval(this.simulationIntervalId.value)
      this.simulationIntervalId.value = null
    }
  }
}

export default TowerDefensePageClass
