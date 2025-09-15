import Deck from './Deck.js';
import Player from './Player.js';
import ErrorHandler from '../utils/ErrorHandler.js';

/**
 * Represents a War card game with two players
 */
class WarGame {
  /**
   * Creates a new WarGame instance
   */
  constructor() {
    this.player1 = new Player('Player', true);
    this.player2 = new Player('Computer', false);
    this.gameState = 'waiting'; // 'waiting', 'playing', 'war', 'ended'
    this.currentRound = null;
    this.deck = null;
    this.winner = null;
    this.roundNumber = 0;
  }

  /**
   * Starts a new game by shuffling deck and dealing cards
   * @returns {Object} Initial game state
   */
  startNewGame() {
    try {
      // Reset game state
      this.winner = null;
      this.roundNumber = 0;
      this.currentRound = null;
      
      // Clear player hands
      this.player1.clearHand();
      this.player2.clearHand();
      
      // Create and shuffle new deck
      this.deck = new Deck();
      this.deck.shuffle();
      
      // Validate deck has correct number of cards
      if (this.deck.size() !== 52) {
        throw new Error(`Invalid deck size: ${this.deck.size()} cards instead of 52`);
      }
      
      // Deal 26 cards to each player
      const player1Cards = this.deck.deal(26);
      const player2Cards = this.deck.deal(26);
      
      // Validate card dealing
      if (player1Cards.length !== 26 || player2Cards.length !== 26) {
        throw new Error(`Card dealing failed: P1=${player1Cards.length}, P2=${player2Cards.length}`);
      }
      
      this.player1.addCards(player1Cards);
      this.player2.addCards(player2Cards);
      
      // Validate final state
      if (this.player1.getCardCount() !== 26 || this.player2.getCardCount() !== 26) {
        throw new Error(`Card count mismatch after dealing: P1=${this.player1.getCardCount()}, P2=${this.player2.getCardCount()}`);
      }
      
      // Set game state to playing (transition from 'waiting' to 'playing')
      this.gameState = 'playing';
      
      return this.getGameState();
      
    } catch (error) {
      const errorResult = ErrorHandler.handleGameError(error, {
        action: 'startNewGame',
        gameState: this.gameState,
        player1Count: this.player1?.getCardCount() || 0,
        player2Count: this.player2?.getCardCount() || 0
      });
      
      // Attempt recovery by resetting everything
      this.gameState = 'waiting';
      this.winner = null;
      this.roundNumber = 0;
      this.currentRound = null;
      
      throw new Error(errorResult.userMessage);
    }
  }

  /**
   * Plays one round of the game
   * @returns {Object} Round result with cards played and winner
   */
  playRound() {
    try {
      // Validate game state
      if (this.gameState !== 'playing') {
        throw new Error('Cannot play round. Game is not in playing state.');
      }

      // Check if either player is out of cards
      if (!this.player1.hasCards() || !this.player2.hasCards()) {
        return this.checkGameEnd();
      }

      // Validate players have cards before playing
      const p1Count = this.player1.getCardCount();
      const p2Count = this.player2.getCardCount();
      
      if (p1Count === 0 || p2Count === 0) {
        return this.checkGameEnd();
      }

      this.roundNumber++;
      
      // Both players play a card
      const player1Card = this.player1.playCard();
      const player2Card = this.player2.playCard();
      
      // Validate cards were successfully played
      if (!player1Card || !player2Card) {
        const errorResult = ErrorHandler.handleEdgeCase('cards_not_played', {
          player1Card: !!player1Card,
          player2Card: !!player2Card,
          p1Count: this.player1.getCardCount(),
          p2Count: this.player2.getCardCount()
        });
        
        return this.checkGameEnd();
      }

      // Validate card objects
      if (!player1Card.value || !player2Card.value) {
        throw new Error(`Invalid card objects: P1 value=${player1Card.value}, P2 value=${player2Card.value}`);
      }

      this.currentRound = {
        roundNumber: this.roundNumber,
        player1Card,
        player2Card,
        cardsInPlay: [player1Card, player2Card],
        winner: null,
        isWar: false
      };

      // Compare cards
      const comparison = player1Card.compareTo(player2Card);
      
      if (comparison > 0) {
        // Player 1 wins
        this.currentRound.winner = 'player1';
        this.player1.addCards([player1Card, player2Card]);
      } else if (comparison < 0) {
        // Player 2 wins
        this.currentRound.winner = 'player2';
        this.player2.addCards([player1Card, player2Card]);
      } else {
        // Tie - initiate war
        this.currentRound.isWar = true;
        this.currentRound.player1Card = player1Card;
        this.currentRound.player2Card = player2Card;
        return this.handleWar([player1Card, player2Card]);
      }

      // Validate card counts after round
      const newP1Count = this.player1.getCardCount();
      const newP2Count = this.player2.getCardCount();
      
      if (newP1Count + newP2Count !== p1Count + p2Count) {
        ErrorHandler.handleEdgeCase('card_count_mismatch', {
          before: { p1: p1Count, p2: p2Count, total: p1Count + p2Count },
          after: { p1: newP1Count, p2: newP2Count, total: newP1Count + newP2Count },
          round: this.roundNumber
        });
      }

      // Check if game has ended
      const gameEndResult = this.checkGameEnd();
      if (gameEndResult) {
        return gameEndResult;
      }

      return this.currentRound;
      
    } catch (error) {
      const errorResult = ErrorHandler.handleGameError(error, {
        action: 'playRound',
        gameState: this.gameState,
        roundNumber: this.roundNumber,
        player1Count: this.player1?.getCardCount() || 0,
        player2Count: this.player2?.getCardCount() || 0
      });
      
      // Attempt to recover by checking game end
      if (error.message.includes('not in playing state')) {
        return this.checkGameEnd();
      }
      
      throw new Error(errorResult.userMessage);
    }
  }

