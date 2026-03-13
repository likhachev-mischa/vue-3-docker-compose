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
    this.store.dispatch('towerDefense/selectLevel', levelId)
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
    this.store.dispatch('towerDefense/addTowerAtSlot', this.selectedSlotId.value)
    this.focusBoard()
  }

  upgradeTower = () => {
    if (!this.selectedSlotId.value) {
      return
    }
    this.store.dispatch('towerDefense/upgradeTowerAtSlot', this.selectedSlotId.value)
    this.focusBoard()
  }

  removeTower = () => {
    if (!this.selectedSlotId.value) {
      return
    }
    this.store.dispatch('towerDefense/removeTowerAtSlot', this.selectedSlotId.value)
    this.focusBoard()
  }

  spawnEnemyAtCustomPoint = () => {
    const level = this.currentLevel.value
    this.store.dispatch('towerDefense/addEnemyAtPoint', {
      point: {
        x: this.normalizeSpawnCoordinate(this.enemySpawnX.value, level.enemySpawn.x, level.width),
        y: this.normalizeSpawnCoordinate(this.enemySpawnY.value, level.enemySpawn.y, level.height),
      },
      enemyTypeId: this.selectedEnemyTypeId.value,
    })
    this.focusBoard()
  }

  selectEnemy = (enemyId) => {
    this.store.dispatch('towerDefense/selectEnemy', enemyId)
    this.focusBoard()
  }

  updateGameConfigValue = (section, key, event) => {
    this.store.dispatch('towerDefense/updateGameConfigValue', {
      section,
      key,
      value: event.target.value,
    })
  }

  updateCurrentCurrency = (event) => {
    this.store.dispatch('towerDefense/setCurrentCurrency', event.target.value)
  }

  restartGame = () => {
    this.store.dispatch('towerDefense/restartGame')
    this.resetSlotSelection()
    this.resetEnemySpawnPoint()
    this.focusBoard()
  }

  runTick = () => {
    this.store.dispatch('towerDefense/runSimulationTick', this.tickMs)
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
