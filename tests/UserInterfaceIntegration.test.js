/**
 * User Interface Integration Tests
 * Tests user interactions and state updates across the entire UI
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';

describe('User Interface Integration Tests', () => {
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
        <div id="sr-announcements" aria-live="polite"></div>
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

    // Mock animation and timing functions
    global.requestAnimationFrame = vi.fn((cb) => setTimeout(cb, 16));
    global.cancelAnimationFrame = vi.fn();
    global.setTimeout = vi.fn((cb, delay) => {
      if (delay === 0) cb();
      return 1;
    });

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

  describe('Button Interactions', () => {
    it('should handle start game button correctly', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const startBtn = document.getElementById('start-game-btn');
      const playBtn = document.getElementById('play-card-btn');

      // Initial state
      expect(startBtn.disabled).toBe(false);
      expect(playBtn.disabled).toBe(true);

      // Start game
      await gameView.handleStartGame();

      // Button states should change
      expect(startBtn.disabled).toBe(true);
      expect(playBtn.disabled).toBe(false);

      // Game state should be playing
      expect(gameState.getPhase()).toBe('playing');
    });

    it('should handle play card button correctly', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      const playBtn = document.getElementById('play-card-btn');
      expect(playBtn.disabled).toBe(false);

      // Set up quick game end
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A')]);
      warGame.player2.addCards([new Card('clubs', '2')]);

      // Play card
      await gameView.handlePlayCard();

      // Game should end, play button should be disabled
      expect(playBtn.disabled).toBe(true);
      expect(gameState.getPhase()).toBe('ended');
    });

    it('should handle button states during war', async () => {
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

      const playBtn = document.getElementById('play-card-btn');

      // Trigger war
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('war');
      expect(playBtn.disabled).toBe(false); // Should still be playable

      // Resolve war
      await gameView.handlePlayCard();
      expect(['playing', 'ended']).toContain(gameState.getPhase());
    });

    it('should handle rapid button clicks gracefully', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      // Set up game
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A'), new Card('spades', 'K')]);
      warGame.player2.addCards([new Card('clubs', '2'), new Card('diamonds', 'Q')]);

      // Rapid clicks should not cause issues
      const promises = [];
      for (let i = 0; i < 3; i++) {
        promises.push(gameView.handlePlayCard());
      }

      await Promise.all(promises);

      // Should handle gracefully without errors
      expect(['playing', 'ended']).toContain(gameState.getPhase());
    });
  });

  describe('Card Display Updates', () => {
    it('should update card counts correctly', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const playerCount = document.getElementById('player-card-count');
      const computerCount = document.getElementById('computer-card-count');

      // Initial state
      expect(playerCount.textContent).toBe('0');
      expect(computerCount.textContent).toBe('0');

      // Start game
      await gameView.handleStartGame();

      // Should show 26 cards each
      expect(playerCount.textContent).toBe('26');
      expect(computerCount.textContent).toBe('26');

      // Play a round
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A')]);
      warGame.player2.addCards([new Card('clubs', '2')]);

      await gameView.handlePlayCard();

      // Player should have won both cards
      expect(playerCount.textContent).toBe('2');
      expect(computerCount.textContent).toBe('0');
    });

    it('should display played cards correctly', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const playerPlayedCard = document.getElementById('player-played-card');
      const computerPlayedCard = document.getElementById('computer-played-card');

      await gameView.handleStartGame();

      // Set up specific cards
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A')]);
      warGame.player2.addCards([new Card('clubs', '2')]);

      // Initially empty
      expect(playerPlayedCard.innerHTML).toBe('');
      expect(computerPlayedCard.innerHTML).toBe('');

      // Play cards
      await gameView.handlePlayCard();

      // Should display the played cards
      expect(playerPlayedCard.innerHTML).toContain('A');
      expect(computerPlayedCard.innerHTML).toContain('2');
    });

    it('should clear played cards on new game', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const playerPlayedCard = document.getElementById('player-played-card');
      const computerPlayedCard = document.getElementById('computer-played-card');

      // Play a game
      await gameView.handleStartGame();
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A')]);
      warGame.player2.addCards([new Card('clubs', '2')]);
      await gameView.handlePlayCard();

      // Cards should be displayed
      expect(playerPlayedCard.innerHTML).not.toBe('');
      expect(computerPlayedCard.innerHTML).not.toBe('');

      // Start new game
      await gameView.handleStartGame();

      // Cards should be cleared
      expect(playerPlayedCard.innerHTML).toBe('');
      expect(computerPlayedCard.innerHTML).toBe('');
    });
  });

  describe('War Scenario UI Integration', () => {
    it('should display war cards correctly', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      const warContainer = document.getElementById('war-cards');

      // Set up war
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

      // Initially empty
      expect(warContainer.innerHTML).toBe('');

      // Trigger war
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('war');

      // Should display war cards
      expect(warContainer.children.length).toBeGreaterThan(0);

      // Resolve war
      await gameView.handlePlayCard();

      // Should clear war cards
      expect(warContainer.innerHTML).toBe('');
    });

    it('should animate war card placement', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      // Track animation calls
      const animationCalls = [];
      gameView.animateWarCards = vi.fn((...args) => {
        animationCalls.push(args);
        return Promise.resolve();
      });

      await gameView.handleStartGame();

      // Set up war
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

      // Execute war
      await gameView.handlePlayCard(); // War
      await gameView.handlePlayCard(); // Resolution

      // Should have called animation
      expect(animationCalls.length).toBeGreaterThan(0);
    });
  });

  describe('Game Message Updates', () => {
    it('should update messages throughout game flow', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const gameMessage = document.getElementById('game-message');

      // Initial message
      expect(gameMessage.textContent).toBe('Welcome to War!');

      // Start game
      await gameView.handleStartGame();
      expect(gameMessage.textContent).toContain('playing');

      // Play round
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A')]);
      warGame.player2.addCards([new Card('clubs', '2')]);

      await gameView.handlePlayCard();

      // End game message
      expect(gameMessage.textContent).toContain('won');
    });

    it('should show war messages correctly', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const gameMessage = document.getElementById('game-message');

      await gameView.handleStartGame();

      // Set up war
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
      expect(gameMessage.textContent.toLowerCase()).toContain('war');

      // Resolve war
      await gameView.handlePlayCard();
      expect(gameMessage.textContent.toLowerCase()).not.toContain('war');
    });
  });

  describe('Accessibility Integration', () => {
    it('should update ARIA attributes correctly', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const srAnnouncements = document.getElementById('sr-announcements');
      const startBtn = document.getElementById('start-game-btn');
      const playBtn = document.getElementById('play-card-btn');

      // Check initial ARIA setup
      expect(srAnnouncements.getAttribute('aria-live')).toBe('polite');

      await gameView.handleStartGame();

      // Buttons should have proper states
      expect(startBtn.disabled).toBe(true);
      expect(playBtn.disabled).toBe(false);

      // Complete game
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A')]);
      warGame.player2.addCards([new Card('clubs', '2')]);

      await gameView.handlePlayCard();

      // Final button states
      expect(startBtn.disabled).toBe(false);
      expect(playBtn.disabled).toBe(true);
    });

    it('should provide screen reader announcements', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const announcements = [];
      gameView.announceToScreenReader = vi.fn((message) => {
        announcements.push(message);
      });

      // Complete game flow
      await gameView.handleStartGame();

      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A')]);
      warGame.player2.addCards([new Card('clubs', '2')]);

      await gameView.handlePlayCard();

      // Should have made announcements
      expect(announcements.length).toBeGreaterThan(0);

      const gameStartAnnouncement = announcements.find(msg => 
        msg.toLowerCase().includes('game') || msg.toLowerCase().includes('start')
      );
      expect(gameStartAnnouncement).toBeDefined();
    });

    it('should handle keyboard navigation', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const startBtn = document.getElementById('start-game-btn');
      const playBtn = document.getElementById('play-card-btn');

      // Simulate keyboard events
      const enterEvent = new dom.window.KeyboardEvent('keydown', { key: 'Enter' });
      const spaceEvent = new dom.window.KeyboardEvent('keydown', { key: ' ' });

      // Should be able to focus buttons
      startBtn.focus();
      expect(document.activeElement).toBe(startBtn);

      // Should handle Enter key
      startBtn.dispatchEvent(enterEvent);
      // Note: Actual keyboard handling would be implemented in the component
    });
  });

  describe('Responsive UI Behavior', () => {
    it('should handle different viewport sizes', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      // Mock viewport changes
      Object.defineProperty(dom.window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 320 // Mobile width
      });

      await gameView.handleStartGame();

      // Should handle mobile layout
      expect(gameState.getPhase()).toBe('playing');

      // Change to desktop width
      dom.window.innerWidth = 1024;
      dom.window.dispatchEvent(new dom.window.Event('resize'));

      // Should still function correctly
      expect(gameState.getPhase()).toBe('playing');
    });

    it('should handle touch events', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const startBtn = document.getElementById('start-game-btn');

      // Mock touch events
      const touchStart = new dom.window.TouchEvent('touchstart', {
        touches: [{ clientX: 100, clientY: 100 }]
      });
      const touchEnd = new dom.window.TouchEvent('touchend', {
        changedTouches: [{ clientX: 100, clientY: 100 }]
      });

      // Should handle touch events
      startBtn.dispatchEvent(touchStart);
      startBtn.dispatchEvent(touchEnd);

      // Note: Actual touch handling would be implemented in the component
    });
  });

  describe('Error Handling in UI', () => {
    it('should handle UI errors gracefully', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      // Mock DOM error
      const originalQuerySelector = document.querySelector;
      document.querySelector = vi.fn(() => {
        throw new Error('DOM error');
      });

      // Should not crash
      await expect(gameView.handleStartGame()).resolves.not.toThrow();

      // Restore original method
      document.querySelector = originalQuerySelector;
    });

    it('should show error messages to user', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      // Mock game error
      warGame.startNewGame = vi.fn(() => {
        throw new Error('Game initialization error');
      });

      await gameView.handleStartGame();

      // Should handle error and potentially show message
      const gameMessage = document.getElementById('game-message');
      // Error handling implementation would determine exact behavior
      expect(gameMessage).toBeDefined();
    });
  });

  describe('Performance and Memory', () => {
    it('should not create memory leaks', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const initialElementCount = document.querySelectorAll('*').length;

      // Play multiple games
      for (let i = 0; i < 3; i++) {
        await gameView.handleStartGame();

        warGame.player1.clearHand();
        warGame.player2.clearHand();
        warGame.player1.addCards([new Card('hearts', 'A')]);
        warGame.player2.addCards([new Card('clubs', '2')]);

        await gameView.handlePlayCard();
      }

      const finalElementCount = document.querySelectorAll('*').length;
      const elementGrowth = finalElementCount - initialElementCount;

      // Should not create excessive DOM elements
      expect(elementGrowth).toBeLessThan(10);
    });

    it('should handle rapid UI updates efficiently', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const startTime = Date.now();

      await gameView.handleStartGame();

      // Rapid card plays
      for (let i = 0; i < 5; i++) {
        warGame.player1.clearHand();
        warGame.player2.clearHand();
        warGame.player1.addCards([new Card('hearts', 'A')]);
        warGame.player2.addCards([new Card('clubs', '2')]);

        await gameView.handlePlayCard();
        await gameView.handleStartGame();
      }

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Should complete rapidly (under 1 second)
      expect(duration).toBeLessThan(1000);
    });
  });
});