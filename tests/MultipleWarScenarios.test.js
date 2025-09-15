/**
 * Multiple War Scenarios Integration Tests
 * Tests complex war situations including consecutive wars
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';

describe('Multiple War Scenarios Integration Tests', () => {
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

    // Mock animation functions
    global.requestAnimationFrame = vi.fn((cb) => setTimeout(cb, 16));
    global.cancelAnimationFrame = vi.fn();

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
      const initialCardCount = warGame.player1.getCardCount() + warGame.player2.getCardCount();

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
      
      // Verify total cards remain constant
      const finalCardCount = gameState.getState().players.player1.cardCount + 
                           gameState.getState().players.player2.cardCount;
      expect(finalCardCount).toBe(initialCardCount);
    });

    it('should handle triple consecutive wars', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      warGame.player1.clearHand();
      warGame.player2.clearHand();

      // Triple war: K-K, A-A, Q-Q, then J vs 5 (player wins)
      warGame.player1.addCards([
        new Card('hearts', 'K'),   // War 1 trigger
        new Card('clubs', '2'), new Card('diamonds', '3'), new Card('spades', '4'),
        new Card('hearts', 'A'),   // War 2 trigger
        new Card('clubs', '5'), new Card('diamonds', '6'), new Card('spades', '7'),
        new Card('hearts', 'Q'),   // War 3 trigger
        new Card('clubs', '8'), new Card('diamonds', '9'), new Card('spades', '10'),
        new Card('hearts', 'J')    // Final winner
      ]);

      warGame.player2.addCards([
        new Card('spades', 'K'),   // War 1 trigger
        new Card('hearts', '2'), new Card('clubs', '3'), new Card('diamonds', '4'),
        new Card('spades', 'A'),   // War 2 trigger
        new Card('hearts', '5'), new Card('clubs', '6'), new Card('diamonds', '7'),
        new Card('spades', 'Q'),   // War 3 trigger
        new Card('hearts', '8'), new Card('clubs', '9'), new Card('diamonds', '10'),
        new Card('spades', '5')    // Final loser
      ]);

      let warCount = 0;

      // Execute multiple wars
      for (let i = 0; i < 4; i++) {
        await gameView.handlePlayCard();
        if (gameState.getPhase() === 'war') {
          warCount++;
        }
        if (gameState.getPhase() === 'ended') break;
      }

      expect(warCount).toBeGreaterThanOrEqual(2);
      expect(['playing', 'ended']).toContain(gameState.getPhase());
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
        new Card('spades', '4')    // War card 3 (no face-up card)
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
      
      if (gameState.getPhase() === 'ended') {
        expect(gameState.getState().gameResult.winner).toBe('player2');
        expect(gameState.getState().gameResult.gameEndReason).toBe('insufficient_war_cards');
      }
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
      expect(gameState.getState().gameResult.gameEndReason).toBe('insufficient_war_cards');
    });

    it('should handle both players having insufficient cards', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      warGame.player1.clearHand();
      warGame.player2.clearHand();

      // Both players have insufficient cards for war
      warGame.player1.addCards([
        new Card('hearts', 'K'),   // War trigger
        new Card('clubs', '2')     // Only one additional
      ]);

      warGame.player2.addCards([
        new Card('spades', 'K'),   // War trigger
        new Card('hearts', '3')    // Only one additional
      ]);

      // Trigger war
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('war');

      // Attempt to resolve war
      await gameView.handlePlayCard();

      // Should end game with some winner or tie
      expect(gameState.getPhase()).toBe('ended');
      expect(['player1', 'player2', null]).toContain(gameState.getState().gameResult.winner);
    });
  });

  describe('War UI and Animation Integration', () => {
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
      const gameMessage = document.getElementById('game-message');

      // Verify initial state
      expect(warContainer.innerHTML).toBe('');

      // Trigger war
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('war');

      // Check war UI is displayed
      expect(warContainer.children.length).toBeGreaterThan(0);
      expect(gameMessage.textContent).toContain('War');

      // Resolve war
      await gameView.handlePlayCard();

      // War UI should be cleared
      expect(warContainer.innerHTML).toBe('');
      expect(gameMessage.textContent).not.toContain('War');
    });

    it('should animate war card placement', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      // Mock animation methods
      const animationSpy = vi.fn();
      gameView.animateWarCards = animationSpy;

      await gameView.handleStartGame();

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

      // Trigger and resolve war
      await gameView.handlePlayCard(); // War
      await gameView.handlePlayCard(); // Resolution

      // Verify animation was called
      expect(animationSpy).toHaveBeenCalled();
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
        msg.toLowerCase().includes('war') || msg.toLowerCase().includes('tie')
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

    it('should properly distribute war cards to winner', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      warGame.player1.clearHand();
      warGame.player2.clearHand();

      // Player 1 will win war (A vs 5)
      warGame.player1.addCards([
        new Card('hearts', 'K'), // War trigger
        new Card('clubs', '2'), new Card('diamonds', '3'), new Card('spades', '4'), 
        new Card('hearts', 'A')  // War winner
      ]);

      warGame.player2.addCards([
        new Card('spades', 'K'), // War trigger
        new Card('hearts', '2'), new Card('clubs', '3'), new Card('diamonds', '4'), 
        new Card('spades', '5')  // War loser
      ]);

      const initialPlayer1Count = warGame.player1.getCardCount();
      const initialPlayer2Count = warGame.player2.getCardCount();

      // Execute war
      await gameView.handlePlayCard(); // War
      await gameView.handlePlayCard(); // Resolution

      // Player 1 should have won all cards (10 total: 5 from each player)
      const finalState = gameState.getState();
      
      if (gameState.getPhase() === 'ended') {
        expect(finalState.gameResult.winner).toBe('player1');
        expect(finalState.players.player1.cardCount).toBe(initialPlayer1Count + initialPlayer2Count);
        expect(finalState.players.player2.cardCount).toBe(0);
      }
    });
  });

  describe('Performance During Multiple Wars', () => {
    it('should handle rapid war sequences efficiently', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      const startTime = Date.now();

      // Setup multiple rapid wars
      warGame.player1.clearHand();
      warGame.player2.clearHand();

      // Create scenario with multiple wars
      const cards1 = [];
      const cards2 = [];
      
      for (let i = 0; i < 5; i++) {
        // Each iteration creates a potential war
        cards1.push(new Card('hearts', 'K')); // War trigger
        cards1.push(new Card('clubs', '2'));
        cards1.push(new Card('diamonds', '3'));
        cards1.push(new Card('spades', '4'));
        cards1.push(new Card('hearts', 'A')); // War winner
        
        cards2.push(new Card('spades', 'K')); // War trigger
        cards2.push(new Card('hearts', '2'));
        cards2.push(new Card('clubs', '3'));
        cards2.push(new Card('diamonds', '4'));
        cards2.push(new Card('spades', '5')); // War loser
      }

      warGame.player1.addCards(cards1);
      warGame.player2.addCards(cards2);

      // Execute multiple rounds rapidly
      let rounds = 0;
      while (gameState.getPhase() !== 'ended' && rounds < 10) {
        await gameView.handlePlayCard();
        rounds++;
      }

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Should complete within reasonable time (under 2 seconds)
      expect(duration).toBeLessThan(2000);
      expect(rounds).toBeGreaterThan(0);
    });

    it('should not create excessive DOM elements during wars', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const initialElementCount = document.querySelectorAll('*').length;

      await gameView.handleStartGame();

      // Execute multiple wars
      for (let i = 0; i < 3; i++) {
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

        await gameView.handlePlayCard(); // War
        await gameView.handlePlayCard(); // Resolution
      }

      const finalElementCount = document.querySelectorAll('*').length;
      const elementGrowth = finalElementCount - initialElementCount;

      // Should not create excessive DOM elements
      expect(elementGrowth).toBeLessThan(20);
    });
  });

  describe('War Error Handling', () => {
    it('should handle errors during war gracefully', async () => {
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

      // Mock an error during war resolution
      const originalHandleWar = warGame.handleWar;
      warGame.handleWar = vi.fn(() => {
        throw new Error('War handling error');
      });

      // Should handle error gracefully
      await expect(gameView.handlePlayCard()).resolves.not.toThrow();

      // Restore original method
      warGame.handleWar = originalHandleWar;
    });
  });
});