import { describe, it, expect, beforeEach, vi } from 'vitest';
import WarGame from '../src/game/WarGame.js';
import Card from '../src/game/Card.js';
import Player from '../src/game/Player.js';

describe('WarGame', () => {
  let game;

  beforeEach(() => {
    game = new WarGame();
  });

  describe('Constructor', () => {
    it('should initialize with correct default state', () => {
      expect(game.player1.name).toBe('Player');
      expect(game.player1.isHuman).toBe(true);
      expect(game.player2.name).toBe('Computer');
      expect(game.player2.isHuman).toBe(false);
      expect(game.gameState).toBe('waiting');
      expect(game.winner).toBe(null);
      expect(game.roundNumber).toBe(0);
    });
  });

  describe('startNewGame', () => {
    it('should initialize a new game correctly', () => {
      const gameState = game.startNewGame();
      
      expect(game.gameState).toBe('playing');
      expect(game.player1.getCardCount()).toBe(26);
      expect(game.player2.getCardCount()).toBe(26);
      expect(game.roundNumber).toBe(0);
      expect(game.winner).toBe(null);
      expect(gameState.gameState).toBe('playing');
    });

    it('should reset game state when starting new game', () => {
      // Set some game state
      game.gameState = 'ended';
      game.winner = 'player1';
      game.roundNumber = 10;
      
      game.startNewGame();
      
      expect(game.gameState).toBe('playing');
      expect(game.winner).toBe(null);
      expect(game.roundNumber).toBe(0);
    });

    it('should clear player hands before dealing new cards', () => {
      // Add some cards to players
      game.player1.addCards([new Card('hearts', 'A')]);
      game.player2.addCards([new Card('spades', 'K')]);
      
      game.startNewGame();
      
      expect(game.player1.getCardCount()).toBe(26);
      expect(game.player2.getCardCount()).toBe(26);
    });
  });

  describe('playRound', () => {
    beforeEach(() => {
      game.startNewGame();
    });

    it('should throw error if game is not in playing state', () => {
      game.gameState = 'waiting';
      expect(() => game.playRound()).toThrow('Cannot play round. Game is not in playing state.');
    });

    it('should increment round number', () => {
      const initialRound = game.roundNumber;
      game.playRound();
      expect(game.roundNumber).toBe(initialRound + 1);
    });

    it('should create currentRound object with correct structure', () => {
      const result = game.playRound();
      
      expect(game.currentRound).toBeDefined();
      expect(game.currentRound.roundNumber).toBe(1);
      expect(game.currentRound.player1Card).toBeDefined();
      expect(game.currentRound.player2Card).toBeDefined();
      expect(game.currentRound.cardsInPlay).toHaveLength(2);
      expect(game.currentRound.winner).toBeDefined();
    });

    it('should award cards to winner when player1 wins', () => {
      // Mock cards to ensure player1 wins
      const highCard = new Card('hearts', 'A'); // Value 14
      const lowCard = new Card('spades', '2');  // Value 2
      
      game.player1.clearHand();
      game.player2.clearHand();
      game.player1.addCards([highCard]);
      game.player2.addCards([lowCard]);
      
      const initialP1Count = game.player1.getCardCount();
      const result = game.playRound();
      
      expect(result.winner).toBe('player1');
      expect(game.player1.getCardCount()).toBe(initialP1Count + 1); // Won both cards
    });

    it('should award cards to winner when player2 wins', () => {
      // Mock cards to ensure player2 wins
      const lowCard = new Card('hearts', '2');  // Value 2
      const highCard = new Card('spades', 'A'); // Value 14
      
      game.player1.clearHand();
      game.player2.clearHand();
      game.player1.addCards([lowCard]);
      game.player2.addCards([highCard]);
      
      const initialP2Count = game.player2.getCardCount();
      const result = game.playRound();
      
      expect(result.winner).toBe('player2');
      expect(game.player2.getCardCount()).toBe(initialP2Count + 1); // Won both cards
    });

    it('should initiate war when cards are equal', () => {
      // Mock equal cards
      const card1 = new Card('hearts', 'K');
      const card2 = new Card('spades', 'K');
      
      game.player1.clearHand();
      game.player2.clearHand();
      
      // Add enough cards for war (4 each minimum)
      game.player1.addCards([card1, new Card('hearts', '2'), new Card('hearts', '3'), new Card('hearts', '4'), new Card('hearts', '5')]);
      game.player2.addCards([card2, new Card('spades', '2'), new Card('spades', '3'), new Card('spades', '4'), new Card('spades', '6')]);
      
      const result = game.playRound();
      
      expect(game.currentRound.isWar).toBe(true);
      expect(result.type).toBe('war_resolved');
    });
  });

  describe('handleWar', () => {
    beforeEach(() => {
      game.startNewGame();
    });

    it('should handle war when both players have sufficient cards', () => {
      const tieCard1 = new Card('hearts', 'K');
      const tieCard2 = new Card('spades', 'K');
      
      game.player1.clearHand();
      game.player2.clearHand();
      
      // For war: need 4 cards (3 face down + 1 face up)
      // Player1 war cards: 2, 3, 4 (face down), A (face up) - A wins
      game.player1.addCards([
        new Card('hearts', '2'),
        new Card('hearts', '3'), 
        new Card('hearts', '4'),
        new Card('hearts', 'A')
      ]);
      
      // Player2 war cards: 5, 6, 7 (face down), Q (face up) - Q loses to A
      game.player2.addCards([
        new Card('spades', '5'),
        new Card('spades', '6'),
        new Card('spades', '7'),
        new Card('spades', 'Q')
      ]);
      
      const result = game.handleWar([tieCard1, tieCard2]);
      
      expect(result.type).toBe('war_resolved');
      expect(result.winner).toBe('player1'); // A beats Q
      expect(result.cardsInPlay).toHaveLength(10); // 2 original + 8 war cards
      expect(game.player1.getCardCount()).toBe(10); // Won all cards
      expect(game.player2.getCardCount()).toBe(0);
    });

    it('should handle insufficient cards during war', () => {
      const tieCard1 = new Card('hearts', 'K');
      const tieCard2 = new Card('spades', 'K');
      
      game.player1.clearHand();
      game.player2.clearHand();
      
      // Player1 has enough cards
      game.player1.addCards([
        tieCard1,
        new Card('hearts', '2'),
        new Card('hearts', '3'),
        new Card('hearts', '4'),
        new Card('hearts', 'A')
      ]);
      
      // Player2 has insufficient cards (only 3 total)
      game.player2.addCards([
        tieCard2,
        new Card('spades', '5'),
        new Card('spades', '6')
      ]);
      
      const result = game.handleWar([tieCard1, tieCard2]);
      
      expect(result.type).toBe('war_insufficient_cards');
      expect(result.winner).toBe('player1');
      expect(result.gameEnded).toBe(true);
      expect(game.gameState).toBe('ended');
    });

    it('should handle multiple consecutive wars', () => {
      game.player1.clearHand();
      game.player2.clearHand();
      
      // Setup for multiple wars
      // First war: 2, 3, 4, K (face up - tie)
      // Second war: 5, 6, 7, A (face up - wins)
      game.player1.addCards([
        new Card('hearts', '2'),   // First war card 1
        new Card('hearts', '3'),   // First war card 2  
        new Card('hearts', '4'),   // First war card 3
        new Card('hearts', 'K'),   // First war face-up (tie)
        new Card('hearts', '5'),   // Second war card 1
        new Card('hearts', '6'),   // Second war card 2
        new Card('hearts', '7'),   // Second war card 3
        new Card('hearts', 'A')    // Second war face-up (wins)
      ]);
      
      // First war: 8, 9, 10, K (face up - tie)
      // Second war: J, Q, 2, 3 (face up - loses to A)
      game.player2.addCards([
        new Card('spades', '8'),   // First war card 1
        new Card('spades', '9'),   // First war card 2
        new Card('spades', '10'),  // First war card 3
        new Card('spades', 'K'),   // First war face-up (tie)
        new Card('spades', 'J'),   // Second war card 1
        new Card('spades', 'Q'),   // Second war card 2
        new Card('spades', '2'),   // Second war card 3
        new Card('spades', '3')    // Second war face-up (loses to A)
      ]);
      
      const initialCards = [new Card('hearts', 'K'), new Card('spades', 'K')];
      const result = game.handleWar(initialCards);
      
      expect(result.type).toBe('war_resolved');
      expect(result.winner).toBe('player1'); // A beats 3
      expect(game.player1.getCardCount()).toBe(18); // Won all cards (2 initial + 16 war cards)
      expect(game.player2.getCardCount()).toBe(0);
    });
  });

  describe('checkGameEnd', () => {
    beforeEach(() => {
      game.startNewGame();
    });

    it('should end game when player1 runs out of cards', () => {
      game.player1.clearHand(); // No cards left
      
      const result = game.checkGameEnd();
      
      expect(result.type).toBe('game_ended');
      expect(result.winner).toBe('player2');
      expect(result.gameEnded).toBe(true);
      expect(game.gameState).toBe('ended');
      expect(game.winner).toBe('player2');
    });

    it('should end game when player2 runs out of cards', () => {
      game.player2.clearHand(); // No cards left
      
      const result = game.checkGameEnd();
      
      expect(result.type).toBe('game_ended');
      expect(result.winner).toBe('player1');
      expect(result.gameEnded).toBe(true);
      expect(game.gameState).toBe('ended');
      expect(game.winner).toBe('player1');
    });

    it('should return null when both players have cards', () => {
      // Both players have cards (from startNewGame)
      const result = game.checkGameEnd();
      
      expect(result).toBe(null);
      expect(game.gameState).toBe('playing');
    });

    it('should include total rounds in game end result', () => {
      game.roundNumber = 15;
      game.player1.clearHand();
      
      const result = game.checkGameEnd();
      
      expect(result.totalRounds).toBe(15);
    });
  });

  describe('getGameState', () => {
    it('should return complete game state information', () => {
      game.startNewGame();
      game.roundNumber = 5;
      
      const state = game.getGameState();
      
      expect(state).toEqual({
        gameState: 'playing',
        player1: {
          name: 'Player',
          cardCount: 26,
          isHuman: true
        },
        player2: {
          name: 'Computer', 
          cardCount: 26,
          isHuman: false
        },
        roundNumber: 5,
        winner: null,
        currentRound: null
      });
    });
  });

  describe('Game State Helpers', () => {
    it('should correctly identify game in progress', () => {
      game.gameState = 'playing';
      expect(game.isGameInProgress()).toBe(true);
      
      game.gameState = 'war';
      expect(game.isGameInProgress()).toBe(true);
      
      game.gameState = 'waiting';
      expect(game.isGameInProgress()).toBe(false);
      
      game.gameState = 'ended';
      expect(game.isGameInProgress()).toBe(false);
    });

    it('should correctly identify ended game', () => {
      game.gameState = 'ended';
      expect(game.isGameEnded()).toBe(true);
      
      game.gameState = 'playing';
      expect(game.isGameEnded()).toBe(false);
      
      game.gameState = 'war';
      expect(game.isGameEnded()).toBe(false);
      
      game.gameState = 'waiting';
      expect(game.isGameEnded()).toBe(false);
    });
  });

  describe('Edge Cases', () => {
    it('should handle player running out of cards during normal play', () => {
      game.startNewGame();
      
      // Clear one player's hand to simulate running out
      game.player1.clearHand();
      
      const result = game.playRound();
      
      expect(result.type).toBe('game_ended');
      expect(result.winner).toBe('player2');
      expect(game.gameState).toBe('ended');
    });

    it('should handle war scenario with exact minimum cards', () => {
      const tieCard1 = new Card('hearts', 'K');
      const tieCard2 = new Card('spades', 'K');
      
      game.player1.clearHand();
      game.player2.clearHand();
      
      // Each player has exactly 4 cards for war (3 face down + 1 face up)
      game.player1.addCards([
        new Card('hearts', '2'),  // Face down 1
        new Card('hearts', '3'),  // Face down 2
        new Card('hearts', '4'),  // Face down 3
        new Card('hearts', 'A')   // Face up (wins)
      ]);
      
      game.player2.addCards([
        new Card('spades', '5'),  // Face down 1
        new Card('spades', '6'),  // Face down 2
        new Card('spades', '7'),  // Face down 3
        new Card('spades', 'Q')   // Face up (loses to A)
      ]);
      
      const result = game.handleWar([tieCard1, tieCard2]);
      
      expect(result.type).toBe('war_resolved');
      expect(result.winner).toBe('player1'); // A beats Q
      expect(game.player1.getCardCount()).toBe(10); // Won all 10 cards (2 initial + 8 war cards)
      expect(game.player2.getCardCount()).toBe(0);
    });
  });
});