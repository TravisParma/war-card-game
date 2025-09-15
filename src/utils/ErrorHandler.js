/**
 * ErrorHandler - Centralized error handling for the War card game
 * Provides comprehensive error handling, logging, and user-friendly error messages
 */
class ErrorHandler {
  /**
   * Error types for categorization
   */
  static ERROR_TYPES = {
    GAME_LOGIC: 'game_logic',
    UI_RENDERING: 'ui_rendering',
    ANIMATION: 'animation',
    STATE_MANAGEMENT: 'state_management',
    USER_INPUT: 'user_input',
    NETWORK: 'network',
    VALIDATION: 'validation'
  };

  /**
   * Error severity levels
   */
  static SEVERITY = {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    CRITICAL: 'critical'
  };

  /**
   * Handles game logic errors
   * @param {Error} error - The error that occurred
   * @param {Object} context - Additional context about the error
   * @returns {Object} Error handling result with recovery options
   */
  static handleGameError(error, context = {}) {
    const errorInfo = {
      type: this.ERROR_TYPES.GAME_LOGIC,
      severity: this.SEVERITY.HIGH,
      message: error.message,
      context,
      timestamp: new Date().toISOString(),
      userMessage: this.getUserFriendlyMessage(error, this.ERROR_TYPES.GAME_LOGIC)
    };

    this.logError(errorInfo);
    
    // Determine recovery strategy
    const recovery = this.getRecoveryStrategy(error, context);
    
    return {
      ...errorInfo,
      recovery
    };
  }

  /**
   * Handles UI rendering and DOM manipulation errors
   * @param {Error} error - The error that occurred
   * @param {Object} context - Additional context about the error
   * @returns {Object} Error handling result with fallback options
   */
  static handleUIError(error, context = {}) { 
   const errorInfo = {
      type: this.ERROR_TYPES.UI_RENDERING,
      severity: this.SEVERITY.MEDIUM,
      message: error.message,
      context,
      timestamp: new Date().toISOString(),
      userMessage: this.getUserFriendlyMessage(error, this.ERROR_TYPES.UI_RENDERING)
    };

    this.logError(errorInfo);
    
    // Provide fallback UI state
    const fallback = this.getUIFallback(error, context);
    
    return {
      ...errorInfo,
      fallback
    };
  }

  /**
   * Handles animation errors with graceful degradation
   * @param {Error} error - The error that occurred
   * @param {Object} context - Additional context about the error
   * @returns {Object} Error handling result with animation fallbacks
   */
  static handleAnimationError(error, context = {}) {
    const errorInfo = {
      type: this.ERROR_TYPES.ANIMATION,
      severity: this.SEVERITY.LOW,
      message: error.message,
      context,
      timestamp: new Date().toISOString(),
      userMessage: 'Animation temporarily disabled for better performance'
    };

    this.logError(errorInfo);
    
    return {
      ...errorInfo,
      fallback: {
        disableAnimations: true,
        useBasicTransitions: true,
        skipComplexEffects: true
      }
    };
  }

  /**
   * Handles state management errors
   * @param {Error} error - The error that occurred
   * @param {Object} context - Additional context including current state
   * @returns {Object} Error handling result with state recovery options
   */
  static handleStateError(error, context = {}) {
    const errorInfo = {
      type: this.ERROR_TYPES.STATE_MANAGEMENT,
      severity: this.SEVERITY.HIGH,
      message: error.message,
      context,
      timestamp: new Date().toISOString(),
      userMessage: this.getUserFriendlyMessage(error, this.ERROR_TYPES.STATE_MANAGEMENT)
    };

    this.logError(errorInfo);
    
    const recovery = this.getStateRecovery(error, context);
    
    return {
      ...errorInfo,
      recovery
    };
  }  /*
*
   * Handles validation errors for user input and game state
   * @param {Error} error - The validation error
   * @param {Object} context - Context about what was being validated
   * @returns {Object} Error handling result with validation feedback
   */
  static handleValidationError(error, context = {}) {
    const errorInfo = {
      type: this.ERROR_TYPES.VALIDATION,
      severity: this.SEVERITY.MEDIUM,
      message: error.message,
      context,
      timestamp: new Date().toISOString(),
      userMessage: this.getUserFriendlyMessage(error, this.ERROR_TYPES.VALIDATION)
    };

    this.logError(errorInfo);
    
    return {
      ...errorInfo,
      validation: {
        field: context.field || 'unknown',
        value: context.value,
        expectedFormat: context.expectedFormat,
        suggestion: this.getValidationSuggestion(error, context)
      }
    };
  }

