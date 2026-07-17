
function LocalStorageManager() {
  this.bestScoreKey     = "bestScoreCupcakes";
  this.bestPointsKey    = "bestPointsCupcakes";
  this.gameStateKey     = "gameStateCupcakes";

  var supported = this.localStorageSupported();
@@ -48,16 +49,25 @@
  this.storage.setItem(this.bestScoreKey, score);
};

// Best points getters/setters
LocalStorageManager.prototype.getBestPoints = function () {
  return this.storage.getItem(this.bestPointsKey) || 0;
};

LocalStorageManager.prototype.setBestPoints = function (points) {
  this.storage.setItem(this.bestPointsKey, points);
};

// Game state getters/setters and clearing
LocalStorageManager.prototype.getGameState = function () {
  var stateJSON = this.storage.getItem(this.gameStateKey);
  return stateJSON ? JSON.parse(stateJSON) : null;
};

LocalStorageManager.prototype.setGameState = function (gameState) {
  this.storage.setItem(this.gameStateKey, JSON.stringify(gameState));
};

LocalStorageManager.prototype.clearGameState = function () {
  this.storage.removeItem(this.gameStateKey);
};
