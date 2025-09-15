import { describe, it, expect, beforeEach, vi } from 'vitest';
import ErrorHandler from '../src/utils/ErrorHandler.js';

describe('ErrorHandler', () => {
  beforeEach(() => {
    // Clear any stored errors before each test
    sessionStorage.clear();
    // Reset console methods
    vi.clearAllMocks();
  });

  describe('Error Type Constants', () => {
    it('should have all required error types defined', () => {
      expect(ErrorHandler.ERROR_TYPES.GAME_LOGIC).toBe('game_logic');
      expect(ErrorHandler.ERROR_TYPES.UI_RENDERING).toBe('ui_rendering');
      expect(ErrorHandler.ERROR_TYPES.ANIMATION).toBe('animation');
      expect(ErrorHandler.ERROR_TYPES.STATE_MANAGEMENT).toBe('state_management');
      expect(ErrorHandler.ERROR_TYPES.USER_INPUT).toBe('user_input');
      expect(ErrorHandler.ERROR_TYPES.VALIDATION).toBe('validation');
    });

    it('should have all severity levels defined', () => {
      expect(ErrorHandler.SEVERITY.LOW).toBe('low');
      expect(ErrorHandler.SEVERITY.MEDIUM).toBe('medium');
      expect(ErrorHandler.SEVERITY.HIGH).toBe('high');
      expect(ErrorHandler.SEVERITY.CRITICAL).toBe('critical');
    });
  });

  describe('handleGameError', () => {
    it('should handle game logic errors with proper structure', () => {
      const error = new Error('Cannot play round. Game is not in playing state.');
      const context = { gameState: 'waiting', roundNumber: 0 };
      
      const result = ErrorHandler.handleGameError(error, context);
      
      expect(result.type).toBe(ErrorHandler.ERROR_TYPES.GAME_LOGIC);
      expect(result.severity).toBe(ErrorHandler.SEVERITY.HIGH);
      expect(result.message).toBe(error.message);
      expect(result.context).toBe(context);
      expect(result.userMessage).toContain('Unable to play card');
      expect(result.recovery).toBeDefined();
      expect(result.timestamp).toBeDefined();
    });

    it('should provide appropriate recovery strategy for invalid game state', () => {
      const error = new Error('Invalid game state');
      const result = ErrorHandler.handleGameError(error, {});
      
      expect(result.recovery.action).toBe('restart_game');
      expect(result.recovery.autoExecute).toBe(false);
    });

    it('should handle out of cards scenario', () => {
      const error = new Error('Player out of cards');
      const context = { winner: 'player1' };
      
      const result = ErrorHandler.handleGameError(error, context);
      
      expect(result.recovery.action).toBe('end_game');
      expect(result.recovery.autoExecute).toBe(true);
      expect(result.recovery.winner).toBe('player1');
    });
  });

  describe('handleUIError', () => {
    it('should handle UI rendering errors', () => {
      const error = new Error('Missing required DOM elements: gameMessage');
      const context = { missingElements: ['gameMessage'] };
      
      const result = ErrorHandler.handleUIError(error, context);
      
      expect(result.type).toBe(ErrorHandler.ERROR_TYPES.UI_RENDERING);
      expect(result.severity).toBe(ErrorHandler.SEVERITY.MEDIUM);
      expect(result.userMessage).toContain('Game interface not fully loaded');
      expect(result.fallback).toBeDefined();
    });

    it('should provide reload fallback for missing DOM elements', () => {
      const error = new Error('Missing required DOM elements');
      const result = ErrorHandler.handleUIError(error, {});
      
      expect(result.fallback.action).toBe('reload_page');
      expect(result.fallback.showReloadButton).toBe(true);
    });
  });

  describe('handleAnimationError', () => {
    it('should handle animation errors with graceful degradation', () => {
      const error = new Error('Animation failed');
      const context = { animation: 'card_flip' };
      
      const result = ErrorHandler.handleAnimationError(error, context);
      
      expect(result.type).toBe(ErrorHandler.ERROR_TYPES.ANIMATION);
      expect(result.severity).toBe(ErrorHandler.SEVERITY.LOW);
      expect(result.fallback.disableAnimations).toBe(true);
      expect(result.fallback.useBasicTransitions).toBe(true);
    });
  });

  describe('handleEdgeCase', () => {
    it('should handle insufficient war cards edge case', () => {
      const context = { 
        player: 'Player 1', 
        player1Count: 2, 
        player2Count: 5 
      };
      
      const result = ErrorHandler.handleEdgeCase('insufficient_war_cards', context);
      
      expect(result.type).toBe('edge_case');
      expect(result.case).toBe('insufficient_war_cards');
      expect(result.userMessage).toContain('doesn\'t have enough cards for war');
      expect(result.resolution.action).toBe('end_game_war_insufficient');
      expect(result.resolution.autoExecute).toBe(true);
    });

    it('should handle multiple consecutive wars', () => {
      const context = { warCount: 4 };
      
      const result = ErrorHandler.handleEdgeCase('multiple_consecutive_wars', context);
      
      expect(result.userMessage).toContain('Multiple wars in a row');
      expect(result.resolution.action).toBe('continue_war');
      expect(result.resolution.warCount).toBe(4);
    });

    it('should handle animation timeout', () => {
      const result = ErrorHandler.handleEdgeCase('animation_timeout', {});
      
      expect(result.userMessage).toContain('Animation took too long');
      expect(result.resolution.action).toBe('skip_animation');
      expect(result.resolution.autoExecute).toBe(true);
    });
  });

  describe('getUserFriendlyMessage', () => {
    it('should return specific message for known error patterns', () => {
      const error = new Error('Cannot play round. Game is not in playing state.');
      const message = ErrorHandler.getUserFriendlyMessage(error, ErrorHandler.ERROR_TYPES.GAME_LOGIC);
      
      expect(message).toBe('Unable to play card right now. Please start a new game.');
    });

    it('should return default message for unknown errors', () => {
      const error = new Error('Unknown error occurred');
      const message = ErrorHandler.getUserFriendlyMessage(error, ErrorHandler.ERROR_TYPES.GAME_LOGIC);
      
      expect(message).toBe('Game encountered an issue. Please try again or start a new game.');
    });
  });

  describe('validateGameState', () => {
    it('should pass validation for valid game state', () => {
      const validState = {
        players: {
          player1: { cardCount: 26 },
          player2: { cardCount: 26 }
        },
        phase: 'playing',
        gameResult: { winner: null }
      };
      
      expect(() => ErrorHandler.validateGameState(validState)).not.toThrow();
    });

    it('should throw error for null game state', () => {
      expect(() => ErrorHandler.validateGameState(null)).toThrow('Game state is null or undefined');
    });

    it('should throw error for missing players', () => {
      const invalidState = { phase: 'playing' };
      
      expect(() => ErrorHandler.validateGameState(invalidState))
        .toThrow('Game state missing required player information');
    });

    it('should throw error for negative card counts', () => {
      const invalidState = {
        players: {
          player1: { cardCount: -1 },
          player2: { cardCount: 26 }
        },
        phase: 'playing',
        gameResult: { winner: null }
      };
      
      expect(() => ErrorHandler.validateGameState(invalidState))
        .toThrow('Invalid card counts');
    });

    it('should throw error for excessive total cards', () => {
      const invalidState = {
        players: {
          player1: { cardCount: 30 },
          player2: { cardCount: 30 }
        },
        phase: 'playing',
        gameResult: { winner: null }
      };
      
      expect(() => ErrorHandler.validateGameState(invalidState))
        .toThrow('Total cards exceed deck size');
    });

    it('should throw error for ended game without winner', () => {
      const invalidState = {
        players: {
          player1: { cardCount: 26 },
          player2: { cardCount: 26 }
        },
        phase: 'ended',
        gameResult: { winner: null }
      };
      
      expect(() => ErrorHandler.validateGameState(invalidState))
        .toThrow('Game marked as ended but no winner specified');
    });
  });

  describe('wrapAsync', () => {
    it('should wrap async function and handle errors', async () => {
      const mockFn = vi.fn().mockRejectedValue(new Error('Test error'));
      const wrappedFn = ErrorHandler.wrapAsync(mockFn, {
        errorType: ErrorHandler.ERROR_TYPES.GAME_LOGIC
      });
      
      const result = await wrappedFn('test', 'args');
      
      expect(result.type).toBe(ErrorHandler.ERROR_TYPES.GAME_LOGIC);
      expect(result.message).toBe('Test error');
    });

    it('should pass through successful results', async () => {
      const mockFn = vi.fn().mockResolvedValue('success');
      const wrappedFn = ErrorHandler.wrapAsync(mockFn);
      
      const result = await wrappedFn();
      
      expect(result).toBe('success');
    });
  });

  describe('Error Logging and Storage', () => {
    it('should store errors in sessionStorage', () => {
      const error = new Error('Test error');
      ErrorHandler.handleGameError(error, {});
      
      const storedErrors = JSON.parse(sessionStorage.getItem('war_game_errors') || '[]');
      expect(storedErrors).toHaveLength(1);
      expect(storedErrors[0].message).toBe('Test error');
      expect(storedErrors[0].userAgent).toBeDefined();
    });

    it('should limit stored errors to 50', () => {
      // Add 55 errors
      for (let i = 0; i < 55; i++) {
        ErrorHandler.handleGameError(new Error(`Error ${i}`), {});
      }
      
      const storedErrors = JSON.parse(sessionStorage.getItem('war_game_errors') || '[]');
      expect(storedErrors).toHaveLength(50);
      // Should keep the most recent errors
      expect(storedErrors[49].message).toBe('Error 54');
    });
  });
});