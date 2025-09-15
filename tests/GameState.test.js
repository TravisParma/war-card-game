import { describe, it, expect, beforeEach } from 'vitest';
import GameState from '../src/game/GameState.js';

describe('GameState', () => {
  let gameState;

  beforeEach(() => {
    gameState = new GameState();
  });

  describe('Initialization', () => {
    it('should create initial state with correct structure', () => {
      const state = gameState.getState();
      
      expect(state.phase).toBe('waiting');
      expect(state.players.player1.name).toBe('Player');
      expect(state.players.player1.isHuman).toBe(true);
      expect(state.players.player2.name).toBe('Computer');
      expect(state.players.player2.isHuman).toBe(false);
      expect(state.currentRound.roundNumber).toBe(0);
      expect(state.gameResult.winner).toBeNull();
      expect(state.ui.message).toBe('Click "Start New Game" to begin');
    });

    it('should initialize with empty history', () => {
      expect(gameState.canUndo()).toBe(false);
    });

    it('should return immutable state copies', () => {
      const state1 = gameState.getState();
      const state2 = gameState.getState();
      
      expect(state1).not.toBe(state2); // Different objects
      expect(state1).toEqual(state2); // Same content
      
      // Modifying returned state should not affect internal state
      state1.phase = 'playing';
      expect(gameState.getState().phase).toBe('waiting');
    });
  });

  describe('State Updates', () => {
    it('should update state immutably', () => {
      const originalState = gameState.getState();
      
      const newState = gameState.updateState({
        phase: 'playing',
        players: {
          player1: { cardCount: 26 },
          player2: { cardCount: 26 }
        }
      });
      
      expect(newState.phase).toBe('playing');
      expect(newState.players.player1.cardCount).toBe(26);
      expect(newState.players.player2.cardCount).toBe(26);
      
      // Original properties should be preserved
      expect(newState.players.player1.name).toBe('Player');
      expect(newState.players.player2.name).toBe('Computer');
    });

    it('should save state to history before updating', () => {
      gameState.updateState({ phase: 'playing' });
      expect(gameState.canUndo()).toBe(true);
      
      gameState.updateState({ 
        currentRound: { roundNumber: 1 }
      });
      expect(gameState.history.length).toBe(2);
    });

    it('should limit history size', () => {
      // Set a small max history size for testing
      gameState.maxHistorySize = 3;
      
      for (let i = 0; i < 5; i++) {
        gameState.updateState({ 
          currentRound: { roundNumber: i }
        });
      }
      
      expect(gameState.history.length).toBe(3);
    });

    it('should deep merge nested objects', () => {
      gameState.updateState({
        players: {
          player1: { cardCount: 25 }
        }
      });
      
      const state = gameState.getState();
      expect(state.players.player1.cardCount).toBe(25);
      expect(state.players.player1.name).toBe('Player'); // Should preserve existing
      expect(state.players.player2.name).toBe('Computer'); // Should preserve other player
    });
  });

  describe('State Validation', () => {
    it('should validate phase transitions', () => {
      // Valid transition: waiting -> playing
      expect(() => {
        gameState.updateState({ phase: 'playing' });
      }).not.toThrow();
      
      // Invalid transition: ended -> playing (should go through waiting)
      gameState.reset();
      gameState.updateState({ phase: 'ended' });
      expect(() => {
        gameState.updateState({ phase: 'playing' });
      }).toThrow('Invalid phase transition from ended to playing');
    });

    it('should validate invalid phases', () => {
      expect(() => {
        gameState.updateState({ phase: 'invalid' });
      }).toThrow('Invalid phase: invalid');
    });

    it('should validate player card counts', () => {
      expect(() => {
        gameState.updateState({
          players: {
            player1: { cardCount: -1 }
          }
        });
      }).toThrow('Invalid card count for player1: -1');
      
      expect(() => {
        gameState.updateState({
          players: {
            player2: { cardCount: 1.5 }
          }
        });
      }).toThrow('Invalid card count for player2: 1.5');
    });

    it('should validate player names', () => {
      expect(() => {
        gameState.updateState({
          players: {
            player1: { name: 123 }
          }
        });
      }).toThrow('Invalid name for player1: must be string');
    });

    it('should validate round numbers', () => {
      expect(() => {
        gameState.updateState({
          currentRound: { roundNumber: -1 }
        });
      }).toThrow('Invalid round number: -1');
      
      expect(() => {
        gameState.updateState({
          currentRound: { roundNumber: 1.5 }
        });
      }).toThrow('Invalid round number: 1.5');
    });

    it('should validate war depth', () => {
      expect(() => {
        gameState.updateState({
          currentRound: { warDepth: -1 }
        });
      }).toThrow('Invalid war depth: -1');
    });

    it('should validate round winners', () => {
      expect(() => {
        gameState.updateState({
          currentRound: { winner: 'invalid' }
        });
      }).toThrow('Invalid round winner: invalid');
    });

    it('should validate game end conditions', () => {
      // First transition to playing, then to ended
      gameState.updateState({ phase: 'playing' });
      
      expect(() => {
        gameState.updateState({
          phase: 'ended',
          gameResult: { winner: null }
        });
      }).toThrow('Game ended but no winner specified');
    });

    it('should reject invalid update objects', () => {
      expect(() => {
        gameState.updateState(null);
      }).toThrow('State updates must be an object');
      
      expect(() => {
        gameState.updateState('invalid');
      }).toThrow('State updates must be an object');
    });
  });

  describe('History Management', () => {
    it('should support undo operations', () => {
      const initialState = gameState.getState();
      
      gameState.updateState({ phase: 'playing' });
      gameState.updateState({ 
        currentRound: { roundNumber: 1 }
      });
      
      // Undo last change
      const undoState = gameState.undo();
      expect(undoState.currentRound.roundNumber).toBe(0);
      expect(undoState.phase).toBe('playing');
      
      // Undo again
      const undoState2 = gameState.undo();
      expect(undoState2.phase).toBe('waiting');
    });

    it('should handle undo when no history exists', () => {
      const currentState = gameState.getState();
      const undoState = gameState.undo();
      
      expect(undoState).toEqual(currentState);
      expect(gameState.canUndo()).toBe(false);
    });

    it('should clear history on reset', () => {
      gameState.updateState({ phase: 'playing' });
      expect(gameState.canUndo()).toBe(true);
      
      gameState.reset();
      expect(gameState.canUndo()).toBe(false);
    });
  });

  describe('State Reset', () => {
    it('should reset to initial state', () => {
      // Make some changes
      gameState.updateState({
        phase: 'playing',
        players: {
          player1: { cardCount: 20 },
          player2: { cardCount: 32 }
        },
        currentRound: { roundNumber: 5 }
      });
      
      // Reset
      const resetState = gameState.reset();
      const initialState = new GameState().getState();
      
      expect(resetState).toEqual(initialState);
    });
  });

  describe('Utility Methods', () => {
    it('should get current phase', () => {
      expect(gameState.getPhase()).toBe('waiting');
      
      gameState.updateState({ phase: 'playing' });
      expect(gameState.getPhase()).toBe('playing');
    });

    it('should check if game is active', () => {
      expect(gameState.isGameActive()).toBe(false);
      
      gameState.updateState({ phase: 'playing' });
      expect(gameState.isGameActive()).toBe(true);
      
      gameState.updateState({ phase: 'war' });
      expect(gameState.isGameActive()).toBe(true);
      
      gameState.updateState({ 
        phase: 'ended',
        gameResult: { winner: 'player1' }
      });
      expect(gameState.isGameActive()).toBe(false);
    });

    it('should check if game has ended', () => {
      expect(gameState.isGameEnded()).toBe(false);
      
      gameState.updateState({ phase: 'playing' });
      expect(gameState.isGameEnded()).toBe(false);
      
      gameState.updateState({ 
        phase: 'ended',
        gameResult: { winner: 'player1' }
      });
      expect(gameState.isGameEnded()).toBe(true);
    });

    it('should get player information', () => {
      const player1 = gameState.getPlayer('player1');
      expect(player1.name).toBe('Player');
      expect(player1.isHuman).toBe(true);
      
      const player2 = gameState.getPlayer('player2');
      expect(player2.name).toBe('Computer');
      expect(player2.isHuman).toBe(false);
    });

    it('should throw error for invalid player ID', () => {
      expect(() => {
        gameState.getPlayer('invalid');
      }).toThrow('Invalid player ID: invalid');
    });

    it('should get current round information', () => {
      const round = gameState.getCurrentRound();
      expect(round.roundNumber).toBe(0);
      expect(round.cardsInPlay).toEqual([]);
      expect(round.warDepth).toBe(0);
      expect(round.winner).toBeNull();
    });

    it('should get game result information', () => {
      const result = gameState.getGameResult();
      expect(result.winner).toBeNull();
      expect(result.totalRounds).toBe(0);
      expect(result.gameEndReason).toBeNull();
    });

    it('should get UI state information', () => {
      const ui = gameState.getUIState();
      expect(ui.message).toBe('Click "Start New Game" to begin');
      expect(ui.isAnimating).toBe(false);
      expect(ui.showWarCards).toBe(false);
    });
  });

  describe('Deep Clone Utility', () => {
    it('should clone primitive values', () => {
      expect(gameState.deepClone(5)).toBe(5);
      expect(gameState.deepClone('test')).toBe('test');
      expect(gameState.deepClone(true)).toBe(true);
      expect(gameState.deepClone(null)).toBe(null);
      expect(gameState.deepClone(undefined)).toBe(undefined);
    });

    it('should clone dates', () => {
      const date = new Date();
      const cloned = gameState.deepClone(date);
      
      expect(cloned).toEqual(date);
      expect(cloned).not.toBe(date);
    });

    it('should clone arrays', () => {
      const arr = [1, 2, { a: 3 }];
      const cloned = gameState.deepClone(arr);
      
      expect(cloned).toEqual(arr);
      expect(cloned).not.toBe(arr);
      expect(cloned[2]).not.toBe(arr[2]);
    });

    it('should clone nested objects', () => {
      const obj = {
        a: 1,
        b: {
          c: 2,
          d: {
            e: 3
          }
        }
      };
      const cloned = gameState.deepClone(obj);
      
      expect(cloned).toEqual(obj);
      expect(cloned).not.toBe(obj);
      expect(cloned.b).not.toBe(obj.b);
      expect(cloned.b.d).not.toBe(obj.b.d);
    });
  });

  describe('Deep Merge Utility', () => {
    it('should merge simple objects', () => {
      const target = { a: 1, b: 2 };
      const source = { b: 3, c: 4 };
      const result = gameState.deepMerge(target, source);
      
      expect(result).toEqual({ a: 1, b: 3, c: 4 });
      expect(result).not.toBe(target);
    });

    it('should merge nested objects', () => {
      const target = {
        a: 1,
        b: {
          c: 2,
          d: 3
        }
      };
      const source = {
        b: {
          d: 4,
          e: 5
        },
        f: 6
      };
      const result = gameState.deepMerge(target, source);
      
      expect(result).toEqual({
        a: 1,
        b: {
          c: 2,
          d: 4,
          e: 5
        },
        f: 6
      });
    });

    it('should handle array replacement', () => {
      const target = { arr: [1, 2, 3] };
      const source = { arr: [4, 5] };
      const result = gameState.deepMerge(target, source);
      
      expect(result.arr).toEqual([4, 5]);
    });
  });

  describe('Complex State Scenarios', () => {
    it('should handle complete game flow state changes', () => {
      // Start game
      gameState.updateState({
        phase: 'playing',
        players: {
          player1: { cardCount: 26 },
          player2: { cardCount: 26 }
        },
        ui: { message: 'Game started!' }
      });
      
      // Play round
      gameState.updateState({
        currentRound: {
          roundNumber: 1,
          cardsInPlay: [
            { suit: 'hearts', rank: 'K', value: 13 },
            { suit: 'spades', rank: 'Q', value: 12 }
          ],
          winner: 'player1'
        },
        players: {
          player1: { cardCount: 27, lastCard: { suit: 'hearts', rank: 'K', value: 13 } },
          player2: { cardCount: 25, lastCard: { suit: 'spades', rank: 'Q', value: 12 } }
        }
      });
      
      // Enter war
      gameState.updateState({
        phase: 'war',
        currentRound: {
          roundNumber: 2,
          warDepth: 1,
          cardsInPlay: [
            { suit: 'hearts', rank: 'A', value: 14 },
            { suit: 'spades', rank: 'A', value: 14 }
          ]
        },
        ui: { showWarCards: true, message: 'War!' }
      });
      
      // End game
      gameState.updateState({
        phase: 'ended',
        gameResult: {
          winner: 'player1',
          totalRounds: 2,
          gameEndReason: 'no_cards'
        },
        players: {
          player1: { cardCount: 52 },
          player2: { cardCount: 0 }
        },
        ui: { message: 'Player wins!' }
      });
      
      const finalState = gameState.getState();
      expect(finalState.phase).toBe('ended');
      expect(finalState.gameResult.winner).toBe('player1');
      expect(finalState.players.player1.cardCount).toBe(52);
      expect(finalState.players.player2.cardCount).toBe(0);
    });

    it('should maintain state consistency through multiple updates', () => {
      const updates = [
        { phase: 'playing' },
        { players: { player1: { cardCount: 26 }, player2: { cardCount: 26 } } },
        { currentRound: { roundNumber: 1 } },
        { ui: { message: 'Round 1' } }
      ];
      
      updates.forEach(update => {
        gameState.updateState(update);
      });
      
      const state = gameState.getState();
      expect(state.phase).toBe('playing');
      expect(state.players.player1.cardCount).toBe(26);
      expect(state.currentRound.roundNumber).toBe(1);
      expect(state.ui.message).toBe('Round 1');
      
      // Should be able to undo all changes
      expect(gameState.history.length).toBe(4);
    });
  });
});