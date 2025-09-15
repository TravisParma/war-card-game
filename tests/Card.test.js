import Card from '../src/game/Card.js';

describe('Card', () => {
  describe('constructor', () => {
    it('should create a card with correct suit and rank', () => {
      const card = new Card('hearts', 'A');
      expect(card.suit).toBe('hearts');
      expect(card.rank).toBe('A');
    });

    it('should calculate value correctly on construction', () => {
      const aceCard = new Card('spades', 'A');
      expect(aceCard.value).toBe(14);
    });
  });

  describe('calculateValue', () => {
    it('should return 14 for Ace', () => {
      const card = new Card('hearts', 'A');
      expect(card.value).toBe(14);
    });

    it('should return 13 for King', () => {
      const card = new Card('diamonds', 'K');
      expect(card.value).toBe(13);
    });

    it('should return 12 for Queen', () => {
      const card = new Card('clubs', 'Q');
      expect(card.value).toBe(12);
    });

    it('should return 11 for Jack', () => {
      const card = new Card('spades', 'J');
      expect(card.value).toBe(11);
    });

    it('should return face value for number cards', () => {
      const card2 = new Card('hearts', '2');
      const card5 = new Card('diamonds', '5');
      const card10 = new Card('clubs', '10');
      
      expect(card2.value).toBe(2);
      expect(card5.value).toBe(5);
      expect(card10.value).toBe(10);
    });

    it('should handle all number cards correctly', () => {
      const numberRanks = ['2', '3', '4', '5', '6', '7', '8', '9', '10'];
      
      numberRanks.forEach(rank => {
        const card = new Card('hearts', rank);
        expect(card.value).toBe(parseInt(rank, 10));
      });
    });
  });

  describe('compareTo', () => {
    it('should return 1 when this card is higher', () => {
      const aceCard = new Card('hearts', 'A');
      const kingCard = new Card('spades', 'K');
      
      expect(aceCard.compareTo(kingCard)).toBe(1);
    });

    it('should return -1 when this card is lower', () => {
      const twoCard = new Card('hearts', '2');
      const aceCard = new Card('spades', 'A');
      
      expect(twoCard.compareTo(aceCard)).toBe(-1);
    });

    it('should return 0 when cards are equal', () => {
      const aceHearts = new Card('hearts', 'A');
      const aceSpades = new Card('spades', 'A');
      
      expect(aceHearts.compareTo(aceSpades)).toBe(0);
    });
  });

  describe('isHigherThan', () => {
    it('should return true when this card is higher', () => {
      const kingCard = new Card('hearts', 'K');
      const queenCard = new Card('spades', 'Q');
      
      expect(kingCard.isHigherThan(queenCard)).toBe(true);
    });

    it('should return false when this card is lower', () => {
      const jackCard = new Card('hearts', 'J');
      const aceCard = new Card('spades', 'A');
      
      expect(jackCard.isHigherThan(aceCard)).toBe(false);
    });

    it('should return false when cards are equal', () => {
      const kingHearts = new Card('hearts', 'K');
      const kingSpades = new Card('spades', 'K');
      
      expect(kingHearts.isHigherThan(kingSpades)).toBe(false);
    });
  });

  describe('isEqualTo', () => {
    it('should return true when cards have same value', () => {
      const aceHearts = new Card('hearts', 'A');
      const aceClubs = new Card('clubs', 'A');
      
      expect(aceHearts.isEqualTo(aceClubs)).toBe(true);
    });

    it('should return false when cards have different values', () => {
      const aceCard = new Card('hearts', 'A');
      const kingCard = new Card('spades', 'K');
      
      expect(aceCard.isEqualTo(kingCard)).toBe(false);
    });
  });

  describe('toString', () => {
    it('should return correct string for face cards', () => {
      const aceHearts = new Card('hearts', 'A');
      const kingDiamonds = new Card('diamonds', 'K');
      const queenClubs = new Card('clubs', 'Q');
      const jackSpades = new Card('spades', 'J');
      
      expect(aceHearts.toString()).toBe('Ace of Hearts');
      expect(kingDiamonds.toString()).toBe('King of Diamonds');
      expect(queenClubs.toString()).toBe('Queen of Clubs');
      expect(jackSpades.toString()).toBe('Jack of Spades');
    });

    it('should return correct string for number cards', () => {
      const twoHearts = new Card('hearts', '2');
      const tenSpades = new Card('spades', '10');
      
      expect(twoHearts.toString()).toBe('2 of Hearts');
      expect(tenSpades.toString()).toBe('10 of Spades');
    });

    it('should handle all suits correctly', () => {
      const heartsCard = new Card('hearts', 'A');
      const diamondsCard = new Card('diamonds', 'A');
      const clubsCard = new Card('clubs', 'A');
      const spadesCard = new Card('spades', 'A');
      
      expect(heartsCard.toString()).toBe('Ace of Hearts');
      expect(diamondsCard.toString()).toBe('Ace of Diamonds');
      expect(clubsCard.toString()).toBe('Ace of Clubs');
      expect(spadesCard.toString()).toBe('Ace of Spades');
    });
  });
});