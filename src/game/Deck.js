import Card from './Card.js';

/**
 * Represents a deck of playing cards
 */
class Deck {
  /**
   * Creates a new Deck instance with a standard 52-card deck
   */
  constructor() {
    this.cards = this.createStandardDeck();
  }

  /**
   * Creates a standard 52-card deck
   * @returns {Card[]} Array of 52 cards
   */
  createStandardDeck() {
    const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
    const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const deck = [];

    for (const suit of suits) {
      for (const rank of ranks) {
        deck.push(new Card(suit, rank));
      }
    }

    return deck;
  }

  /**
   * Shuffles the deck using Fisher-Yates algorithm
   * @returns {Deck} Returns this deck for method chaining
   */
  shuffle() {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
    return this;
  }

  /**
   * Deals a specified number of cards from the top of the deck
   * @param {number} numCards - Number of cards to deal
   * @returns {Card[]} Array of dealt cards
   * @throws {Error} If trying to deal more cards than available
   */
  deal(numCards) {
    if (numCards > this.cards.length) {
      throw new Error(`Cannot deal ${numCards} cards. Only ${this.cards.length} cards remaining.`);
    }
    
    return this.cards.splice(0, numCards);
  }

  /**
   * Deals one card from the top of the deck
   * @returns {Card|null} The dealt card or null if deck is empty
   */
  dealOne() {
    return this.cards.length > 0 ? this.cards.shift() : null;
  }

  /**
   * Returns the number of cards remaining in the deck
   * @returns {number} Number of cards in deck
   */
  size() {
    return this.cards.length;
  }

  /**
   * Checks if the deck is empty
   * @returns {boolean} True if deck has no cards
   */
  isEmpty() {
    return this.cards.length === 0;
  }

  /**
   * Peeks at the top card without removing it
   * @returns {Card|null} The top card or null if deck is empty
   */
  peek() {
    return this.cards.length > 0 ? this.cards[0] : null;
  }

  /**
   * Resets the deck to a full 52-card deck and shuffles it
   * @returns {Deck} Returns this deck for method chaining
   */
  reset() {
    this.cards = this.createStandardDeck();
    return this.shuffle();
  }

  /**
   * Returns a copy of the current cards array
   * @returns {Card[]} Copy of the cards array
   */
  getCards() {
    return [...this.cards];
  }
}

export default Deck;