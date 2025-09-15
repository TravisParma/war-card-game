import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import WarGame from '../src/game/WarGame.js';
import GameState from '../src/game/GameState.js';
import GameView from '../src/components/GameView.js';
import Card from '../src/game/Card.js';

describe('Game End Detection and Victory Display', () => {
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

    // Mock setTimeout for animations
    vi.useFakeTimers();

    game = new WarGame();
    gameState = new GameState();
    gameView = new GameView(game, gameState);
  });

  describe('Game End Detection', () => {
    it('should detect game end when player runs out of cards', () => {
      // Set up scenario where player1 has no cards
      game.player1.clearHand();
      game.player2.addCards([new Card('hearts', 'A')]);
      game.gameState = 'playing';

      const result = game.checkGameEnd();

      expect(result).toBeTruthy();
      expect(result.gameEnded).toBe(true);
      expect(result.winner).toBe('player2');
      expect(result.type).toBe('game_ended');
      expect(result.reason).toBe('Player ran out of cards');
    });

    it('should detect game end when computer runs out of cards', () => {
      // Set up scenario where player2 has no cards
      game.player1.addCards([new Card('hearts', 'A')]);
      game.player2.clearHand();
      game.gameState = 'playing';

      const result = game.checkGameEnd();

      expect(result).toBeTruthy();
      expect(result.gameEnded).toBe(true);
      expect(result.winner).toBe('player1');
      expect(result.type).toBe('game_ended');
      expect(result.reason).toBe('Computer ran out of cards');
    });

    it('should handle edge case where player runs out of cards during war', () => {
      // Set up war scenario where player1 has insufficient cards
      game.player1.clearHand();
      game.player1.addCards([new Card('hearts', '5'), new Card('spades', '6')]);
      game.player2.clearHand();
      game.player2.addCards([
        new Card('diamonds', '5'), 
        new Card('clubs', '6'), 
        new Card('hearts', '7'), 
        new Card('spades', '8'), 
        new Card('diamonds', '9')
      ]);
      game.gameState = 'playing';

      const warResult = game.handleWar([]);

      expect(warResult).toBeTruthy();
      expect(warResult.gameEnded).toBe(true);
      expect(warResult.winner).toBe('player2');
      expect(warResult.type).toBe('war_insufficient_cards');
    });
  });

  describe('Victory Display', () => {
    it('should display clear winner announcement', async () => {
      const gameEndResult = {
        type: 'game_ended',
        winner: 'player1',
        reason: 'Computer ran out of cards',
        totalRounds: 15,
        gameEnded: true
      };

      await gameView.handleGameEnd(gameEndResult);

      const gameMessage = document.getElementById('game-message');
      expect(gameMessage.textContent).toContain('You won');
      expect(gameMessage.textContent).toContain('15 rounds');
    });

    it('should update game state to ended phase', async () => {
      const gameEndResult = {
        type: 'game_ended',
        winner: 'player2',
        reason: 'Player ran out of cards',
        totalRounds: 20,
        gameEnded: true
      };

      await gameView.handleGameEnd(gameEndResult);

      const state = gameState.getState();
      expect(state.phase).toBe('ended');
      expect(state.gameResult.winner).toBe('player2');
      expect(state.gameResult.totalRounds).toBe(20);
    });

    it('should announce victory to screen readers', async () => {
      const gameEndResult = {
        type: 'game_ended',
        winner: 'player1',
        reason: 'Computer ran out of cards',
        totalRounds: 10,
        gameEnded: true
      };

      await gameView.handleGameEnd(gameEndResult);

      const srAnnouncements = document.getElementById('sr-announcements');
      expect(srAnnouncements.textContent).toContain('Game over!');
      expect(srAnnouncements.textContent).toContain('You won');
      expect(srAnnouncements.textContent).toContain('10 rounds');
    });
  });

  describe('Button State Management', () => {
    it('should disable Play Card button when game ends', async () => {
      const gameEndResult = {
        type: 'game_ended',
        winner: 'player1',
        reason: 'Computer ran out of cards',
        totalRounds: 5,
        gameEnded: true
      };

      await gameView.handleGameEnd(gameEndResult);

      const playBtn = document.getElementById('play-card-btn');
      const startBtn = document.getElementById('start-game-btn');

      expect(playBtn.disabled).toBe(true);
      expect(startBtn.disabled).toBe(false);
      expect(startBtn.textContent).toBe('Play Again');
    });

    it('should enable Start New Game button with Play Again text', async () => {
      const gameEndResult = {
        type: 'game_ended',
        winner: 'player2',
        reason: 'Player ran out of cards',
        totalRounds: 8,
        gameEnded: true
      };

      await gameView.handleGameEnd(gameEndResult);

      const startBtn = document.getElementById('start-game-btn');
      expect(startBtn.disabled).toBe(false);
      expect(startBtn.textContent).toBe('Play Again');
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

    it('should handle war scenario UI when game ends due to insufficient cards', async () => {
      const warEndResult = {
        type: 'war_insufficient_cards',
        winner: 'player1',
        cardsInPlay: [new Card('hearts', '5'), new Card('diamonds', '5')],
        gameEnded: true,
        totalRounds: 12
      };

      await gameView.handleGameEnd(warEndResult);

      const state = gameState.getState();
      expect(state.phase).toBe('ended');
      expect(state.gameResult.winner).toBe('player1');
      
      const gameMessage = document.getElementById('game-message');
      expect(gameMessage.textContent).toContain('You won');
    });
  });

  describe('Game State Transitions', () => {
    it('should transition from playing to ended when game ends', async () => {
      // Start with playing state
      gameState.updateState({ phase: 'playing' });
      
      const gameEndResult = {
        type: 'game_ended',
        winner: 'player1',
        reason: 'Computer ran out of cards',
        totalRounds: 7,
        gameEnded: true
      };

      await gameView.handleGameEnd(gameEndResult);

      const state = gameState.getState();
      expect(state.phase).toBe('ended');
    });

    it('should transition from war to ended when war causes game end', async () => {
      // Start with war state
      gameState.updateState({ phase: 'war' });
      
      const warEndResult = {
        type: 'war_insufficient_cards',
        winner: 'player2',
        cardsInPlay: [],
        gameEnded: true,
        totalRounds: 3
      };

      await gameView.handleGameEnd(warEndResult);

      const state = gameState.getState();
      expect(state.phase).toBe('ended');
      expect(state.gameResult.winner).toBe('player2');
    });
  });

  describe('Message Generation', () => {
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
  });
});