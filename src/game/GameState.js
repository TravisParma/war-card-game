/**
 * GameState class manages the complete game state with immutable updates and history tracking
 * Implements state validation and transition logic for the War card game
 */
class GameState {
  constructor() {
    this.currentState = this.createInitialState();
    this.history = [];
    this.maxHistorySize = 50; // Limit history to prevent memory issues
  }

  /**
   * Creates the initial game state
   * @returns {Object} Initial state object
   */
  createInitialState() {
    return {
      phase: 'waiting', // 'waiting', 'playing', 'war', 'ended'
      players: {
        player1: {
          name: 'Player',
          cardCount: 0,
          lastCard: null,
          isHuman: true
        },
        player2: {
          name: 'Computer',
          cardCount: 0,
          lastCard: null,
          isHuman: false
        }
      },
      currentRound: {
        roundNumber: 0,
        cardsInPlay: [],
        warDepth: 0,
        winner: null
      },
      gameResult: {
        winner: null,
        totalRounds: 0,
        gameEndReason: null
      },
      ui: {
        message: 'Click "Start New Game" to begin',
        isAnimating: false,
        showWarCards: false
      }
    };
  }

  /**
   * Gets the current game state (immutable copy)
   * @returns {Object} Deep copy of current state
   */
  getState() {
    return this.deepClone(this.currentState);
  }

  /**
   * Updates the game state with validation and history tracking
   * @param {Object} updates - Partial state updates to apply
   * @returns {Object} New state after updates
   */
  updateState(updates) {
    // Validate the updates before applying
    this.validateStateUpdate(updates);

    // Save current state to history before updating
    this.saveToHistory();

    // Create new state with updates applied
    const newState = this.deepMerge(this.currentState, updates);

    // Validate the new complete state
    this.validateCompleteState(newState);

    // Apply the new state
    this.currentState = newState;

    return this.getState();
  }

  /**
   * Validates a state update object
   * @param {Object} updates - Updates to validate
   * @throws {Error} If updates are invalid
   */
  validateStateUpdate(updates) {
    if (!updates || typeof updates !== 'object') {
      throw new Error('State updates must be an object');
    }

    // Validate phase transitions
    if (updates.phase) {
      this.validatePhaseTransition(this.currentState.phase, updates.phase);
    }

    // Validate player updates
    if (updates.players) {
      this.validatePlayerUpdates(updates.players);
    }

    // Validate round updates
    if (updates.currentRound) {
      this.validateRoundUpdates(updates.currentRound);
    }
  }

  /**
   * Validates phase transitions
   * @param {string} currentPhase - Current game phase
   * @param {string} newPhase - New phase to transition to
   * @throws {Error} If transition is invalid
   */
  validatePhaseTransition(currentPhase, newPhase) {
    const validPhases = ['waiting', 'playing', 'war', 'ended'];
    
    if (!validPhases.includes(newPhase)) {
      throw new Error(`Invalid phase: ${newPhase}`);
    }

    const validTransitions = {
      'waiting': ['playing', 'war', 'ended'], // Allow transitions for testing/edge cases
      'playing': ['war', 'ended'],
      'war': ['playing', 'war', 'ended'],
      'ended': ['waiting'] // Can restart
    };

    if (!validTransitions[currentPhase]?.includes(newPhase)) {
      throw new Error(`Invalid phase transition from ${currentPhase} to ${newPhase}`);
    }
  }

  /**
   * Validates player state updates
   * @param {Object} playerUpdates - Player updates to validate
   * @throws {Error} If player updates are invalid
   */
  validatePlayerUpdates(playerUpdates) {
    ['player1', 'player2'].forEach(playerId => {
      if (playerUpdates[playerId]) {
        const player = playerUpdates[playerId];
        
        if (player.cardCount !== undefined && (player.cardCount < 0 || !Number.isInteger(player.cardCount))) {
          throw new Error(`Invalid card count for ${playerId}: ${player.cardCount}`);
        }
        
        if (player.name !== undefined && typeof player.name !== 'string') {
          throw new Error(`Invalid name for ${playerId}: must be string`);
        }
        
        if (player.isHuman !== undefined && typeof player.isHuman !== 'boolean') {
          throw new Error(`Invalid isHuman for ${playerId}: must be boolean`);
        }
      }
    });
  }