  /**
   * Handles edge cases like insufficient cards during war
   * @param {string} edgeCase - Type of edge case
   * @param {Object} context - Context about the edge case
   * @returns {Object} Edge case handling result
   */
  static handleEdgeCase(edgeCase, context = {}) {
    const edgeCaseInfo = {
      type: 'edge_case',
      case: edgeCase,
      severity: this.SEVERITY.MEDIUM,
      context,
      timestamp: new Date().toISOString(),
      userMessage: this.getEdgeCaseMessage(edgeCase, context)
    };

    this.logError(edgeCaseInfo);
    
    const resolution = this.getEdgeCaseResolution(edgeCase, context);
    
    return {
      ...edgeCaseInfo,
      resolution
    };
  }

  /**
   * Gets user-friendly error messages based on error type
   * @param {Error} error - The original error
   * @param {string} errorType - Type of error
   * @returns {string} User-friendly message
   */
  static getUserFriendlyMessage(error, errorType) {
    const messages = {
      [this.ERROR_TYPES.GAME_LOGIC]: {
        'Cannot play round': 'Unable to play card right now. Please start a new game.',
        'Invalid game state': 'Game encountered an unexpected state. Starting fresh game.',
        'Player out of cards': 'Game ended - a player ran out of cards.',
        'default': 'Game encountered an issue. Please try again or start a new game.'
      },
      [this.ERROR_TYPES.UI_RENDERING]: {
        'Missing required DOM elements': 'Game interface not fully loaded. Please refresh the page.',
        'Animation failed': 'Visual effects temporarily disabled for better performance.',
        'default': 'Display issue encountered. Game functionality preserved.'
      },
      [this.ERROR_TYPES.STATE_MANAGEMENT]: {
        'Invalid phase transition': 'Game state issue detected. Attempting to recover.',
        'State updates must be an object': 'Internal state error. Resetting to last valid state.',
        'default': 'Game state issue. Attempting automatic recovery.'
      },
      [this.ERROR_TYPES.VALIDATION]: {
        'Invalid card count': 'Card count error detected. Recalculating game state.',
        'Invalid player': 'Player information error. Resetting player data.',
        'default': 'Input validation failed. Please check your action and try again.'
      }
    };

    const typeMessages = messages[errorType] || messages[this.ERROR_TYPES.GAME_LOGIC];
    
    // Try to find specific message for this error
    for (const [key, message] of Object.entries(typeMessages)) {
      if (key !== 'default' && error.message.includes(key)) {
        return message;
      }
    }
    
    return typeMessages.default;
  }  /*
*
   * Gets recovery strategy for game errors
   * @param {Error} error - The error that occurred
   * @param {Object} context - Error context
   * @returns {Object} Recovery strategy
   */
  static getRecoveryStrategy(error, context) {
    if (error.message.includes('Cannot play round')) {
      return {
        action: 'reset_to_playing',
        description: 'Reset game to playing state',
        autoExecute: false
      };
    }
    
    if (error.message.includes('out of cards')) {
      return {
        action: 'end_game',
        description: 'End game due to insufficient cards',
        autoExecute: true,
        winner: context.winner || 'unknown'
      };
    }
    
    if (error.message.includes('Invalid game state')) {
      return {
        action: 'restart_game',
        description: 'Start a completely new game',
        autoExecute: false
      };
    }
    
    return {
      action: 'show_error',
      description: 'Display error to user with retry option',
      autoExecute: true
    };
  }

