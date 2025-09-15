import { describe, it, expect, beforeEach } from 'vitest';
import Player from '../src/game/Player.js';
import Card from '../src/game/Card.js';

describe('Player', () => {
  let player;
  let humanPlayer;
  let testCards;

  beforeEach(() => {
    player = new Player('Computer');
    humanPlayer = new Player('Human Player', true);
    
    // Create test cards for various scenarios
    testCards = [
      new Card('hearts', 'A'),    // Ace of Hearts (value 14)
      new Card('spades', 'K'),    // King of Spades (value 13)
      new Card('diamonds', 'Q'),  // Queen of Diamonds (value 12)
      new Card('clubs', 'J'),     // Jack of Clubs (value 11)
      new Card('hearts', '10'),   // 10 of Hearts (value 10)
      new Card('spades', '9'),    // 9 of Spades (value 9)
      new Card('diamonds', '8'),  // 8 of Diamonds (value 8)
      new Card('clubs', '7'),     // 7 of Clubs (value 7)
      new Card('hearts', '6'),    // 6 of Hearts (value 6)
      new Card('spades', '5')     // 5 of Spades (value 5)
    ];
  });

  describe('Constructor', () => {
    it('should create a player with name and default isHuman false', () => {
      const player = new Player('Test Player');
      
      expect(player.name).toBe('Test Player');
      expect(player.isHuman).toBe(false);
      expect(player.hand).toEqual([]);
    });

    it('should create a human player when isHuman is true', () => {
      const player = new Player('Human', true);
      
      expect(player.name).toBe('Human');
      expect(player.isHuman).toBe(true);
      expect(player.hand).toEqual([]);
    });

    it('should initialize with empty hand', () => {
      expect(player.getCardCount()).toBe(0);
      expect(player.hasCards()).toBe(false);
    });
  });

  describe('addCards', () => {
    it('should add a single card to the bottom of hand', () => {
      const card = testCards[0];
      player.addCards(card);
      
      expect(player.getCardCount()).toBe(1);
      expect(player.hand[0]).toBe(card);
    });

    it('should add multiple cards to the bottom of hand', () => {
      const cardsToAdd = [testCards[0], testCards[1], testCards[2]];
      player.addCards(cardsToAdd);
      
      expect(player.getCardCount()).toBe(3);
      expect(player.hand[0]).toBe(testCards[0]);
      expect(player.hand[1]).toBe(testCards[1]);
      expect(player.hand[2]).toBe(testCards[2]);
    });

    it('should maintain card order when adding to existing hand', () => {
      // Add first card
      player.addCards(testCards[0]);
      
      // Add more cards
      player.addCards([testCards[1], testCards[2]]);
      
      expect(player.getCardCount()).toBe(3);
      expect(player.hand[0]).toBe(testCards[0]); // First card stays at top
      expect(player.hand[1]).toBe(testCards[1]); // New cards go to bottom
      expect(player.hand[2]).toBe(testCards[2]);
    });

    it('should handle null or undefined cards gracefully', () => {
      player.addCards(null);
      expect(player.getCardCount()).toBe(0);
      
      player.addCards(undefined);
      expect(player.getCardCount()).toBe(0);
    });

    it('should handle empty array', () => {
      player.addCards([]);
      expect(player.getCardCount()).toBe(0);
    });
  });

  describe('playCard', () => {
    it('should return and remove the top card from hand', () => {
      player.addCards([testCards[0], testCards[1], testCards[2]]);
      
      const playedCard = player.playCard();
      
      expect(playedCard).toBe(testCards[0]); // Top card
      expect(player.getCardCount()).toBe(2); // One less card
      expect(player.hand[0]).toBe(testCards[1]); // Next card is now on top
    });

    it('should return null when hand is empty', () => {
      const playedCard = player.playCard();
      
      expect(playedCard).toBeNull();
      expect(player.getCardCount()).toBe(0);
    });

    it('should maintain proper order when playing multiple cards', () => {
      player.addCards([testCards[0], testCards[1], testCards[2]]);
      
      const firstCard = player.playCard();
      const secondCard = player.playCard();
      
      expect(firstCard).toBe(testCards[0]);
      expect(secondCard).toBe(testCards[1]);
      expect(player.getCardCount()).toBe(1);
      expect(player.hand[0]).toBe(testCards[2]);
    });
  });

  describe('hasCards', () => {
    it('should return false when hand is empty', () => {
      expect(player.hasCards()).toBe(false);
    });

    it('should return true when hand has cards', () => {
      player.addCards(testCards[0]);
      expect(player.hasCards()).toBe(true);
    });

    it('should return false after all cards are played', () => {
      player.addCards(testCards[0]);
      player.playCard();
      expect(player.hasCards()).toBe(false);
    });
  });

  describe('canWar', () => {
    it('should return false when player has fewer than 4 cards', () => {
      // Test with 0, 1, 2, 3 cards
      expect(player.canWar()).toBe(false); // 0 cards
      
      player.addCards(testCards[0]);
      expect(player.canWar()).toBe(false); // 1 card
      
      player.addCards(testCards[1]);
      expect(player.canWar()).toBe(false); // 2 cards
      
      player.addCards(testCards[2]);
      expect(player.canWar()).toBe(false); // 3 cards
    });

    it('should return true when player has exactly 4 cards', () => {
      player.addCards([testCards[0], testCards[1], testCards[2], testCards[3]]);
      expect(player.canWar()).toBe(true);
    });

    it('should return true when player has more than 4 cards', () => {
      player.addCards(testCards.slice(0, 6)); // 6 cards
      expect(player.canWar()).toBe(true);
    });

    it('should return false after playing cards reduces hand below 4', () => {
      player.addCards(testCards.slice(0, 5)); // 5 cards
      expect(player.canWar()).toBe(true);
      
      player.playCard(); // Now 4 cards
      expect(player.canWar()).toBe(true);
      
      player.playCard(); // Now 3 cards
      expect(player.canWar()).toBe(false);
    });
  });

  describe('getCardCount', () => {
    it('should return 0 for empty hand', () => {
      expect(player.getCardCount()).toBe(0);
    });

    it('should return correct count after adding cards', () => {
      player.addCards(testCards.slice(0, 3));
      expect(player.getCardCount()).toBe(3);
    });

    it('should return correct count after playing cards', () => {
      player.addCards(testCards.slice(0, 5));
      player.playCard();
      player.playCard();
      expect(player.getCardCount()).toBe(3);
    });
  });

  describe('peekTopCard', () => {
    it('should return null when hand is empty', () => {
      expect(player.peekTopCard()).toBeNull();
    });

    it('should return top card without removing it', () => {
      player.addCards([testCards[0], testCards[1]]);
      
      const topCard = player.peekTopCard();
      
      expect(topCard).toBe(testCards[0]);
      expect(player.getCardCount()).toBe(2); // Card count unchanged
      expect(player.hand[0]).toBe(testCards[0]); // Card still in hand
    });
  });

  describe('clearHand', () => {
    it('should remove all cards from hand', () => {
      player.addCards(testCards.slice(0, 5));
      expect(player.getCardCount()).toBe(5);
      
      player.clearHand();
      
      expect(player.getCardCount()).toBe(0);
      expect(player.hasCards()).toBe(false);
      expect(player.canWar()).toBe(false);
    });

    it('should work on already empty hand', () => {
      player.clearHand();
      expect(player.getCardCount()).toBe(0);
    });
  });

  describe('toString', () => {
    it('should return player name and card count', () => {
      expect(player.toString()).toBe('Computer (0 cards)');
      
      player.addCards(testCards.slice(0, 3));
      expect(player.toString()).toBe('Computer (3 cards)');
    });

    it('should work for human players', () => {
      humanPlayer.addCards(testCards.slice(0, 2));
      expect(humanPlayer.toString()).toBe('Human Player (2 cards)');
    });
  });

  describe('Edge Cases and War Scenarios', () => {
    it('should handle war scenario with exactly 4 cards', () => {
      // Player has exactly 4 cards - minimum for war
      player.addCards(testCards.slice(0, 4));
      
      expect(player.canWar()).toBe(true);
      expect(player.getCardCount()).toBe(4);
      
      // After playing 4 cards in war, player should have no cards left
      for (let i = 0; i < 4; i++) {
        player.playCard();
      }
      
      expect(player.hasCards()).toBe(false);
      expect(player.canWar()).toBe(false);
    });

    it('should handle multiple war scenarios', () => {
      // Player has enough cards for multiple wars
      player.addCards(testCards); // 10 cards
      
      expect(player.canWar()).toBe(true);
      
      // Simulate first war (4 cards)
      for (let i = 0; i < 4; i++) {
        player.playCard();
      }
      
      expect(player.getCardCount()).toBe(6);
      expect(player.canWar()).toBe(true); // Still can war
      
      // Simulate second war (4 more cards)
      for (let i = 0; i < 4; i++) {
        player.playCard();
      }
      
      expect(player.getCardCount()).toBe(2);
      expect(player.canWar()).toBe(false); // Can't war anymore
    });

    it('should maintain card order through complex operations', () => {
      // Add initial cards
      player.addCards([testCards[0], testCards[1]]);
      
      // Play one card
      const playedCard = player.playCard();
      expect(playedCard).toBe(testCards[0]);
      
      // Add more cards (should go to bottom)
      player.addCards([testCards[2], testCards[3]]);
      
      // Verify order: testCards[1] (original), testCards[2], testCards[3] (new)
      expect(player.hand[0]).toBe(testCards[1]);
      expect(player.hand[1]).toBe(testCards[2]);
      expect(player.hand[2]).toBe(testCards[3]);
    });

    it('should handle rapid card additions and removals', () => {
      // Simulate rapid game play
      for (let i = 0; i < 5; i++) {
        player.addCards(testCards[i]);
        expect(player.getCardCount()).toBe(i + 1);
      }
      
      for (let i = 0; i < 3; i++) {
        const card = player.playCard();
        expect(card).toBe(testCards[i]);
        expect(player.getCardCount()).toBe(5 - i - 1);
      }
      
      expect(player.getCardCount()).toBe(2);
      expect(player.hasCards()).toBe(true);
      expect(player.canWar()).toBe(false);
    });
  });
});