  /**
   * Handles war scenario when cards are tied
   * @param {Card[]} cardsInPlay - Cards already in play from the tie
   * @returns {Object} War result with all cards and final winner
   */
  handleWar(cardsInPlay = []) {
    try {
      this.gameState = 'war';
      
      // Check if both players can participate in war (need at least 4 cards)
      if (!this.player1.canWar() || !this.player2.canWar()) {
        const edgeCaseResult = ErrorHandler.handleEdgeCase('insufficient_war_cards', {
          player1CanWar: this.player1.canWar(),
          player2CanWar: this.player2.canWar(),
          player1Count: this.player1.getCardCount(),
          player2Count: this.player2.getCardCount(),
          cardsInPlay: cardsInPlay.length
        });
        
        // Determine winner based on who has more cards or who can war
        if (this.player1.getCardCount() > this.player2.getCardCount()) {
          this.winner = 'player1';
        } else if (this.player2.getCardCount() > this.player1.getCardCount()) {
          this.winner = 'player2';
        } else {
          // Equal cards - player who can't war loses
          if (!this.player1.canWar()) {
            this.winner = 'player2';
          } else {
            this.winner = 'player1';
          }
        }
        
        this.gameState = 'ended';
        return {
          type: 'war_insufficient_cards',
          winner: this.winner,
          cardsInPlay,
          gameEnded: true,
          reason: edgeCaseResult.userMessage
        };
      }

      // Track war depth for multiple consecutive wars
      const warDepth = (cardsInPlay.length / 2) || 1;
      if (warDepth > 3) {
        ErrorHandler.handleEdgeCase('multiple_consecutive_wars', {
          warCount: warDepth,
          cardsInPlay: cardsInPlay.length,
          totalCards: this.player1.getCardCount() + this.player2.getCardCount() + cardsInPlay.length
        });
      }

      // Each player puts down 3 cards face down and 1 face up
      const player1WarCards = [];
      const player2WarCards = [];
      
      // Add 3 face-down cards for each player
      for (let i = 0; i < 3; i++) {
        const p1Card = this.player1.playCard();
        const p2Card = this.player2.playCard();
        
        // Validate cards were played successfully
        if (!p1Card || !p2Card) {
          const errorResult = ErrorHandler.handleEdgeCase('insufficient_war_cards', {
            stage: 'face_down_cards',
            iteration: i,
            player1Card: !!p1Card,
            player2Card: !!p2Card,
            player1Count: this.player1.getCardCount(),
            player2Count: this.player2.getCardCount()
          });
          
          this.winner = p1Card ? 'player1' : 'player2';
          this.gameState = 'ended';
          return {
            type: 'war_insufficient_cards',
            winner: this.winner,
            cardsInPlay: [...cardsInPlay, ...player1WarCards, ...player2WarCards],
            gameEnded: true,
            reason: errorResult.userMessage
          };
        }
        
        player1WarCards.push(p1Card);
        player2WarCards.push(p2Card);
      }
      
      // Add the face-up cards
      const player1FaceUp = this.player1.playCard();
      const player2FaceUp = this.player2.playCard();
      
      if (!player1FaceUp || !player2FaceUp) {
        const errorResult = ErrorHandler.handleEdgeCase('insufficient_war_cards', {
          stage: 'face_up_cards',
          player1Card: !!player1FaceUp,
          player2Card: !!player2FaceUp,
          player1Count: this.player1.getCardCount(),
          player2Count: this.player2.getCardCount()
        });
        
        this.winner = player1FaceUp ? 'player1' : 'player2';
        this.gameState = 'ended';
        return {
          type: 'war_insufficient_cards',
          winner: this.winner,
          cardsInPlay: [...cardsInPlay, ...player1WarCards, ...player2WarCards],
          gameEnded: true,
          reason: errorResult.userMessage
        };
      }
      
      // Validate face-up cards
      if (!player1FaceUp.value || !player2FaceUp.value) {
        throw new Error(`Invalid face-up war cards: P1 value=${player1FaceUp.value}, P2 value=${player2FaceUp.value}`);
      }
      
      player1WarCards.push(player1FaceUp);
      player2WarCards.push(player2FaceUp);
      
      // All cards now in play
      const allCardsInPlay = [...cardsInPlay, ...player1WarCards, ...player2WarCards];
      
      // Validate total card count
      const expectedTotal = this.player1.getCardCount() + this.player2.getCardCount() + allCardsInPlay.length;
      if (expectedTotal > 52) {
        throw new Error(`Card count exceeds deck size: ${expectedTotal} > 52`);
      }
      
      // Compare the face-up cards
      const comparison = player1FaceUp.compareTo(player2FaceUp);
      
      if (comparison > 0) {
        // Player 1 wins the war
        this.player1.addCards(allCardsInPlay);
        this.gameState = 'playing';
        
        return {
          type: 'war_resolved',
          winner: 'player1',
          player1FaceUp,
          player2FaceUp,
          cardsInPlay: allCardsInPlay,
          cardsWon: allCardsInPlay.length
        };
      } else if (comparison < 0) {
        // Player 2 wins the war
        this.player2.addCards(allCardsInPlay);
        this.gameState = 'playing';
        
        return {
          type: 'war_resolved',
          winner: 'player2',
          player1FaceUp,
          player2FaceUp,
          cardsInPlay: allCardsInPlay,
          cardsWon: allCardsInPlay.length
        };
      } else {
        // Another tie - recursive war
        ErrorHandler.handleEdgeCase('multiple_consecutive_wars', {
          warCount: warDepth + 1,
          cardsInPlay: allCardsInPlay.length,
          recursiveWar: true
        });
        
        return this.handleWar(allCardsInPlay);
      }
      
    } catch (error) {
      const errorResult = ErrorHandler.handleGameError(error, {
        action: 'handleWar',
        gameState: this.gameState,
        cardsInPlay: cardsInPlay.length,
        player1Count: this.player1?.getCardCount() || 0,
        player2Count: this.player2?.getCardCount() || 0
      });
      
      // Force game end on war error
      this.gameState = 'ended';
      this.winner = this.player1.getCardCount() > this.player2.getCardCount() ? 'player1' : 'player2';
      
      return {
        type: 'war_error',
        winner: this.winner,
        cardsInPlay,
        gameEnded: true,
        error: errorResult.userMessage
      };
    }
  }

