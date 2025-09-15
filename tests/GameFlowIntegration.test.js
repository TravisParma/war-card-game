/**
 * Game Flow Integration Tests
 * Tests complete game flows from start to finish
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';

describe('Game Flow Integration Tests', () => {
  let dom, WarGame, GameState, GameView, Card;

  beforeEach(async () => {
    // Set up DOM
    dom = new JSDOM(`
      <!DOCTYPE html>
      <html>
      <body>
        <button id="start-game-btn">Start New Game</button>
        <button id="play-card-btn" disabled>Play Card</button>
        <div id="game-message">Welcome to War!</div>
        <div id="round-results"></div>
        <div id="sr-announcements"></div>
        <span id="player-card-count">0</span>
        <span id="computer-card-count">0</span>
        <div id="player-played-card"></div>
        <div id="computer-played-card"></div>
        <div id="war-cards"></div>
      </body>
      </html>
    `);

    global.document = dom.window.document;
    global.window = dom.window;
    global.HTMLElement = dom.window.HTMLElement;

    // Dynamic imports to avoid conflicts
    const modules = await Promise.all([
      import('../src/game/WarGame.js'),
      import('../src/game/GameState.js'),
      import('../src/components/GameView.js'),
      import('../src/game/Card.js')
    ]);

    WarGame = modules[0].default;
    GameState = modules[1].default;
    GameView = modules[2].default;
    Card = modules[3].default;
  });

  describe('Complete Player Victory Flow', () => {
    it('should complete a full game where player wins', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      // Start game
      await gameView.handleStartGame();
      expect(gameState.getPhase()).toBe('playing');

      // Set up quick win scenario
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A')]);
      warGame.player2.addCards([new Card('clubs', '2')]);

      // Play the winning round
      await gameView.handlePlayCard();

      // Verify game ended with player victory
      expect(gameState.getPhase()).toBe('ended');
      expect(gameState.getState().gameResult.winner).toBe('player1');

      // Verify UI reflects victory
      const gameMessage = document.getElementById('game-message');
      expect(gameMessage.textContent).toContain('won');
    });
  });

  describe('Complete Computer Victory Flow', () => {
    it('should complete a full game where computer wins', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      // Set up computer win scenario
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('clubs', '2')]);
      warGame.player2.addCards([new Card('hearts', 'A')]);

      await gameView.handlePlayCard();

      expect(gameState.getPhase()).toBe('ended');
      expect(gameState.getState().gameResult.winner).toBe('player2');

      const gameMessage = document.getElementById('game-message');
      expect(gameMessage.textContent).toContain('Computer won');
    });
  });

  describe('Game Restart Flow', () => {
    it('should allow restarting after game completion', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      // Complete a game
      await gameView.handleStartGame();
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A')]);
      warGame.player2.addCards([new Card('clubs', '2')]);
      await gameView.handlePlayCard();

      expect(gameState.getPhase()).toBe('ended');

      // Restart game
      await gameView.handleStartGame();

      // Verify fresh game state
      expect(gameState.getPhase()).toBe('playing');
      expect(gameState.getState().players.player1.cardCount).toBe(26);
      expect(gameState.getState().players.player2.cardCount).toBe(26);
    });
  });

  describe('War Scenario Flow', () => {
    it('should handle war scenarios correctly', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      // Set up war scenario
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([
        new Card('hearts', 'K'), new Card('clubs', '2'), 
        new Card('diamonds', '3'), new Card('spades', '4'), 
        new Card('hearts', 'A')
      ]);
      warGame.player2.addCards([
        new Card('spades', 'K'), new Card('hearts', '2'), 
        new Card('clubs', '3'), new Card('diamonds', '4'), 
        new Card('spades', '5')
      ]);

      // Trigger war
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('war');

      // Resolve war
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('playing');

      // Verify war was handled
      const warContainer = document.getElementById('war-cards');
      expect(warContainer.innerHTML).toBe('');
    });
  });

  describe('Edge Case Flows', () => {
    it('should handle insufficient cards during war', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      // Set up insufficient cards scenario
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([
        new Card('hearts', 'K'), 
        new Card('clubs', '2')
      ]);
      warGame.player2.addCards([
        new Card('spades', 'K'), 
        new Card('hearts', '5'),
        new Card('clubs', '6'), 
        new Card('diamonds', '7'), 
        new Card('spades', '8')
      ]);

      // Trigger war
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('war');

      // Attempt to resolve (should end game)
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('ended');
      expect(gameState.getState().gameResult.winner).toBe('player2');
    });
  });
});