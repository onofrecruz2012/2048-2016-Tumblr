function GameManager(size, InputManager, Actuator, StorageManager) {
  this.size           = size; // Size of the grid
  this.inputManager   = new InputManager;
  this.storageManager = new StorageManager;
  this.actuator       = new Actuator;

  this.startTiles     = 2;

/*   this.inputManager.on("crowd", this.crowd.bind(this)); */
  this.inputManager.on("move", this.move.bind(this));
  this.inputManager.on("restart", this.restart.bind(this));
  this.inputManager.on("keepPlaying", this.keepPlaying.bind(this));

  this.setup();
}


// Set Prices
function kcal(exp) {
  var kcal = [];
  kcal[2]=200;
  kcal[4]=250;
  kcal[8]=320;
  kcal[16]=400;
  kcal[32]=500;
  kcal[64]=650;
  kcal[128]=820;
  kcal[256]=1000;
  kcal[512]=1200;
  kcal[1024]=1500;
  kcal[2048]=2000;
  kcal[4096]=3000;
  kcal[8192]=5000;
  return kcal[exp];
}

// Restart the game
GameManager.prototype.restart = function () {
  this.storageManager.clearGameState();
@@ -27,6 +47,7 @@
  this.actuator.continueGame(); // Clear the game won/lost message
  this.grid        = new Grid(this.size);
  this.score       = 0;
  this.points      = 0;
  this.over        = false;
  this.won         = false;
  this.keepPlaying = false;
@@ -37,7 +58,7 @@
      counter++;
      var value = Math.pow(2, counter);
      var tile = new Tile({ x: j, y: i }, value);
      if (value <= 2048) this.grid.insertTile(tile);
      if (value <= 8192) this.grid.insertTile(tile);
    }
  }
};
@@ -66,12 +87,14 @@
    this.grid        = new Grid(previousState.grid.size,
                                previousState.grid.cells); // Reload grid
    this.score       = previousState.score;
    this.points      = previousState.points;
    this.over        = previousState.over;
    this.won         = previousState.won;
    this.keepPlaying = previousState.keepPlaying;
  } else {
    this.grid        = new Grid(this.size);
    this.score       = 0;
		this.score       = 0;
		this.points      = 0;
    this.over        = false;
    this.won         = false;
    this.keepPlaying = false;
@@ -126,7 +149,7 @@
    cell.appendChild(img);
    grid.appendChild(cell);
    row.appendChild(grid);
    p.textContent = Localize(exp);
    p.textContent = Localize(exp) + "  (" + kcal(exp) + " Kcal)";
    row.appendChild(p);

    legend[0].appendChild(row);
@@ -156,7 +179,9 @@
  if (this.storageManager.getBestScore() < this.score) {
    this.storageManager.setBestScore(this.score);
  }

	if (this.storageManager.getBestPoints() < this.points) {
    this.storageManager.setBestPoints(this.points);
  }
  // Clear the state when the game is over (game over only, not win)
  if (this.over) {
    this.storageManager.clearGameState();
@@ -165,10 +190,12 @@
  }

  this.actuator.actuate(this.grid, {
    score:      this.score,
		score:      this.score,
		points:     this.points,
    over:       this.over,
    won:        this.won,
    bestScore:  this.storageManager.getBestScore(),
    bestPoints: this.storageManager.getBestPoints(),
    terminated: this.isGameTerminated()
  });

@@ -179,6 +206,7 @@
  return {
    grid:        this.grid.serialize(),
    score:       this.score,
    points:      this.points,
    over:        this.over,
    won:         this.won,
    keepPlaying: this.keepPlaying
@@ -240,110 +268,110 @@
          tile.updatePosition(positions.next);

          // Update the score
          // self.score += merged.value;
          self.points += kcal(tile.value) * 2;
          if (merged.value > self.score) self.score = merged.value;

          // The mighty 2048 tile
          if (merged.value === 2048) self.won = true;
          if (merged.value === 2048 || merged.value === 2048) self.won = true;
        } else {
          self.moveTile(tile, positions.farthest);
        }

        if (!self.positionsEqual(cell, tile)) {
          moved = true; // The tile moved from its original cell!
        }
      }
    });
  });

  if (moved) {
    this.addRandomTile();

    if (!this.movesAvailable()) {
      this.over = true; // Game over!
    }

    this.actuate();
  }
};

// Get the vector representing the chosen direction
GameManager.prototype.getVector = function (direction) {
  // Vectors representing tile movement
  var map = {
    0: { x: 0,  y: -1 }, // Up
    1: { x: 1,  y: 0 },  // Right
    2: { x: 0,  y: 1 },  // Down
    3: { x: -1, y: 0 }   // Left
  };

  return map[direction];
};

// Build a list of positions to traverse in the right order
GameManager.prototype.buildTraversals = function (vector) {
  var traversals = { x: [], y: [] };

  for (var pos = 0; pos < this.size; pos++) {
    traversals.x.push(pos);
    traversals.y.push(pos);
  }

  // Always traverse from the farthest cell in the chosen direction
  if (vector.x === 1) traversals.x = traversals.x.reverse();
  if (vector.y === 1) traversals.y = traversals.y.reverse();

  return traversals;
};

GameManager.prototype.findFarthestPosition = function (cell, vector) {
  var previous;

  // Progress towards the vector direction until an obstacle is found
  do {
    previous = cell;
    cell     = { x: previous.x + vector.x, y: previous.y + vector.y };
  } while (this.grid.withinBounds(cell) &&
           this.grid.cellAvailable(cell));

  return {
    farthest: previous,
    next: cell // Used to check if a merge is required
  };
};

GameManager.prototype.movesAvailable = function () {
  return this.grid.cellsAvailable() || this.tileMatchesAvailable();
};

// Check for available matches between tiles (more expensive check)
GameManager.prototype.tileMatchesAvailable = function () {
  var self = this;

  var tile;

  for (var x = 0; x < this.size; x++) {
    for (var y = 0; y < this.size; y++) {
      tile = this.grid.cellContent({ x: x, y: y });

      if (tile) {
        for (var direction = 0; direction < 4; direction++) {
          var vector = self.getVector(direction);
          var cell   = { x: x + vector.x, y: y + vector.y };

          var other  = self.grid.cellContent(cell);

          if (other && other.value === tile.value) {
            return true; // These two tiles can be merged
          }
        }
      }
    }
  }

  return false;
};

GameManager.prototype.positionsEqual = function (first, second) {
  return first.x === second.x && first.y === second.y;
};
