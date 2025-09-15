import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import WarGame from '../src/game/WarGame.js';
import GameState from '../src/game/GameState.js';
import GameView from '../src/components/GameView.js';
import Card from '../src/game/Card.js';

describe('Game End Detection and Victory Display - Simple Tests', () => {
  let dom;
  let game;
  let gameState;
  let gameView;

  beforeEach(() => {
    // Set up DOM environment
    dom = new JSDOM(`
      <!DOCTYPE html>
      <html>
        <body>
          <div id="game-message"></div>
          <button id="start-game-btn">Start New Game</button>
          <button id="play-card-btn" disabled>Play Card</button>
          <div id="round-results"></div>
          <span id="player-card-count">0</span>
          <span id="computer-card-count">0</span>
          <div id="player-played-card"></div>
          <div id="computer-played-card"></div>
          <div id="war-cards"></div>
          <div id="sr-announcements"></div>
        </body>
      </html>
    `);

    global.document = dom.window.document;
    global.window = dom.window;

    // Mock setTimeout to avoid timing issues
    vi.useFakeTimers();

    game = new WarGame();
    gameState = new GameState();
    gameView = new GameView(game, gameState);
  });

  describe('Core Game End Detection', () => {
    it('should detect when player runs out of cards', () => {
      // Set up scenario where player1 has no cards
      game.player1.clearHand();
      game.player2.addCards([new Card('hearts', 'A')]);
      game.gameState = 'playing';

      const result = game.checkGameEnd();

      expect(result).toBeTruthy();
      expect(result.gameEnded).toBe(true);
      expect(result.winner).toBe('player2');
      expect(result.type).toBe('game_ended');
    });

    it('should detect when computer runs out of cards', () => {
      // Set up scenario where player2 has no cards
      game.player1.addCards([new Card('hearts', 'A')]);
      game.player2.clearHand();
      game.gameState = 'playing';

      const result = game.checkGameEnd();

      expect(result).toBeTruthy();
      expect(result.gameEnded).toBe(true);
      expect(result.winner).toBe('player1');
      expect(result.type).toBe('game_ended');
    });
  });

  describe('War Edge Cases', () => {
    it('should end game when player cannot participate in war', () => {
      // Player1 has only 2 cards, cannot war (needs 4)
      game.player1.clearHand();
      game.player1.addCards([new Card('hearts', '5'), new Card('spades', '6')]);
      
      // Player2 has enough cards
      game.player2.clearHand();
      game.player2.addCards([
        new Card('diamonds', '5'), 
        new Card('clubs', '6'), 
        new Card('hearts', '7'), 
        new Card('spades', '8')
      ]);

      const result = game.handleWar([]);

      expect(result.gameEnded).toBe(true);
      expect(result.winner).toBe('player2');
      expect(result.type).toBe('war_insufficient_cards');
    });
  });

  describe('Victory Message Generation', () => {
    it('should generate appropriate victory message for player win', () => {
      const gameEndResult = {
        winner: 'player1',
        totalRounds: 15
      };

      const message = gameView.getGameEndMessage(gameEndResult);
      expect(message).toBe('Game Over! You won after 15 rounds.');
    });

    it('should generate appropriate victory message for computer win', () => {
      const gameEndResult = {
        winner: 'player2',
        totalRounds: 22
      };

      const message = gameView.getGameEndMessage(gameEndResult);
      expect(message).toBe('Game Over! Computer won after 22 rounds.');
    });

    it('should handle missing totalRounds gracefully', () => {
      const gameEndResult = {
        winner: 'player1'
      };

      const message = gameView.getGameEndMessage(gameEndResult);
      expect(message).toBe('Game Over! You won after 0 rounds.');
    });
  });

  describe('Game State Updates', () => {
    it('should update game state to ended phase', () => {
      // Set initial state to playing
      gameState.updateState({ phase: 'playing' });
      
      // Update to ended state
      gameState.updateState({
        phase: 'ended',
        gameResult: {
          winner: 'player1',
          totalRounds: 10,
          gameEndReason: 'Computer ran out of cards'
        }
      });

      const state = gameState.getState();
      expect(state.phase).toBe('ended');
      expect(state.gameResult.winner).toBe('player1');
      expect(state.gameResult.totalRounds).toBe(10);
    });

    it('should allow transition from war to ended', () => {
      // Set initial state to war
      gameState.updateState({ phase: 'playing' });
      gameState.updateState({ phase: 'war' });
      
      // Update to ended state
      gameState.updateState({
        phase: 'ended',
        gameResult: {
          winner: 'player2',
          totalRounds: 5,
          gameEndReason: 'Insufficient cards for war'
        }
      });

      const state = gameState.getState();
      expect(state.phase).toBe('ended');
      expect(state.gameResult.winner).toBe('player2');
    });
  });

  describe('Button State Management', () => {
    it('should update button states for game end', () => {
      const startBtn = document.getElementById('start-game-btn');
      const playBtn = document.getElementById('play-card-btn');

      // Test ended phase
      gameView.updateButtonStates('ended');

      expect(startBtn.disabled).toBe(false);
      expect(playBtn.disabled).toBe(true);
      expect(startBtn.textContent).toBe('Play Again');
      expect(startBtn.classList.contains('play-again')).toBe(true);
    });

    it('should reset button states when starting new game', () => {
      const startBtn = document.getElementById('start-game-btn');
      
      // First set to ended state
      gameView.updateButtonStates('ended');
      expect(startBtn.classList.contains('play-again')).toBe(true);
      
      // Then reset to waiting state
      gameView.updateButtonStates('waiting');
      
      expect(startBtn.disabled).toBe(false);
      expect(startBtn.textContent).toBe('Start New Game');
      expect(startBtn.classList.contains('play-again')).toBe(false);
    });
  });

  describe('Game End Reason Formatting', () => {
    it('should format game end reasons correctly', () => {
      const testCases = [
        {
          input: { reason: 'Player ran out of cards' },
          expected: 'Player ran out of cards'
        },
        {
          input: { type: 'game_ended' },
          expected: 'Opponent ran out of cards'
        },
        {
          input: { type: 'war_insufficient_cards' },
          expected: 'Insufficient cards for war'
        },
        {
          input: { type: 'unknown' },
          expected: 'Game completed'
        }
      ];

      testCases.forEach(({ input, expected }) => {
        const result = gameView.getGameEndReason(input);
        expect(result).toBe(expected);
      });
    });
  });
});