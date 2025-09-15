/**
 * Represents a player in the War card game
 */
class Player {
  /**
   * Creates a new Player instance
   * @param {string} name - The name of the player
   * @param {boolean} isHuman - Whether this player is human (default: false)
   */
  constructor(name, isHuman = false) {
    this.name = name;
    this.isHuman = isHuman;
    this.hand = []; // Array to store player's cards
  }

  /**
   * Adds cards to the bottom of the player's hand
   * @param {Card|Card[]} cards - Single card or array of cards to add
   */
  addCards(cards) {
    if (!cards) {
      return;
    }

    // Handle both single card and array of cards
    const cardsToAdd = Array.isArray(cards) ? cards : [cards];
    
    // Add cards to the bottom of the hand (end of array)
    this.hand.push(...cardsToAdd);
  }

  /**
   * Plays (removes and returns) the top card from the player's hand
   * @returns {Card|null} The top card, or null if hand is empty
   */
  playCard() {
    if (this.hand.length === 0) {
      return null;
    }
    
    // Remove and return the first card (top of hand)
    return this.hand.shift();
  }

  /**
   * Checks if the player has any cards remaining
   * @returns {boolean} True if player has cards, false otherwise
   */
  hasCards() {
    return this.hand.length > 0;
  }

  /**
   * Checks if the player has enough cards to participate in a war
   * War requires at least 4 cards (3 face down + 1 face up)
   * @returns {boolean} True if player can participate in war, false otherwise
   */
  canWar() {
    return this.hand.length >= 4;
  }

  /**
   * Gets the number of cards in the player's hand
   * @returns {number} Number of cards in hand
   */
  getCardCount() {
    return this.hand.length;
  }

  /**
   * Peeks at the top card without removing it
   * @returns {Card|null} The top card, or null if hand is empty
   */
  peekTopCard() {
    if (this.hand.length === 0) {
      return null;
    }
    return this.hand[0];
  }

  /**
   * Clears all cards from the player's hand
   */
  clearHand() {
    this.hand = [];
  }

  /**
   * Returns a string representation of the player
   * @returns {string} String representation with name and card count
   */
  toString() {
    return `${this.name} (${this.hand.length} cards)`;
  }
}

export default Player;