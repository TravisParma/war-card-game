/**
 * Represents a playing card with suit, rank, and value
 */
class Card {
  /**
   * Creates a new Card instance
   * @param {string} suit - The suit of the card ('hearts', 'diamonds', 'clubs', 'spades')
   * @param {string} rank - The rank of the card ('A', '2', '3', ..., 'K')
   */
  constructor(suit, rank) {
    this.suit = suit;
    this.rank = rank;
    this.value = this.calculateValue(rank);
  }

  /**
   * Calculates the numeric value of a card for comparison
   * In War: Ace = 14, King = 13, Queen = 12, Jack = 11, numbers = face value
   * @param {string} rank - The rank of the card
   * @returns {number} The numeric value for comparison
   */
  calculateValue(rank) {
    switch (rank) {
      case 'A':
        return 14;
      case 'K':
        return 13;
      case 'Q':
        return 12;
      case 'J':
        return 11;
      default:
        return parseInt(rank, 10);
    }
  }

  /**
   * Compares this card with another card
   * @param {Card} otherCard - The card to compare against
   * @returns {number} 1 if this card is higher, -1 if lower, 0 if equal
   */
  compareTo(otherCard) {
    if (this.value > otherCard.value) return 1;
    if (this.value < otherCard.value) return -1;
    return 0;
  }

  /**
   * Checks if this card is higher than another card
   * @param {Card} otherCard - The card to compare against
   * @returns {boolean} True if this card is higher
   */
  isHigherThan(otherCard) {
    return this.value > otherCard.value;
  }

  /**
   * Checks if this card is equal to another card
   * @param {Card} otherCard - The card to compare against
   * @returns {boolean} True if cards have equal value
   */
  isEqualTo(otherCard) {
    return this.value === otherCard.value;
  }

  /**
   * Returns a string representation of the card
   * @returns {string} String representation like "Ace of Hearts"
   */
  toString() {
    const rankNames = {
      'A': 'Ace',
      'K': 'King',
      'Q': 'Queen',
      'J': 'Jack'
    };
    
    const suitNames = {
      'hearts': 'Hearts',
      'diamonds': 'Diamonds',
      'clubs': 'Clubs',
      'spades': 'Spades'
    };

    const rankName = rankNames[this.rank] || this.rank;
    const suitName = suitNames[this.suit] || this.suit;
    
    return `${rankName} of ${suitName}`;
  }
}

export default Card;