  /**
   * Gets UI fallback options for rendering errors
   * @param {Error} error - The error that occurred
   * @param {Object} context - Error context
   * @returns {Object} UI fallback options
   */
  static getUIFallback(error, context) {
    if (error.message.includes('Missing required DOM elements')) {
      return {
        action: 'reload_page',
        description: 'Page reload required',
        showReloadButton: true
      };
    }
    
    if (error.message.includes('Animation')) {
      return {
        action: 'disable_animations',
        description: 'Continue without animations',
        fallbackMode: 'basic'
      };
    }
    
    return {
      action: 'basic_mode',
      description: 'Switch to basic display mode',
      preserveGameState: true
    };
  }

  /**
   * Gets state recovery options
   * @param {Error} error - The error that occurred
   * @param {Object} context - Error context including current state
   * @returns {Object} State recovery options
   */
  static getStateRecovery(error, context) {
    if (context.lastValidState) {
      return {
        action: 'restore_last_valid',
        description: 'Restore to last valid game state',
        state: context.lastValidState,
        autoExecute: true
      };
    }
    
    if (error.message.includes('Invalid phase transition')) {
      return {
        action: 'reset_phase',
        description: 'Reset to safe game phase',
        targetPhase: 'playing',
        autoExecute: true
      };
    }
    
    return {
      action: 'reset_game',
      description: 'Reset to initial game state',
      autoExecute: false
    };
  }  /**

   * Gets validation suggestions for user input errors
   * @param {Error} error - The validation error
   * @param {Object} context - Validation context
   * @returns {string} Helpful suggestion for the user
   */
  static getValidationSuggestion(error, context) {
    if (error.message.includes('card count')) {
      return 'Card counts should be between 0 and 52. The game will recalculate automatically.';
    }
    
    if (error.message.includes('Invalid name')) {
      return 'Player names should be text only. Using default names.';
    }
    
    if (error.message.includes('Invalid phase')) {
      return 'Game phase will be automatically corrected.';
    }
    
    return 'The game will attempt to correct this automatically.';
  }

  /**
   * Gets edge case messages
   * @param {string} edgeCase - Type of edge case
   * @param {Object} context - Edge case context
   * @returns {string} User-friendly edge case message
   */
  static getEdgeCaseMessage(edgeCase, context) {
    switch (edgeCase) {
      case 'insufficient_war_cards':
        return `${context.player || 'A player'} doesn't have enough cards for war. Game will end automatically.`;
      
      case 'empty_deck_during_deal':
        return 'Not enough cards to deal. Starting with a fresh deck.';
      
      case 'multiple_consecutive_wars':
        return `Multiple wars in a row! ${context.warCount || 'Several'} wars have occurred.`;
      
      case 'animation_timeout':
        return 'Animation took too long. Continuing without effects.';
      
      case 'state_corruption':
        return 'Game state became inconsistent. Attempting to recover.';
      
      default:
        return 'Unusual game situation detected. Handling automatically.';
    }
  }

