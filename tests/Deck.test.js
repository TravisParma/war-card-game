import Deck from '../src/game/Deck.js';
import Card from '../src/game/Card.js';

describe('Deck', () => {
  let deck;

  beforeEach(() => {
    deck = new Deck();
  });

  describe('constructor', () => {
    it('should create a deck with 52 cards', () => {
      expect(deck.size()).toBe(52);
    });

    it('should create cards with all suits and ranks', () => {
      const cards = deck.getCards();
      const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
      const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
      
      // Check we have exactly 13 cards of each suit
      suits.forEach(suit => {
        const suitCards = cards.filter(card => card.suit === suit);
        expect(suitCards).toHaveLength(13);
      });

      // Check we have exactly 4 cards of each rank
      ranks.forEach(rank => {
        const rankCards = cards.filter(card => card.rank === rank);
        expect(rankCards).toHaveLength(4);
      });
    });
  });

  describe('createStandardDeck', () => {
    it('should create exactly 52 unique cards', () => {
      const cards = deck.createStandardDeck();
      expect(cards).toHaveLength(52);
      
      // Check uniqueness by creating a set of string representations
      const cardStrings = cards.map(card => `${card.suit}-${card.rank}`);
      const uniqueCards = new Set(cardStrings);
      expect(uniqueCards.size).toBe(52);
    });

    it('should create cards in expected order', () => {
      const cards = deck.createStandardDeck();
      
      // First 13 should be hearts A through K
      expect(cards[0].suit).toBe('hearts');
      expect(cards[0].rank).toBe('A');
      expect(cards[12].suit).toBe('hearts');
      expect(cards[12].rank).toBe('K');
      
      // Next 13 should be diamonds
      expect(cards[13].suit).toBe('diamonds');
      expect(cards[13].rank).toBe('A');
    });
  });

  describe('shuffle', () => {
    it('should return the same deck instance for chaining', () => {
      const result = deck.shuffle();
      expect(result).toBe(deck);
    });

    it('should maintain the same number of cards', () => {
      deck.shuffle();
      expect(deck.size()).toBe(52);
    });

    it('should change the order of cards', () => {
      const originalOrder = deck.getCards().map(card => `${card.suit}-${card.rank}`);
      deck.shuffle();
      const shuffledOrder = deck.getCards().map(card => `${card.suit}-${card.rank}`);
      
      // It's extremely unlikely that shuffle produces the same order
      expect(originalOrder).not.toEqual(shuffledOrder);
    });

    it('should produce different orders on multiple shuffles', () => {
      const deck1 = new Deck();
      const deck2 = new Deck();
      
      deck1.shuffle();
      deck2.shuffle();
      
      const order1 = deck1.getCards().map(card => `${card.suit}-${card.rank}`);
      const order2 = deck2.getCards().map(card => `${card.suit}-${card.rank}`);
      
      // Very unlikely to be the same
      expect(order1).not.toEqual(order2);
    });

    it('should still contain all original cards after shuffle', () => {
      const originalCards = deck.getCards().map(card => `${card.suit}-${card.rank}`).sort();
      deck.shuffle();
      const shuffledCards = deck.getCards().map(card => `${card.suit}-${card.rank}`).sort();
      
      expect(shuffledCards).toEqual(originalCards);
    });
  });

  describe('deal', () => {
    it('should deal the correct number of cards', () => {
      const dealtCards = deck.deal(5);
      expect(dealtCards).toHaveLength(5);
    });

    it('should remove dealt cards from the deck', () => {
      const originalSize = deck.size();
      deck.deal(5);
      expect(deck.size()).toBe(originalSize - 5);
    });

    it('should deal cards from the top of the deck', () => {
      const topCard = deck.peek();
      const dealtCards = deck.deal(1);
      expect(dealtCards[0]).toBe(topCard);
    });

    it('should throw error when trying to deal more cards than available', () => {
      expect(() => deck.deal(53)).toThrow('Cannot deal 53 cards. Only 52 cards remaining.');
    });

    it('should handle dealing all cards', () => {
      const allCards = deck.deal(52);
      expect(allCards).toHaveLength(52);
      expect(deck.isEmpty()).toBe(true);
    });

    it('should return cards in order they were dealt', () => {
      const cards = deck.getCards();
      const firstThree = [cards[0], cards[1], cards[2]];
      const dealtCards = deck.deal(3);
      
      expect(dealtCards).toEqual(firstThree);
    });
  });

  describe('dealOne', () => {
    it('should deal one card from the top', () => {
      const topCard = deck.peek();
      const dealtCard = deck.dealOne();
      expect(dealtCard).toBe(topCard);
    });

    it('should reduce deck size by one', () => {
      const originalSize = deck.size();
      deck.dealOne();
      expect(deck.size()).toBe(originalSize - 1);
    });

    it('should return null when deck is empty', () => {
      deck.deal(52); // Empty the deck
      const result = deck.dealOne();
      expect(result).toBeNull();
    });
  });

  describe('size', () => {
    it('should return 52 for a new deck', () => {
      expect(deck.size()).toBe(52);
    });

    it('should decrease as cards are dealt', () => {
      deck.deal(10);
      expect(deck.size()).toBe(42);
      
      deck.deal(20);
      expect(deck.size()).toBe(22);
    });
  });

  describe('isEmpty', () => {
    it('should return false for a new deck', () => {
      expect(deck.isEmpty()).toBe(false);
    });

    it('should return true when all cards are dealt', () => {
      deck.deal(52);
      expect(deck.isEmpty()).toBe(true);
    });

    it('should return false when some cards remain', () => {
      deck.deal(51);
      expect(deck.isEmpty()).toBe(false);
    });
  });

  describe('peek', () => {
    it('should return the top card without removing it', () => {
      const originalSize = deck.size();
      const topCard = deck.peek();
      
      expect(topCard).toBeInstanceOf(Card);
      expect(deck.size()).toBe(originalSize);
    });

    it('should return the same card on multiple peeks', () => {
      const firstPeek = deck.peek();
      const secondPeek = deck.peek();
      expect(firstPeek).toBe(secondPeek);
    });

    it('should return null when deck is empty', () => {
      deck.deal(52);
      expect(deck.peek()).toBeNull();
    });
  });

  describe('reset', () => {
    it('should restore deck to 52 cards', () => {
      deck.deal(30);
      deck.reset();
      expect(deck.size()).toBe(52);
    });

    it('should return the same deck instance for chaining', () => {
      const result = deck.reset();
      expect(result).toBe(deck);
    });

    it('should shuffle the deck after reset', () => {
      const originalOrder = deck.getCards().map(card => `${card.suit}-${card.rank}`);
      deck.reset();
      const resetOrder = deck.getCards().map(card => `${card.suit}-${card.rank}`);
      
      // Should be shuffled, so very unlikely to be the same order
      expect(originalOrder).not.toEqual(resetOrder);
    });
  });

  describe('getCards', () => {
    it('should return a copy of the cards array', () => {
      const cards = deck.getCards();
      const originalCards = deck.cards;
      
      expect(cards).toEqual(originalCards);
      expect(cards).not.toBe(originalCards); // Different array reference
    });

    it('should not affect the original deck when modified', () => {
      const cards = deck.getCards();
      cards.pop(); // Remove a card from the copy
      
      expect(deck.size()).toBe(52); // Original deck unchanged
    });
  });

  describe('Fisher-Yates shuffle algorithm verification', () => {
    it('should produce roughly uniform distribution', () => {
      // Test that shuffle produces reasonably uniform distribution
      // by tracking first card positions across many shuffles
      const positionCounts = new Array(52).fill(0);
      const iterations = 1000;
      
      for (let i = 0; i < iterations; i++) {
        const testDeck = new Deck();
        const firstCard = testDeck.getCards()[0];
        const cardIndex = testDeck.getCards().findIndex(card => 
          card.suit === firstCard.suit && card.rank === firstCard.rank
        );
        
        testDeck.shuffle();
        const newPosition = testDeck.getCards().findIndex(card => 
          card.suit === firstCard.suit && card.rank === firstCard.rank
        );
        
        positionCounts[newPosition]++;
      }
      
      // Each position should have roughly iterations/52 occurrences
      // Allow for some variance (within 75% of expected for statistical variation)
      const expected = iterations / 52;
      const tolerance = expected * 0.75;
      
      positionCounts.forEach(count => {
        expect(count).toBeGreaterThan(expected - tolerance);
        expect(count).toBeLessThan(expected + tolerance);
      });
    });
  });
});