/**
 * Complete Game Flow Integration Tests
 * Tests entire game scenarios from start to finish
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';

describe('Complete Game Flow Integration Tests', () => {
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

    // Mock requestAnimationFrame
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

  describe('Player Victory Flow', () => {
    it('should complete a full game where player wins', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      // Start game
      await gameView.handleStartGame();
      expect(gameState.getPhase()).toBe('playing');
      expect(document.getElementById('start-game-btn').disabled).toBe(true);
      expect(document.getElementById('play-card-btn').disabled).toBe(false);

      // Set up quick win scenario - player has higher card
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
      expect(gameMessage.textContent).toContain('Player won');
      expect(document.getElementById('play-card-btn').disabled).toBe(true);
      expect(document.getElementById('start-game-btn').disabled).toBe(false);

      // Verify card counts
      expect(document.getElementById('player-card-count').textContent).toBe('2');
      expect(document.getElementById('computer-card-count').textContent).toBe('0');
    });

    it('should handle multi-round player victory', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      // Set up multi-round scenario
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([
        new Card('hearts', 'A'),  // Wins round 1
        new Card('spades', 'K')   // Wins round 2
      ]);
      warGame.player2.addCards([
        new Card('clubs', '2'),   // Loses round 1
        new Card('diamonds', 'Q') // Loses round 2
      ]);

      // Play round 1
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('playing');
      expect(gameState.getState().currentRound.roundNumber).toBe(1);

      // Play round 2 (final)
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('ended');
      expect(gameState.getState().gameResult.winner).toBe('player1');
    });
  });

  describe('Computer Victory Flow', () => {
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
      expect(document.getElementById('player-card-count').textContent).toBe('0');
      expect(document.getElementById('computer-card-count').textContent).toBe('2');
    });
  });

  describe('War-Heavy Game Flow', () => {
    it('should handle games with multiple war scenarios', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      // Set up multiple war scenario
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      
      // First war: K vs K -> A vs 5 (player wins)
      warGame.player1.addCards([
        new Card('hearts', 'K'),   // War trigger
        new Card('clubs', '2'),    // War card 1
        new Card('diamonds', '3'), // War card 2
        new Card('spades', '4'),   // War card 3
        new Card('hearts', 'A'),   // War face-up (wins)
        // Second war: Q vs Q -> J vs 6 (player wins)
        new Card('hearts', 'Q'),   // War trigger 2
        new Card('clubs', '7'),    // War card 1
        new Card('diamonds', '8'), // War card 2
        new Card('spades', '9'),   // War card 3
        new Card('hearts', 'J')    // War face-up (wins)
      ]);

      warGame.player2.addCards([
        new Card('spades', 'K'),   // War trigger
        new Card('hearts', '2'),   // War card 1
        new Card('clubs', '3'),    // War card 2
        new Card('diamonds', '4'), // War card 3
        new Card('spades', '5'),   // War face-up (loses)
        // Second war
        new Card('spades', 'Q'),   // War trigger 2
        new Card('hearts', '7'),   // War card 1
        new Card('clubs', '8'),    // War card 2
        new Card('diamonds', '9'), // War card 3
        new Card('spades', '6')    // War face-up (loses)
      ]);

      let warCount = 0;

      // First war scenario
      await gameView.handlePlayCard(); // Trigger war
      if (gameState.getPhase() === 'war') warCount++;
      
      await gameView.handlePlayCard(); // Resolve war
      expect(gameState.getPhase()).toBe('playing');

      // Second war scenario
      await gameView.handlePlayCard(); // Trigger war
      if (gameState.getPhase() === 'war') warCount++;
      
      await gameView.handlePlayCard(); // Resolve war

      expect(warCount).toBeGreaterThanOrEqual(1);
      expect(gameState.getPhase()).toBe('ended');
      expect(gameState.getState().gameResult.winner).toBe('player1');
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
      expect(gameState.getState().currentRound.roundNumber).toBe(0);

      // Verify UI reset
      expect(document.getElementById('player-played-card').innerHTML).toBe('');
      expect(document.getElementById('computer-played-card').innerHTML).toBe('');
      expect(document.getElementById('war-cards').innerHTML).toBe('');
      expect(document.getElementById('game-message').textContent).toContain('playing');
    });

    it('should reset all UI elements on restart', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      // Play and complete a game
      await gameView.handleStartGame();
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A')]);
      warGame.player2.addCards([new Card('clubs', '2')]);
      await gameView.handlePlayCard();

      // Verify game ended state
      expect(document.getElementById('play-card-btn').disabled).toBe(true);
      expect(document.getElementById('start-game-btn').disabled).toBe(false);

      // Restart
      await gameView.handleStartGame();

      // Verify all UI elements reset
      expect(document.getElementById('play-card-btn').disabled).toBe(false);
      expect(document.getElementById('start-game-btn').disabled).toBe(true);
      expect(document.getElementById('player-card-count').textContent).toBe('26');
      expect(document.getElementById('computer-card-count').textContent).toBe('26');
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
        new Card('clubs', '2')  // Only 2 cards total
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

      // Attempt to resolve (should end game due to insufficient cards)
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('ended');
      expect(gameState.getState().gameResult.winner).toBe('player2');
      expect(gameState.getState().gameResult.gameEndReason).toBe('insufficient_war_cards');
    });

    it('should handle empty deck scenarios gracefully', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      await gameView.handleStartGame();

      // Simulate empty hands
      warGame.player1.clearHand();
      warGame.player2.clearHand();

      // Try to play with no cards
      await gameView.handlePlayCard();

      // Should handle gracefully
      expect(gameState.getPhase()).toBe('ended');
      expect(['player1', 'player2', null]).toContain(gameState.getState().gameResult.winner);
    });
  });

  describe('Accessibility Flow', () => {
    it('should provide screen reader announcements throughout game', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const announcements = [];
      
      // Mock screen reader announcements
      const originalAnnounce = gameView.announceToScreenReader;
      gameView.announceToScreenReader = vi.fn((message) => {
        announcements.push(message);
        if (originalAnnounce) originalAnnounce.call(gameView, message);
      });

      // Complete game flow
      await gameView.handleStartGame();
      
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A')]);
      warGame.player2.addCards([new Card('clubs', '2')]);
      
      await gameView.handlePlayCard();

      // Verify announcements were made
      expect(announcements.length).toBeGreaterThan(0);
      
      const gameStartAnnouncement = announcements.find(msg => 
        msg.includes('Game started') || msg.includes('New game')
      );
      expect(gameStartAnnouncement).toBeDefined();

      const gameEndAnnouncement = announcements.find(msg => 
        msg.includes('won') || msg.includes('victory')
      );
      expect(gameEndAnnouncement).toBeDefined();
    });

    it('should maintain proper ARIA attributes throughout game', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      // Check initial ARIA setup
      const srAnnouncements = document.getElementById('sr-announcements');
      expect(srAnnouncements.getAttribute('aria-live')).toBe('polite');

      await gameView.handleStartGame();

      // Verify buttons have proper ARIA states
      const startBtn = document.getElementById('start-game-btn');
      const playBtn = document.getElementById('play-card-btn');

      expect(startBtn.disabled).toBe(true);
      expect(playBtn.disabled).toBe(false);

      // Complete game and verify final ARIA states
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A')]);
      warGame.player2.addCards([new Card('clubs', '2')]);
      
      await gameView.handlePlayCard();

      expect(startBtn.disabled).toBe(false);
      expect(playBtn.disabled).toBe(true);
    });
  });

  describe('Performance and Memory', () => {
    it('should not create memory leaks during game flow', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      // Track DOM elements before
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

      // Check DOM elements after
      const finalElementCount = document.querySelectorAll('*').length;
      
      // Should not have excessive DOM growth
      expect(finalElementCount - initialElementCount).toBeLessThan(10);
    });

    it('should complete games within reasonable time', async () => {
      const warGame = new WarGame();
      const gameState = new GameState();
      const gameView = new GameView(warGame, gameState);

      const startTime = Date.now();

      await gameView.handleStartGame();
      
      warGame.player1.clearHand();
      warGame.player2.clearHand();
      warGame.player1.addCards([new Card('hearts', 'A')]);
      warGame.player2.addCards([new Card('clubs', '2')]);
      
      await gameView.handlePlayCard();

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Game should complete quickly (under 1 second)
      expect(duration).toBeLessThan(1000);
    });
  });
});