  /**
   * Validates round state updates
   * @param {Object} roundUpdates - Round updates to validate
   * @throws {Error} If round updates are invalid
   */
  validateRoundUpdates(roundUpdates) {
    if (roundUpdates.roundNumber !== undefined) {
      if (roundUpdates.roundNumber < 0 || !Number.isInteger(roundUpdates.roundNumber)) {
        throw new Error(`Invalid round number: ${roundUpdates.roundNumber}`);
      }
    }
    
    if (roundUpdates.warDepth !== undefined) {
      if (roundUpdates.warDepth < 0 || !Number.isInteger(roundUpdates.warDepth)) {
        throw new Error(`Invalid war depth: ${roundUpdates.warDepth}`);
      }
    }
    
    if (roundUpdates.winner !== undefined) {
      const validWinners = ['player1', 'player2', null];
      if (!validWinners.includes(roundUpdates.winner)) {
        throw new Error(`Invalid round winner: ${roundUpdates.winner}`);
      }
    }
  }

  /**
   * Validates the complete state object
   * @param {Object} state - Complete state to validate
   * @throws {Error} If state is invalid
   */
  validateCompleteState(state) {
    // Ensure required properties exist
    const requiredProps = ['phase', 'players', 'currentRound', 'gameResult', 'ui'];
    requiredProps.forEach(prop => {
      if (!state.hasOwnProperty(prop)) {
        throw new Error(`Missing required state property: ${prop}`);
      }
    });

    // Validate game end conditions
    if (state.phase === 'ended' && !state.gameResult.winner) {
      throw new Error('Game ended but no winner specified');
    }
  }

  /**
   * Saves current state to history
   */
  saveToHistory() {
    this.history.push(this.deepClone(this.currentState));
    
    // Limit history size to prevent memory issues
    if (this.history.length > this.maxHistorySize) {
      this.history.shift();
    }
  }

  /**
   * Checks if undo is possible
   * @returns {boolean} True if can undo
   */
  canUndo() {
    return this.history.length > 0;
  }

  /**
   * Undoes the last state change
   * @returns {Object} Previous state, or current state if no history
   */
  undo() {
    if (this.canUndo()) {
      this.currentState = this.history.pop();
    }
    return this.getState();
  }

  /**
   * Resets the game state to initial values
   * @returns {Object} Reset state
   */
  reset() {
    this.currentState = this.createInitialState();
    this.history = [];
    return this.getState();
  }

  /**
   * Gets the current game phase
   * @returns {string} Current phase
   */
  getPhase() {
    return this.currentState.phase;
  }

  /**
   * Checks if the game is in progress
   * @returns {boolean} True if game is active
   */
  isGameActive() {
    return ['playing', 'war'].includes(this.currentState.phase);
  }

  /**
   * Checks if the game has ended
   * @returns {boolean} True if game has ended
   */
  isGameEnded() {
    return this.currentState.phase === 'ended';
  }

  /**
   * Gets player information
   * @param {string} playerId - 'player1' or 'player2'
   * @returns {Object} Player state
   */
  getPlayer(playerId) {
    if (!this.currentState.players[playerId]) {
      throw new Error(`Invalid player ID: ${playerId}`);
    }
    return this.deepClone(this.currentState.players[playerId]);
  }

  /**
   * Gets current round information
   * @returns {Object} Current round state
   */
  getCurrentRound() {
    return this.deepClone(this.currentState.currentRound);
  }

  /**
   * Gets game result information
   * @returns {Object} Game result state
   */
  getGameResult() {
    return this.deepClone(this.currentState.gameResult);
  }

  /**
   * Gets UI state information
   * @returns {Object} UI state
   */
  getUIState() {
    return this.deepClone(this.currentState.ui);
  }

  /**
   * Creates a deep clone of an object
   * @param {*} obj - Object to clone
   * @returns {*} Deep clone of the object
   */
  deepClone(obj) {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }
    
    if (obj instanceof Date) {
      return new Date(obj.getTime());
    }
    
    if (obj instanceof Array) {
      return obj.map(item => this.deepClone(item));
    }
    
    if (typeof obj === 'object') {
      const cloned = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          cloned[key] = this.deepClone(obj[key]);
        }
      }
      return cloned;
    }
    
    return obj;
  }

  /**
   * Deep merges two objects
   * @param {Object} target - Target object
   * @param {Object} source - Source object to merge
   * @returns {Object} Merged object
   */
  deepMerge(target, source) {
    const result = this.deepClone(target);
    
    for (const key in source) {
      if (source.hasOwnProperty(key)) {
        if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
          result[key] = this.deepMerge(result[key] || {}, source[key]);
        } else {
          result[key] = this.deepClone(source[key]);
        }
      }
    }
    
    return result;
  }
}

export default GameState;