  /**
   * Gets edge case resolution strategies
   * @param {string} edgeCase - Type of edge case
   * @param {Object} context - Edge case context
   * @returns {Object} Resolution strategy
   */
  static getEdgeCaseResolution(edgeCase, context) {
    switch (edgeCase) {
      case 'insufficient_war_cards':
        return {
          action: 'end_game_war_insufficient',
          winner: context.winner,
          reason: 'Insufficient cards for war',
          autoExecute: true
        };
      
      case 'empty_deck_during_deal':
        return {
          action: 'create_new_deck',
          description: 'Create and shuffle new deck',
          autoExecute: true
        };
      
      case 'multiple_consecutive_wars':
        return {
          action: 'continue_war',
          description: 'Continue with war resolution',
          warCount: context.warCount,
          autoExecute: true
        };
      
      case 'animation_timeout':
        return {
          action: 'skip_animation',
          description: 'Skip current animation and continue',
          autoExecute: true
        };
      
      case 'state_corruption':
        return {
          action: 'validate_and_repair_state',
          description: 'Attempt to repair game state',
          autoExecute: true
        };
      
      default:
        return {
          action: 'log_and_continue',
          description: 'Log the issue and continue game',
          autoExecute: true
        };
    }
  }  /**
  
 * Logs error information for debugging and monitoring
   * @param {Object} errorInfo - Structured error information
   */
  static logError(errorInfo) {
    // Console logging with structured format
    console.group(`🚨 ${errorInfo.type.toUpperCase()} ERROR - ${errorInfo.severity.toUpperCase()}`);
    console.error('Message:', errorInfo.message);
    console.error('Timestamp:', errorInfo.timestamp);
    
    if (errorInfo.context && Object.keys(errorInfo.context).length > 0) {
      console.error('Context:', errorInfo.context);
    }
    
    if (errorInfo.recovery) {
      console.info('Recovery Strategy:', errorInfo.recovery);
    }
    
    if (errorInfo.fallback) {
      console.info('Fallback Options:', errorInfo.fallback);
    }
    
    console.groupEnd();
    
    // Store error for potential reporting (in production, this could send to monitoring service)
    this.storeErrorForReporting(errorInfo);
  }

  /**
   * Stores error information for reporting and analytics
   * @param {Object} errorInfo - Structured error information
   */
  static storeErrorForReporting(errorInfo) {
    try {
      // In a real application, this would send to an error reporting service
      // For now, we'll store in sessionStorage for debugging
      const errors = JSON.parse(sessionStorage.getItem('war_game_errors') || '[]');
      errors.push({
        ...errorInfo,
        userAgent: navigator.userAgent,
        url: window.location.href,
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight
        }
      });
      
      // Keep only last 50 errors to prevent storage overflow
      if (errors.length > 50) {
        errors.splice(0, errors.length - 50);
      }
      
      sessionStorage.setItem('war_game_errors', JSON.stringify(errors));
    } catch (storageError) {
      console.warn('Could not store error for reporting:', storageError);
    }
  }

  /**
   * Creates a safe wrapper for async functions with error handling
   * @param {Function} asyncFn - Async function to wrap
   * @param {Object} options - Error handling options
   * @returns {Function} Wrapped function with error handling
   */
  static wrapAsync(asyncFn, options = {}) {
    return async (...args) => {
      try {
        return await asyncFn(...args);
      } catch (error) {
        const errorType = options.errorType || this.ERROR_TYPES.GAME_LOGIC;
        const context = { ...options.context, args };
        
        switch (errorType) {
          case this.ERROR_TYPES.GAME_LOGIC:
            return this.handleGameError(error, context);
          case this.ERROR_TYPES.UI_RENDERING:
            return this.handleUIError(error, context);
          case this.ERROR_TYPES.ANIMATION:
            return this.handleAnimationError(error, context);
          case this.ERROR_TYPES.STATE_MANAGEMENT:
            return this.handleStateError(error, context);
          default:
            return this.handleGameError(error, context);
        }
      }
    };
  }

  /**
   * Validates game state and throws descriptive errors
   * @param {Object} gameState - Game state to validate
   * @throws {Error} If game state is invalid
   */
  static validateGameState(gameState) {
    if (!gameState) {
      throw new Error('Game state is null or undefined');
    }
    
    if (!gameState.players || !gameState.players.player1 || !gameState.players.player2) {
      throw new Error('Game state missing required player information');
    }
    
    const p1Count = gameState.players.player1.cardCount;
    const p2Count = gameState.players.player2.cardCount;
    
    if (p1Count < 0 || p2Count < 0) {
      throw new Error(`Invalid card counts: Player1=${p1Count}, Player2=${p2Count}`);
    }
    
    if (p1Count + p2Count > 52) {
      throw new Error(`Total cards exceed deck size: ${p1Count + p2Count} > 52`);
    }
    
    if (gameState.phase === 'ended' && !gameState.gameResult?.winner) {
      throw new Error('Game marked as ended but no winner specified');
    }
  }
}

export default ErrorHandler;