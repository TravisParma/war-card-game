/**
 * War Scenarios Integration Tests
 * Tests complex war scenarios including multiple consecutive wars
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';

describe('War Scenarios Integration Tests', () => {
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

  describe('Double War Scenarios', () => {
    it('should handle two consecutive wars correctly', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      // Setup cards for double war scenario
      warGame.player1.clearHand();
      warGame.player2.clearHand();

      // First war: K vs K, then A vs A (another war), then Q vs 5 (player wins)
      warGame.player1.addCards([
        new Card('hearts', 'K'),   // Initial tie
        new Card('clubs', '3'),    // War card 1
        new Card('diamonds', '4'), // War card 2  
        new Card('spades', '5'),   // War card 3
        new Card('hearts', 'A'),   // War face-up (tie again)
        new Card('clubs', '6'),    // Second war card 1
        new Card('diamonds', '7'), // Second war card 2
        new Card('spades', '8'),   // Second war card 3
        new Card('hearts', 'Q')    // Second war face-up (wins)
      ]);

      warGame.player2.addCards([
        new Card('spades', 'K'),   // Initial tie
        new Card('hearts', '3'),   // War card 1
        new Card('clubs', '4'),    // War card 2
        new Card('diamonds', '5'), // War card 3
        new Card('spades', 'A'),   // War face-up (tie again)
        new Card('hearts', '6'),   // Second war card 1
        new Card('clubs', '7'),    // Second war card 2
        new Card('diamonds', '8'), // Second war card 3
        new Card('spades', '5')    // Second war face-up (loses)
      ]);

      let warPhases = 0;

      // Play initial round (should trigger first war)
      await gameView.handlePlayCard();
      if (gameState.getPhase() === 'war') warPhases++;

      // Resolve first war (should trigger second war)
      await gameView.handlePlayCard();
      if (gameState.getPhase() === 'war') warPhases++;

      // Resolve second war (should end war and return to playing)
      await gameView.handlePlayCard();

      // Verify results
      expect(warPhases).toBeGreaterThanOrEqual(1);
      expect(gameState.getPhase()).toBe('playing');
    });
  });

  describe('War with Insufficient Cards', () => {
    it('should handle war when player has exactly 4 cards', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      warGame.player1.clearHand();
      warGame.player2.clearHand();

      // Player 1 has exactly 4 cards (minimum for war)
      warGame.player1.addCards([
        new Card('hearts', 'K'),   // War trigger
        new Card('clubs', '2'),    // War card 1
        new Card('diamonds', '3'), // War card 2
        new Card('spades', '4')    // War card 3
      ]);

      // Player 2 has more cards
      warGame.player2.addCards([
        new Card('spades', 'K'),   // War trigger
        new Card('hearts', '5'),   // War card 1
        new Card('clubs', '6'),    // War card 2
        new Card('diamonds', '7'), // War card 3
        new Card('spades', '8'),   // War face-up
        new Card('hearts', '9')    // Extra
      ]);

      // Trigger war
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('war');

      // Attempt to resolve war
      await gameView.handlePlayCard();

      // Should end game due to insufficient cards or continue playing
      expect(['ended', 'playing']).toContain(gameState.getPhase());
    });

    it('should handle war when player has fewer than 4 cards', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      warGame.player1.clearHand();
      warGame.player2.clearHand();

      // Player 1 has only 2 cards (insufficient for war)
      warGame.player1.addCards([
        new Card('hearts', 'K'),   // War trigger
        new Card('clubs', '2')     // Only one additional card
      ]);

      // Player 2 has enough cards
      warGame.player2.addCards([
        new Card('spades', 'K'),   // War trigger
        new Card('hearts', '5'),   // War card 1
        new Card('clubs', '6'),    // War card 2
        new Card('diamonds', '7'), // War card 3
        new Card('spades', '8')    // War face-up
      ]);

      // Trigger war
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('war');

      // Attempt to resolve war
      await gameView.handlePlayCard();

      // Should immediately end game
      expect(gameState.getPhase()).toBe('ended');
      expect(gameState.getState().gameResult.winner).toBe('player2');
    });
  });

  describe('War UI Integration', () => {
    it('should properly display and clear war scenarios', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      // Setup war scenario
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

      const warContainer = document.getElementById('war-cards');

      // First war
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('war');

      // Check war UI is displayed
      expect(warContainer.children.length).toBeGreaterThan(0);

      // Resolve war
      await gameView.handlePlayCard();

      // War UI should be cleared
      expect(warContainer.innerHTML).toBe('');
    });

    it('should announce wars to screen readers', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const announcements = [];

      // Mock screen reader announcements
      gameView.announceToScreenReader = vi.fn((message) => {
        announcements.push(message);
      });

      await gameView.handleStartGame();

      // Setup war scenario
      warGame.player1.clearHand();
      warGame.player2.clearHand();

      warGame.player1.addCards([
        new Card('hearts', 'K'), new Card('clubs', '2'), 
        new Card('diamonds', '3'), new Card('spades', '4'), 
        new Card('hearts', 'Q')
      ]);

      warGame.player2.addCards([
        new Card('spades', 'K'), new Card('hearts', '2'), 
        new Card('clubs', '3'), new Card('diamonds', '4'), 
        new Card('spades', '5')
      ]);

      // Execute war
      await gameView.handlePlayCard(); // War
      await gameView.handlePlayCard(); // Resolution

      // Verify war announcements
      const warAnnouncements = announcements.filter(msg => 
        msg.includes('War') || msg.includes('war')
      );

      expect(warAnnouncements.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('War Card Management', () => {
    it('should correctly track cards during war scenarios', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      warGame.player1.clearHand();
      warGame.player2.clearHand();

      // Setup known card counts
      const player1InitialCards = [
        new Card('hearts', 'K'), new Card('clubs', '2'), 
        new Card('diamonds', '3'), new Card('spades', '4'), 
        new Card('hearts', 'A'), new Card('clubs', '5')
      ];

      const player2InitialCards = [
        new Card('spades', 'K'), new Card('hearts', '2'), 
        new Card('clubs', '3'), new Card('diamonds', '4'), 
        new Card('spades', 'A'), new Card('hearts', '6')
      ];

      warGame.player1.addCards(player1InitialCards);
      warGame.player2.addCards(player2InitialCards);

      const initialTotal = player1InitialCards.length + player2InitialCards.length;

      // Execute war scenario
      await gameView.handlePlayCard(); // War
      await gameView.handlePlayCard(); // Resolution

      // Verify total cards remain constant
      const finalState = gameState.getState();
      const finalTotal = finalState.players.player1.cardCount + finalState.players.player2.cardCount;

      expect(finalTotal).toBe(initialTotal);
    });
  });
});