  /**
   * Checks if the game has ended and determines the winner
   * @returns {Object|null} Game end result or null if game continues
   */
  checkGameEnd() {
    // Check if either player is out of cards
    if (!this.player1.hasCards()) {
      this.winner = 'player2';
      this.gameState = 'ended';
      return {
        type: 'game_ended',
        winner: 'player2',
        reason: 'Player ran out of cards',
        totalRounds: this.roundNumber,
        gameEnded: true
      };
    }
    
    if (!this.player2.hasCards()) {
      this.winner = 'player1';
      this.gameState = 'ended';
      return {
        type: 'game_ended',
        winner: 'player1',
        reason: 'Computer ran out of cards',
        totalRounds: this.roundNumber,
        gameEnded: true
      };
    }
    
    return null; // Game continues
  }

  /**
   * Gets the current game state
   * @returns {Object} Current game state information
   */
  getGameState() {
    return {
      gameState: this.gameState,
      player1: {
        name: this.player1.name,
        cardCount: this.player1.getCardCount(),
        isHuman: this.player1.isHuman
      },
      player2: {
        name: this.player2.name,
        cardCount: this.player2.getCardCount(),
        isHuman: this.player2.isHuman
      },
      roundNumber: this.roundNumber,
      winner: this.winner,
      currentRound: this.currentRound
    };
  }

  /**
   * Checks if the game is currently in progress
   * @returns {boolean} True if game is being played
   */
  isGameInProgress() {
    return this.gameState === 'playing' || this.gameState === 'war';
  }

  /**
   * Checks if the game has ended
   * @returns {boolean} True if game has ended
   */
  isGameEnded() {
    return this.gameState === 'ended';
  }
}

export default WarGame;