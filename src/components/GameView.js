import CardComponent from './CardComponent.js';
import ErrorHandler from '../utils/ErrorHandler.js';

/**
 * GameView - Manages UI updates and game state rendering for the War card game
 * Handles DOM manipulation, event binding, and visual feedback
 */
class GameView {
  /**
   * Creates a new GameView instance
   * @param {WarGame} gameInstance - The WarGame instance to manage
   * @param {GameState} gameState - The GameState instance for state management
   */
  constructor(gameInstance, gameState) {
    this.game = gameInstance;
    this.gameState = gameState;
    this.elements = {};
    this.cardComponents = {
      player1: null,
      player2: null,
      warCards: []
    };
    this.isAnimating = false;
    
    this.initializeElements();
    this.bindEvents();
    this.render();
  }

  /**
   * Initializes DOM element references
   */
  initializeElements() {
    // Game controls
    this.elements.startGameBtn = document.getElementById('start-game-btn');
    this.elements.playCardBtn = document.getElementById('play-card-btn');
    
    // Game status and messages
    this.elements.gameMessage = document.getElementById('game-message');
    this.elements.roundResults = document.getElementById('round-results');
    this.elements.srAnnouncements = document.getElementById('sr-announcements');
    
    // Player areas
    this.elements.playerCardCount = document.getElementById('player-card-count');
    this.elements.computerCardCount = document.getElementById('computer-card-count');
    this.elements.playerPlayedCard = document.getElementById('player-played-card');
    this.elements.computerPlayedCard = document.getElementById('computer-played-card');
    
    // War cards area
    this.elements.warCards = document.getElementById('war-cards');
    
    // Validate all required elements exist
    this.validateElements();
  }

  /**
   * Validates that all required DOM elements exist
   * @throws {Error} If required elements are missing
   */
  validateElements() {
    const requiredElements = [
      'startGameBtn', 'playCardBtn', 'gameMessage', 'roundResults',
      'playerCardCount', 'computerCardCount', 'playerPlayedCard', 
      'computerPlayedCard', 'warCards', 'srAnnouncements'
    ];
    
    const missingElements = requiredElements.filter(key => !this.elements[key]);
    
    if (missingElements.length > 0) {
      const errorResult = ErrorHandler.handleUIError(
        new Error(`Missing required DOM elements: ${missingElements.join(', ')}`),
        { 
          missingElements,
          totalRequired: requiredElements.length,
          foundElements: requiredElements.filter(key => this.elements[key])
        }
      );
      
      // Attempt to create fallback UI
      this.createFallbackUI(missingElements);
      
      throw new Error(errorResult.userMessage);
    }
  }

  /**
   * Creates fallback UI elements for missing required elements
   * @param {string[]} missingElements - Array of missing element keys
   */
  createFallbackUI(missingElements) {
    try {
      missingElements.forEach(elementKey => {
        const fallbackElement = this.createFallbackElement(elementKey);
        if (fallbackElement) {
          this.elements[elementKey] = fallbackElement;
        }
      });
    } catch (error) {
      ErrorHandler.handleUIError(error, {
        action: 'createFallbackUI',
        missingElements
      });
    }
  }

  /**
   * Creates a fallback element for a missing UI component
   * @param {string} elementKey - Key of the missing element
   * @returns {HTMLElement|null} Fallback element or null if cannot create
   */
  createFallbackElement(elementKey) {
    const fallbackElements = {
      'gameMessage': () => {
        const div = document.createElement('div');
        div.id = 'game-message';
        div.className = 'game-message fallback';
        div.textContent = 'Game message area';
        document.body.appendChild(div);
        return div;
      },
      'roundResults': () => {
        const div = document.createElement('div');
        div.id = 'round-results';
        div.className = 'round-results fallback';
        document.body.appendChild(div);
        return div;
      },
      'srAnnouncements': () => {
        const div = document.createElement('div');
        div.id = 'sr-announcements';
        div.className = 'sr-only';
        div.setAttribute('aria-live', 'polite');
        div.setAttribute('aria-atomic', 'true');
        document.body.appendChild(div);
        return div;
      }
    };

    const creator = fallbackElements[elementKey];
    if (creator) {
      try {
        return creator();
      } catch (error) {
        console.warn(`Could not create fallback for ${elementKey}:`, error);
        return null;
      }
    }
    
    return null;
  }

  /**
   * Binds event listeners to UI elements
   */
  bindEvents() {
    // Start game button
    this.elements.startGameBtn.addEventListener('click', () => {
      this.handleStartGame();
    });
    
    // Play card button
    this.elements.playCardBtn.addEventListener('click', () => {
      this.handlePlayCard();
    });
    
    // Enhanced touch support for buttons
    this.addTouchSupport(this.elements.startGameBtn, () => this.handleStartGame());
    this.addTouchSupport(this.elements.playCardBtn, () => this.handlePlayCard());
    
    // Enhanced keyboard support for buttons
    this.elements.startGameBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.handleStartGame();
      }
    });
    
    this.elements.playCardBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.handlePlayCard();
      }
    });
    
    // Keyboard navigation support
    document.addEventListener('keydown', (e) => {
      this.handleGlobalKeydown(e);
    });
    
    // Orientation change handling
    window.addEventListener('orientationchange', () => {
      this.handleOrientationChange();
    });
    
    // Resize handling for responsive design
    window.addEventListener('resize', () => {
      this.handleResize();
    });
    
    // Focus management for card decks
    const playerDeck = document.getElementById('player-deck');
    const computerDeck = document.getElementById('computer-deck');
    
    if (playerDeck) {
      this.addTouchSupport(playerDeck, () => {
        this.announceToScreenReader(`Your deck has ${this.game.getGameState().player1.cardCount} cards remaining`);
      });
      
      playerDeck.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.announceToScreenReader(`Your deck has ${this.game.getGameState().player1.cardCount} cards remaining`);
        }
      });
    }
    
    if (computerDeck) {
      this.addTouchSupport(computerDeck, () => {
        this.announceToScreenReader(`Computer deck has ${this.game.getGameState().player2.cardCount} cards remaining`);
      });
      
      computerDeck.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.announceToScreenReader(`Computer deck has ${this.game.getGameState().player2.cardCount} cards remaining`);
        }
      });
    }
  }

  /**
   * Handles global keyboard navigation
   * @param {KeyboardEvent} e - The keyboard event
   */
  handleGlobalKeydown(e) {
    // Quick game actions with keyboard shortcuts
    switch (e.key) {
      case 'n':
      case 'N':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          if (!this.elements.startGameBtn.disabled) {
            this.handleStartGame();
          }
        }
        break;
        
      case 'p':
      case 'P':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          if (!this.elements.playCardBtn.disabled) {
            this.handlePlayCard();
          }
        }
        break;
        
      case 's':
      case 'S':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          this.announceGameState();
        }
        break;
        
      case 'Escape':
        // Clear focus from any focused element
        if (document.activeElement && document.activeElement.blur) {
          document.activeElement.blur();
        }
        break;
    }
  }

  /**
   * Announces current game state to screen readers
   */
  announceGameState() {
    const state = this.gameState.getState();
    const player1Count = state.players.player1.cardCount;
    const player2Count = state.players.player2.cardCount;
    const phase = state.phase;
    
    let announcement = `Game status: ${phase}. `;
    announcement += `You have ${player1Count} cards, computer has ${player2Count} cards. `;
    
    if (phase === 'playing') {
      announcement += 'Press Ctrl+P to play a card.';
    } else if (phase === 'waiting' || phase === 'ended') {
      announcement += 'Press Ctrl+N to start a new game.';
    } else if (phase === 'war') {
      announcement += 'War in progress! Press Ctrl+P to resolve the war.';
    }
    
    this.announceToScreenReader(announcement, 'game-state');
  }

  /**
   * Adds comprehensive touch support to an element
   * @param {HTMLElement} element - Element to add touch support to
   * @param {Function} callback - Function to call on touch/click
   */
  addTouchSupport(element, callback) {
    if (!element || !callback) return;
    
    let touchStartTime = 0;
    let touchMoved = false;
    
    // Touch start - record time and reset moved flag
    element.addEventListener('touchstart', (e) => {
      touchStartTime = Date.now();
      touchMoved = false;
      
      // Add visual feedback for touch
      element.classList.add('touch-active');
      
      // Prevent default to avoid double-tap zoom on iOS
      if (element.tagName === 'BUTTON') {
        e.preventDefault();
      }
    }, { passive: false });
    
    // Touch move - detect if user is scrolling
    element.addEventListener('touchmove', (e) => {
      touchMoved = true;
      element.classList.remove('touch-active');
    });
    
    // Touch end - execute callback if it was a tap, not a scroll
    element.addEventListener('touchend', (e) => {
      const touchDuration = Date.now() - touchStartTime;
      
      element.classList.remove('touch-active');
      
      // Only trigger if it was a quick tap (not a long press) and user didn't scroll
      if (!touchMoved && touchDuration < 500) {
        e.preventDefault();
        
        // Add haptic feedback if available
        if (navigator.vibrate) {
          navigator.vibrate(50);
        }
        
        // Provide visual feedback
        this.provideTouchFeedback(element);
        
        // Execute callback after a small delay to show feedback
        setTimeout(() => {
          if (!element.disabled) {
            callback();
          }
        }, 50);
      }
    });
    
    // Touch cancel - clean up
    element.addEventListener('touchcancel', () => {
      element.classList.remove('touch-active');
    });
  }
  
  /**
   * Provides visual feedback for touch interactions
   * @param {HTMLElement} element - Element that was touched
   */
  provideTouchFeedback(element) {
    // Add a ripple effect for touch feedback
    const ripple = document.createElement('div');
    ripple.className = 'touch-ripple';
    
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (rect.width / 2 - size / 2) + 'px';
    ripple.style.top = (rect.height / 2 - size / 2) + 'px';
    
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);
    
    // Remove ripple after animation
    setTimeout(() => {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    }, 300);
  }
  
  /**
   * Handles orientation change events
   */
  handleOrientationChange() {
    // Small delay to allow browser to complete orientation change
    setTimeout(() => {
      // Re-render to adjust layout for new orientation
      this.render();
      
      // Announce orientation change to screen readers
      const orientation = window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
      this.announceToScreenReader(`Screen orientation changed to ${orientation}`, 'game-state');
      
      // Ensure proper focus management after orientation change
      if (document.activeElement && document.activeElement.scrollIntoView) {
        document.activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  }
  
  /**
   * Handles window resize events
   */
  handleResize() {
    // Debounce resize events
    clearTimeout(this.resizeTimeout);
    this.resizeTimeout = setTimeout(() => {
      // Ensure game table is properly sized
      const gameTable = document.querySelector('.game-table');
      if (gameTable) {
        // Force a reflow to ensure proper layout
        gameTable.style.display = 'none';
        gameTable.offsetHeight; // Trigger reflow
        gameTable.style.display = '';
      }
      
      // Re-render to adjust for new size
      this.render();
    }, 150);
  }

  /**
   * Handles start game button click
   */
  async handleStartGame() {
    if (this.isAnimating) return;
    
    // Add button press animation
    if (this.elements.startGameBtn) {
      this.elements.startGameBtn.classList.add('button-press');
      setTimeout(() => {
        if (this.elements.startGameBtn && this.elements.startGameBtn.classList) {
          this.elements.startGameBtn.classList.remove('button-press');
        }
      }, 150);
    }
    
    try {
      this.setAnimating(true);
      this.updateMessage('Starting new game...');
      
      // Hide victory display if it exists
      this.hideVictoryDisplay();
      
      // Start the game - this initializes deck, shuffles, and deals cards
      const warGameState = this.game.startNewGame();
      
      // Update game state manager with the new game state
      this.gameState.updateState({
        phase: 'playing',
        players: {
          player1: {
            name: warGameState.player1.name,
            cardCount: warGameState.player1.cardCount,
            isHuman: warGameState.player1.isHuman
          },
          player2: {
            name: warGameState.player2.name,
            cardCount: warGameState.player2.cardCount,
            isHuman: warGameState.player2.isHuman
          }
        },
        currentRound: {
          roundNumber: warGameState.roundNumber,
          winner: null
        },
        ui: {
          message: 'Game started! Click "Play Card" to begin.',
          isAnimating: false
        }
      });
      
      // Clear any previous played cards
      this.clearPlayedCards();
      this.clearWarCards();
      
      // Render the updated state
      this.render();
      
      // Announce to screen readers
      this.announceToScreenReader(
        `New game started. You have ${warGameState.player1.cardCount} cards, computer has ${warGameState.player2.cardCount} cards. Press Ctrl+P to play your first card.`,
        'game-state'
      );
      
    } catch (error) {
      const errorResult = ErrorHandler.handleGameError(error, {
        action: 'startGame',
        gameState: this.game?.gameState,
        animating: this.isAnimating
      });
      
      this.updateMessage(errorResult.userMessage);
      this.announceToScreenReader(errorResult.userMessage);
      
      // Attempt recovery based on error type
      if (errorResult.recovery?.action === 'restart_game') {
        this.showRecoveryOptions('restart');
      } else if (errorResult.recovery?.action === 'show_error') {
        this.showErrorDialog(errorResult);
      }
    } finally {
      this.setAnimating(false);
    }
  }

  /**
   * Handles play card button click
   */
  async handlePlayCard() {
    if (this.isAnimating || !this.game.isGameInProgress()) return;
    
    // Add button press animation
    if (this.elements.playCardBtn) {
      this.elements.playCardBtn.classList.add('button-press');
      setTimeout(() => {
        if (this.elements.playCardBtn && this.elements.playCardBtn.classList) {
          this.elements.playCardBtn.classList.remove('button-press');
        }
      }, 150);
    }
    
    try {
      this.setAnimating(true);
      this.updateMessage('Playing cards...');
      
      // Play a round
      const roundResult = this.game.playRound();
      
      if (roundResult.gameEnded) {
        await this.handleGameEnd(roundResult);
      } else if (roundResult.isWar || roundResult.type === 'war_resolved') {
        await this.handleWarScenario(roundResult);
      } else {
        await this.handleNormalRound(roundResult);
      }
      
    } catch (error) {
      const errorResult = ErrorHandler.handleGameError(error, {
        action: 'playCard',
        gameState: this.game?.gameState,
        roundNumber: this.game?.roundNumber,
        animating: this.isAnimating
      });
      
      this.updateMessage(errorResult.userMessage);
      this.announceToScreenReader(errorResult.userMessage);
      
      // Attempt recovery based on error type
      if (errorResult.recovery?.action === 'reset_to_playing') {
        this.attemptGameStateRecovery();
      } else if (errorResult.recovery?.action === 'end_game') {
        this.forceGameEnd(errorResult.recovery.winner);
      }
    } finally {
      this.setAnimating(false);
    }
  }

  /**
   * Handles normal round results
   * @param {Object} roundResult - Result from playing a round
   */
  async handleNormalRound(roundResult) {
    // Clear previous played cards
    this.clearPlayedCards();
    
    // Create and display played cards
    await this.displayPlayedCards(roundResult.player1Card, roundResult.player2Card);
    
    // Highlight winner
    await this.highlightRoundWinner(roundResult.winner, roundResult.player1Card, roundResult.player2Card);
    
    // Update game state
    const gameState = this.game.getGameState();
    this.gameState.updateState({
      players: {
        player1: { cardCount: gameState.player1.cardCount },
        player2: { cardCount: gameState.player2.cardCount }
      },
      currentRound: {
        roundNumber: roundResult.roundNumber,
        winner: roundResult.winner
      },
      ui: {
        message: this.getRoundMessage(roundResult),
        isAnimating: false
      }
    });
    
    this.render();
    
    // Announce result with detailed information
    const winnerName = roundResult.winner === 'player1' ? 'You' : 'Computer';
    const winnerCard = roundResult[roundResult.winner + 'Card'];
    const loserCard = roundResult[roundResult.winner === 'player1' ? 'player2Card' : 'player1Card'];
    
    this.announceToScreenReader(
      `Round ${roundResult.roundNumber}: ${winnerName} won with ${winnerCard.toString()} against ${loserCard.toString()}. ` +
      `You now have ${this.game.getGameState().player1.cardCount} cards, computer has ${this.game.getGameState().player2.cardCount} cards.`,
      'card'
    );
  }

  /**
   * Handles war scenario results
   * @param {Object} warResult - Result from war scenario
   */
  async handleWarScenario(warResult) {
    if (warResult.type === 'war_resolved') {
      // Clear previous cards
      this.clearPlayedCards();
      this.clearWarCards();
      
      // Display war scenario with face-down and face-up cards
      await this.displayWarScenario(warResult);
      
      // Highlight winner after showing all cards
      await this.highlightWarWinner(warResult.winner, warResult.player1FaceUp, warResult.player2FaceUp);
      
      // Animate card collection
      await this.animateWarCardCollection(warResult.winner, warResult.cardsWon);
      
      // Update state
      const gameState = this.game.getGameState();
      const currentPhase = this.gameState.getPhase();
      const stateUpdate = {
        players: {
          player1: { cardCount: gameState.player1.cardCount },
          player2: { cardCount: gameState.player2.cardCount }
        },
        ui: {
          message: `War resolved! ${warResult.winner === 'player1' ? 'You' : 'Computer'} won ${warResult.cardsWon} cards!`,
          showWarCards: false
        }
      };
      
      // Only update phase if we're currently in war phase
      if (currentPhase === 'war') {
        stateUpdate.phase = 'playing';
      }
      
      this.gameState.updateState(stateUpdate);
      
      this.render();
      
      const winnerName = warResult.winner === 'player1' ? 'You' : 'Computer';
      const winnerCard = warResult.player1FaceUp ? warResult[warResult.winner === 'player1' ? 'player1FaceUp' : 'player2FaceUp'] : null;
      const loserCard = warResult.player1FaceUp ? warResult[warResult.winner === 'player1' ? 'player2FaceUp' : 'player1FaceUp'] : null;
      
      let announcement = `War resolved! ${winnerName} won ${warResult.cardsWon} cards`;
      if (winnerCard && loserCard) {
        announcement += ` with ${winnerCard.toString()} against ${loserCard.toString()}`;
      }
      announcement += `. You now have ${this.game.getGameState().player1.cardCount} cards, computer has ${this.game.getGameState().player2.cardCount} cards.`;
      
      this.announceToScreenReader(announcement, 'game-state');
      
    } else if (warResult.type === 'war_insufficient_cards') {
      // Handle insufficient cards during war
      await this.handleGameEnd(warResult);
    } else {
      // Initial war state - show the tied cards that triggered the war
      // Use the current round information which should have the tied cards
      const gameCurrentRound = this.game.currentRound;
      if (gameCurrentRound && gameCurrentRound.isWar) {
        await this.displayInitialWarState({
          player1Card: gameCurrentRound.player1Card,
          player2Card: gameCurrentRound.player2Card
        });
      }
      
      const currentPhase = this.gameState.getPhase();
      const stateUpdate = {
        ui: {
          message: 'War! Both players played the same card value. Click "Play Card" to resolve the war.',
          showWarCards: true
        }
      };
      
      // Only update phase if we're not already in war phase
      if (currentPhase !== 'war') {
        stateUpdate.phase = 'war';
      }
      
      this.gameState.updateState(stateUpdate);
      
      this.render();
      
      // Get the tied cards for announcement
      const warCurrentRound = this.game.currentRound;
      let announcement = 'War declared! ';
      if (warCurrentRound && warCurrentRound.player1Card && warCurrentRound.player2Card) {
        announcement += `Both players played ${warCurrentRound.player1Card.rank} cards. `;
      } else {
        announcement += 'Cards have the same value. ';
      }
      announcement += 'Press Ctrl+P or click Play Card to resolve the war.';
      
      this.announceToScreenReader(announcement, 'game-state');
    }
  }

  /**
   * Handles game end scenarios
   * @param {Object} gameEndResult - Result indicating game end
   */
  async handleGameEnd(gameEndResult) {
    // Clear any ongoing animations
    this.setAnimating(true);
    
    // Clear played cards and war cards
    this.clearPlayedCards();
    this.clearWarCards();
    
    // Update final state
    this.gameState.updateState({
      phase: 'ended',
      gameResult: {
        winner: gameEndResult.winner,
        totalRounds: gameEndResult.totalRounds || 0,
        gameEndReason: gameEndResult.reason || gameEndResult.type
      },
      ui: {
        message: this.getGameEndMessage(gameEndResult),
        isAnimating: false
      }
    });
    
    // Display victory announcement
    await this.displayVictoryAnnouncement(gameEndResult);
    
    this.render();
    
    const winnerName = gameEndResult.winner === 'player1' ? 'You' : 'Computer';
    const rounds = gameEndResult.totalRounds || 0;
    const reason = gameEndResult.reason || gameEndResult.type;
    
    let announcement = `Game over! ${winnerName} won the game after ${rounds} rounds`;
    if (reason === 'insufficient_war_cards' || reason === 'war_insufficient_cards') {
      announcement += ' due to insufficient cards during war';
    }
    announcement += '. Press Ctrl+N to start a new game.';
    
    this.announceToScreenReader(announcement, 'game-state');
    
    this.setAnimating(false);
  }

  /**
   * Displays played cards with enhanced animations
   * @param {Card} player1Card - Player 1's card
   * @param {Card} player2Card - Player 2's card
   */
  async displayPlayedCards(player1Card, player2Card) {
    // Add visual feedback for incoming cards
    this.addCardIncomingFeedback();
    
    // Small delay to show the feedback
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Create card components with slide-in animation
    this.cardComponents.player1 = new CardComponent(
      player1Card, 
      this.elements.playerPlayedCard,
      { faceUp: false }
    );
    
    this.cardComponents.player2 = new CardComponent(
      player2Card, 
      this.elements.computerPlayedCard,
      { faceUp: false }
    );
    
    // Animate cards sliding in first
    await Promise.all([
      this.cardComponents.player1.slideIn(),
      this.cardComponents.player2.slideIn()
    ]);
    
    // Small delay before flip for better visual flow
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Animate card flip to reveal
    await Promise.all([
      this.cardComponents.player1.flip(true),
      this.cardComponents.player2.flip(true)
    ]);
  }

  /**
   * Displays initial war state with tied cards
   * @param {Object} warResult - War result with initial tied cards
   */
  async displayInitialWarState(warResult) {
    // Clear existing cards
    this.clearPlayedCards();
    this.clearWarCards();
    
    // Display the tied cards that triggered the war
    if (warResult.player1Card && warResult.player2Card) {
      this.cardComponents.player1 = new CardComponent(
        warResult.player1Card,
        this.elements.playerPlayedCard,
        { faceUp: true }
      );
      
      this.cardComponents.player2 = new CardComponent(
        warResult.player2Card,
        this.elements.computerPlayedCard,
        { faceUp: true }
      );
      
      // Highlight both cards as war triggers
      await Promise.all([
        this.cardComponents.player1.highlight('war'),
        this.cardComponents.player2.highlight('war')
      ]);
    }
    
    // Show war indicator in center
    const warIndicator = document.createElement('div');
    warIndicator.className = 'war-indicator war-declared';
    warIndicator.innerHTML = `
      <div class="war-title">WAR!</div>
      <div class="war-subtitle">Cards are tied</div>
      <div class="war-instruction">Click "Play Card" to resolve</div>
    `;
    warIndicator.setAttribute('aria-label', 'War declared - cards are tied');
    
    this.elements.warCards.appendChild(warIndicator);
    this.cardComponents.warCards.push(warIndicator);
  }

  /**
   * Displays complete war scenario with face-down and face-up cards
   * @param {Object} warResult - War result with all cards
   */
  async displayWarScenario(warResult) {
    // Clear existing cards
    this.clearPlayedCards();
    this.clearWarCards();
    
    // Create war display container
    const warContainer = document.createElement('div');
    warContainer.className = 'war-scenario-container';
    warContainer.setAttribute('aria-label', `War scenario with ${warResult.cardsWon} cards in play`);
    
    // Player 1 war cards section
    const player1Section = document.createElement('div');
    player1Section.className = 'war-player-section player1-war';
    player1Section.innerHTML = '<div class="war-player-label">Your War Cards</div>';
    
    // Player 2 war cards section  
    const player2Section = document.createElement('div');
    player2Section.className = 'war-player-section player2-war';
    player2Section.innerHTML = '<div class="war-player-label">Computer War Cards</div>';
    
    // Create face-down cards (3 each) with staggered animation
    const faceDownCards1 = document.createElement('div');
    faceDownCards1.className = 'war-face-down-cards';
    const faceDownCards2 = document.createElement('div');
    faceDownCards2.className = 'war-face-down-cards';
    
    // Add 3 face-down card representations for each player
    for (let i = 0; i < 3; i++) {
      const faceDown1 = document.createElement('div');
      faceDown1.className = 'war-face-down-card';
      faceDown1.style.animationDelay = `${i * 100}ms`;
      faceDown1.setAttribute('aria-label', 'Face down war card');
      faceDown1.innerHTML = '<div class="card-back-content">🂠</div>';
      
      const faceDown2 = document.createElement('div');
      faceDown2.className = 'war-face-down-card';
      faceDown2.style.animationDelay = `${i * 100}ms`;
      faceDown2.setAttribute('aria-label', 'Face down war card');
      faceDown2.innerHTML = '<div class="card-back-content">🂠</div>';
      
      faceDownCards1.appendChild(faceDown1);
      faceDownCards2.appendChild(faceDown2);
    }
    
    player1Section.appendChild(faceDownCards1);
    player2Section.appendChild(faceDownCards2);
    
    // Add face-up cards for comparison
    const faceUpContainer1 = document.createElement('div');
    faceUpContainer1.className = 'war-face-up-container';
    const faceUpContainer2 = document.createElement('div');
    faceUpContainer2.className = 'war-face-up-container';
    
    // Create the actual face-up card components
    this.cardComponents.player1 = new CardComponent(
      warResult.player1FaceUp,
      faceUpContainer1,
      { faceUp: true }
    );
    
    this.cardComponents.player2 = new CardComponent(
      warResult.player2FaceUp,
      faceUpContainer2,
      { faceUp: true }
    );
    
    player1Section.appendChild(faceUpContainer1);
    player2Section.appendChild(faceUpContainer2);
    
    // Add sections to war container
    warContainer.appendChild(player1Section);
    
    // Add war status in center
    const warStatus = document.createElement('div');
    warStatus.className = 'war-status';
    warStatus.innerHTML = `
      <div class="war-title">WAR BATTLE</div>
      <div class="war-cards-count">${warResult.cardsWon} cards in play</div>
      <div class="war-vs">VS</div>
    `;
    warContainer.appendChild(warStatus);
    
    warContainer.appendChild(player2Section);
    
    // Add to war cards area
    this.elements.warCards.appendChild(warContainer);
    this.cardComponents.warCards.push(warContainer);
    
    // Animate the war scenario appearance
    await this.animateWarScenarioReveal();
  }

  /**
   * Animates the war scenario reveal
   */
  async animateWarScenarioReveal() {
    return new Promise(resolve => {
      const warContainer = this.elements.warCards.querySelector('.war-scenario-container');
      if (warContainer) {
        warContainer.classList.add('war-scenario-reveal');
        setTimeout(resolve, 800); // Allow time for all animations
      } else {
        resolve();
      }
    });
  }

  /**
   * Animates war card collection to winner with enhanced effects
   * @param {string} winner - 'player1' or 'player2'
   * @param {number} cardCount - Number of cards won
   */
  async animateWarCardCollection(winner, cardCount) {
    return new Promise(resolve => {
      const warContainer = this.elements.warCards.querySelector('.war-scenario-container');
      if (warContainer) {
        // Add collection animation class
        warContainer.classList.add('war-cards-collecting');
        
        // Determine target deck for animation
        const targetDeck = winner === 'player1' ? 
          document.getElementById('player-deck') : 
          document.getElementById('computer-deck');
        
        // Animate target deck receiving cards
        if (targetDeck) {
          targetDeck.classList.add('deck-receiving');
        }
        
        // Add visual effect showing cards moving to winner
        const collectionEffect = document.createElement('div');
        collectionEffect.className = `war-collection-effect ${winner}`;
        collectionEffect.innerHTML = `<div class="collection-text">+${cardCount} cards won!</div>`;
        
        // Position effect in center area
        this.elements.warCards.appendChild(collectionEffect);
        
        // Animate played cards collection if they exist
        if (this.cardComponents.player1 && this.cardComponents.player2) {
          Promise.all([
            this.cardComponents.player1.collectToWinner(targetDeck),
            this.cardComponents.player2.collectToWinner(targetDeck)
          ]);
        }
        
        // Clean up after animation
        setTimeout(() => {
          this.clearWarCards();
          if (collectionEffect.parentNode) {
            collectionEffect.parentNode.removeChild(collectionEffect);
          }
          if (targetDeck) {
            targetDeck.classList.remove('deck-receiving');
          }
          resolve();
        }, 450); // Reduced from 1000ms to meet 500ms requirement
      } else {
        resolve();
      }
    });
  }

  /**
   * Highlights the round winner with enhanced animations
   * @param {string} winner - 'player1' or 'player2'
   * @param {Card} player1Card - Player 1's card
   * @param {Card} player2Card - Player 2's card
   */
  async highlightRoundWinner(winner, player1Card, player2Card) {
    if (this.cardComponents.player1 && this.cardComponents.player2) {
      if (winner === 'player1') {
        await Promise.all([
          this.cardComponents.player1.highlight('winner', 400),
          this.cardComponents.player2.highlight('loser', 400)
        ]);
      } else {
        await Promise.all([
          this.cardComponents.player2.highlight('winner', 400),
          this.cardComponents.player1.highlight('loser', 400)
        ]);
      }
      
      // Animate card collection to winner's deck
      const targetDeck = winner === 'player1' ? 
        document.getElementById('player-deck') : 
        document.getElementById('computer-deck');
      
      if (targetDeck) {
        await Promise.all([
          this.cardComponents.player1.collectToWinner(targetDeck),
          this.cardComponents.player2.collectToWinner(targetDeck)
        ]);
      }
    }
  }

  /**
   * Highlights the war winner with enhanced animations
   * @param {string} winner - 'player1' or 'player2'
   * @param {Card} player1Card - Player 1's face-up war card
   * @param {Card} player2Card - Player 2's face-up war card
   */
  async highlightWarWinner(winner, player1Card, player2Card) {
    if (this.cardComponents.player1 && this.cardComponents.player2) {
      if (winner === 'player1') {
        await Promise.all([
          this.cardComponents.player1.highlight('winner', 400),
          this.cardComponents.player2.highlight('loser', 400)
        ]);
      } else {
        await Promise.all([
          this.cardComponents.player2.highlight('winner', 400),
          this.cardComponents.player1.highlight('loser', 400)
        ]);
      }
    }
  }

  /**
   * Clears played cards from the display with animation
   */
  clearPlayedCards() {
    // Remove card incoming feedback
    if (this.elements.playerPlayedCard && this.elements.playerPlayedCard.classList) {
      this.elements.playerPlayedCard.classList.remove('card-incoming');
    }
    if (this.elements.computerPlayedCard && this.elements.computerPlayedCard.classList) {
      this.elements.computerPlayedCard.classList.remove('card-incoming');
    }
    
    if (this.cardComponents.player1) {
      this.cardComponents.player1.destroy();
      this.cardComponents.player1 = null;
    }
    
    if (this.cardComponents.player2) {
      this.cardComponents.player2.destroy();
      this.cardComponents.player2 = null;
    }
    
    // Clear containers if they exist
    if (this.elements.playerPlayedCard) {
      this.elements.playerPlayedCard.innerHTML = '';
    }
    if (this.elements.computerPlayedCard) {
      this.elements.computerPlayedCard.innerHTML = '';
    }
  }

  /**
   * Adds visual feedback when cards are about to be played
   */
  addCardIncomingFeedback() {
    if (this.elements.playerPlayedCard) {
      this.elements.playerPlayedCard.classList.add('card-incoming');
    }
    if (this.elements.computerPlayedCard) {
      this.elements.computerPlayedCard.classList.add('card-incoming');
    }
    
    // Remove feedback after a short delay
    setTimeout(() => {
      if (this.elements.playerPlayedCard && this.elements.playerPlayedCard.classList) {
        this.elements.playerPlayedCard.classList.remove('card-incoming');
      }
      if (this.elements.computerPlayedCard && this.elements.computerPlayedCard.classList) {
        this.elements.computerPlayedCard.classList.remove('card-incoming');
      }
    }, 200);
  }

  /**
   * Clears war cards from the display
   */
  clearWarCards() {
    if (this.cardComponents.warCards && Array.isArray(this.cardComponents.warCards)) {
      this.cardComponents.warCards.forEach(element => {
        if (element.parentNode) {
          element.parentNode.removeChild(element);
        }
      });
      this.cardComponents.warCards = [];
    }
    
    if (this.elements.warCards) {
      this.elements.warCards.innerHTML = '';
    }
  }

  /**
   * Renders the current game state to the UI
   */
  render() {
    const state = this.gameState.getState();
    
    // Update card counts
    this.updateCardCounts(state.players.player1.cardCount, state.players.player2.cardCount);
    
    // Update game message
    this.updateMessage(state.ui.message);
    
    // Update button states
    this.updateButtonStates(state.phase);
    
    // Update round results
    this.updateRoundResults(state);
    
    // Update ARIA labels and accessibility attributes
    this.updateAriaLabels(state);
  }

  /**
   * Updates card count displays with animation
   * @param {number} player1Count - Player 1's card count
   * @param {number} player2Count - Player 2's card count
   */
  updateCardCounts(player1Count, player2Count) {
    // Animate count updates if values changed
    const currentPlayer1Count = parseInt(this.elements.playerCardCount.textContent) || 0;
    const currentPlayer2Count = parseInt(this.elements.computerCardCount.textContent) || 0;
    
    if (currentPlayer1Count !== player1Count) {
      this.animateCardCountUpdate(this.elements.playerCardCount, player1Count);
    }
    
    if (currentPlayer2Count !== player2Count) {
      this.animateCardCountUpdate(this.elements.computerCardCount, player2Count);
    }
    
    // Update ARIA labels for screen readers
    this.elements.playerCardCount.parentElement.setAttribute(
      'aria-label', 
      `You have ${player1Count} cards`
    );
    this.elements.computerCardCount.parentElement.setAttribute(
      'aria-label', 
      `Computer has ${player2Count} cards`
    );
  }

  /**
   * Animates card count update
   * @param {HTMLElement} countElement - The count element to animate
   * @param {number} newCount - The new count value
   */
  animateCardCountUpdate(countElement, newCount) {
    if (!countElement || !countElement.parentElement) return;
    
    const countContainer = countElement.parentElement;
    countContainer.classList.add('count-updating');
    
    // Update the count
    countElement.textContent = newCount;
    
    // Remove animation class after animation completes
    setTimeout(() => {
      if (countContainer && countContainer.classList) {
        countContainer.classList.remove('count-updating');
      }
    }, 250);
  }

  /**
   * Updates the main game message with animation
   * @param {string} message - Message to display
   */
  updateMessage(message) {
    if (!this.elements.gameMessage) return;
    
    // Add animation class for message updates
    this.elements.gameMessage.classList.add('message-updating');
    
    // Update message content
    this.elements.gameMessage.textContent = message;
    
    // Add special styling for game end messages
    if (message.includes('Game Over!')) {
      this.elements.gameMessage.classList.add('game-ended');
    } else {
      this.elements.gameMessage.classList.remove('game-ended');
    }
    
    // Remove animation class after animation completes
    setTimeout(() => {
      if (this.elements.gameMessage && this.elements.gameMessage.classList) {
        this.elements.gameMessage.classList.remove('message-updating');
      }
    }, 300);
  }

  /**
   * Updates button states based on game phase
   * @param {string} phase - Current game phase
   */
  updateButtonStates(phase) {
    switch (phase) {
      case 'waiting':
        this.elements.startGameBtn.disabled = false;
        this.elements.playCardBtn.disabled = true;
        this.elements.startGameBtn.textContent = 'Start New Game';
        this.elements.startGameBtn.classList.remove('play-again');
        break;
        
      case 'playing':
      case 'war':
        this.elements.startGameBtn.disabled = true;
        this.elements.playCardBtn.disabled = this.isAnimating;
        break;
        
      case 'ended':
        this.elements.startGameBtn.disabled = false;
        this.elements.playCardBtn.disabled = true;
        this.elements.startGameBtn.textContent = 'Play Again';
        this.elements.startGameBtn.classList.add('play-again');
        break;
    }
  }

  /**
   * Updates round results display
   * @param {Object} state - Current game state
   */
  updateRoundResults(state) {
    let resultText = '';
    
    if (state.phase === 'ended' && state.gameResult.winner) {
      const winnerName = state.gameResult.winner === 'player1' ? 'You' : 'Computer';
      resultText = `${winnerName} won the game!`;
    } else if (state.currentRound.roundNumber > 0) {
      resultText = `Round ${state.currentRound.roundNumber}`;
      if (state.currentRound.winner) {
        const winnerName = state.currentRound.winner === 'player1' ? 'You' : 'Computer';
        resultText += ` - ${winnerName} won`;
      }
    }
    
    this.elements.roundResults.textContent = resultText;
  }

  /**
   * Gets appropriate message for round result
   * @param {Object} roundResult - Round result object
   * @returns {string} Message text
   */
  getRoundMessage(roundResult) {
    const winnerName = roundResult.winner === 'player1' ? 'You' : 'Computer';
    const winnerCard = roundResult[roundResult.winner + 'Card'];
    return `${winnerName} won round ${roundResult.roundNumber} with ${winnerCard.toString()}`;
  }

  /**
   * Displays victory announcement with animation
   * @param {Object} gameEndResult - Game end result object
   */
  async displayVictoryAnnouncement(gameEndResult) {
    const winnerName = gameEndResult.winner === 'player1' ? 'You' : 'Computer';
    const rounds = gameEndResult.totalRounds || 0;
    
    // Create victory display if it doesn't exist
    let victoryDisplay = document.getElementById('victory-display');
    if (!victoryDisplay) {
      victoryDisplay = document.createElement('div');
      victoryDisplay.id = 'victory-display';
      victoryDisplay.className = 'victory-display';
      victoryDisplay.setAttribute('role', 'dialog');
      victoryDisplay.setAttribute('aria-labelledby', 'victory-title');
      victoryDisplay.setAttribute('aria-describedby', 'victory-message');
      
      // Insert after game message
      const gameStatus = document.getElementById('game-status');
      if (gameStatus && gameStatus.parentNode) {
        gameStatus.parentNode.insertBefore(victoryDisplay, gameStatus.nextSibling);
      } else {
        document.body.appendChild(victoryDisplay);
      }
    }
    
    // Create victory content
    victoryDisplay.innerHTML = `
      <div class="victory-content">
        <div class="victory-icon">${gameEndResult.winner === 'player1' ? '🎉' : '🤖'}</div>
        <h2 id="victory-title" class="victory-title">
          ${winnerName === 'You' ? 'Victory!' : 'Game Over'}
        </h2>
        <div id="victory-message" class="victory-message">
          ${winnerName} won the game!
        </div>
        <div class="victory-stats">
          <div class="stat-item">
            <span class="stat-label">Total Rounds:</span>
            <span class="stat-value">${rounds}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Reason:</span>
            <span class="stat-value">${this.getGameEndReason(gameEndResult)}</span>
          </div>
        </div>
        <div class="victory-actions">
          <button type="button" class="btn btn-primary victory-play-again" onclick="document.getElementById('start-game-btn').click()">
            Play Again
          </button>
        </div>
      </div>
    `;
    
    // Show victory display with animation
    victoryDisplay.style.display = 'block';
    victoryDisplay.classList.add('victory-show');
    
    // Focus on the victory display for accessibility
    victoryDisplay.focus();
    
    return new Promise(resolve => {
      setTimeout(resolve, 500); // Allow animation to complete
    });
  }

  /**
   * Hides the victory display
   */
  hideVictoryDisplay() {
    const victoryDisplay = document.getElementById('victory-display');
    if (victoryDisplay) {
      victoryDisplay.classList.remove('victory-show');
      setTimeout(() => {
        victoryDisplay.style.display = 'none';
      }, 300); // Wait for fade out animation
    }
  }

  /**
   * Gets human-readable game end reason
   * @param {Object} gameEndResult - Game end result object
   * @returns {string} Human-readable reason
   */
  getGameEndReason(gameEndResult) {
    if (gameEndResult.reason) {
      return gameEndResult.reason;
    }
    
    switch (gameEndResult.type) {
      case 'game_ended':
        return 'Opponent ran out of cards';
      case 'war_insufficient_cards':
        return 'Insufficient cards for war';
      default:
        return 'Game completed';
    }
  }

  /**
   * Gets appropriate message for game end
   * @param {Object} gameEndResult - Game end result object
   * @returns {string} Message text
   */
  getGameEndMessage(gameEndResult) {
    const winnerName = gameEndResult.winner === 'player1' ? 'You' : 'Computer';
    const rounds = gameEndResult.totalRounds || 0;
    return `Game Over! ${winnerName} won after ${rounds} rounds.`;
  }

  /**
   * Sets animation state and updates UI accordingly
   * @param {boolean} animating - Whether animation is in progress
   */
  setAnimating(animating) {
    this.isAnimating = animating;
    
    // Update game state
    this.gameState.updateState({
      ui: { isAnimating: animating }
    });
    
    // Update button states
    this.updateButtonStates(this.gameState.getPhase());
    
    // Update ARIA attributes for animation state
    if (this.elements.playCardBtn) {
      if (animating) {
        this.elements.playCardBtn.setAttribute('aria-busy', 'true');
        this.elements.playCardBtn.setAttribute('aria-describedby', 'play-card-help animation-status');
      } else {
        this.elements.playCardBtn.removeAttribute('aria-busy');
        this.elements.playCardBtn.setAttribute('aria-describedby', 'play-card-help');
      }
    }
  }

  /**
   * Enhanced screen reader announcement system
   * @param {string} message - Message to announce
   * @param {string} type - Type of announcement ('card', 'game-state', 'general')
   * @param {number} delay - Delay before announcement in milliseconds
   */
  announceToScreenReader(message, type = 'general', delay = 100) {
    // Determine which ARIA live region to use based on type
    let liveRegion;
    
    switch (type) {
      case 'card':
        liveRegion = document.getElementById('card-announcements');
        break;
      case 'game-state':
        liveRegion = document.getElementById('game-state-announcements');
        break;
      default:
        liveRegion = document.getElementById('sr-announcements');
    }
    
    // Fallback to main announcement region if specific one not found
    if (!liveRegion) {
      liveRegion = document.getElementById('sr-announcements');
    }
    
    if (!liveRegion) {
      // Create fallback live region if none exists
      liveRegion = document.createElement('div');
      liveRegion.id = 'sr-announcements-fallback';
      liveRegion.setAttribute('aria-live', 'assertive');
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.className = 'sr-only';
      document.body.appendChild(liveRegion);
    }
    
    // Clear previous message and announce new one after delay
    liveRegion.textContent = '';
    
    setTimeout(() => {
      if (liveRegion) {
        liveRegion.textContent = message;
        
        // Also log to console for debugging
        console.log(`Screen Reader Announcement (${type}):`, message);
      }
    }, delay);
  }

  /**
   * Destroys the GameView and cleans up resources
   */
  destroy() {
    try {
      // Clear card components
      this.clearPlayedCards();
      this.clearWarCards();
    } catch (error) {
      ErrorHandler.handleUIError(error, {
        action: 'cleanup',
        component: 'GameView'
      });
    }
    
    // Remove event listeners (modern browsers handle this automatically when elements are removed)
    this.elements = {};
    this.cardComponents = {
      player1: null,
      player2: null,
      warCards: []
    };
    this.game = null;
    this.gameState = null;
  }
  /**
   * Handles global keyboard navigation
   * @param {KeyboardEvent} e - The keyboard event
   */
  handleGlobalKeydown(e) {
    // Quick game actions with keyboard shortcuts
    switch (e.key) {
      case 'n':
      case 'N':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          if (!this.elements.startGameBtn.disabled) {
            this.handleStartGame();
          }
        }
        break;
        
      case 'p':
      case 'P':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          if (!this.elements.playCardBtn.disabled) {
            this.handlePlayCard();
          }
        }
        break;
        
      case 's':
      case 'S':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          this.announceGameState();
        }
        break;
        
      case 'Escape':
        // Clear focus from any focused element
        if (document.activeElement && document.activeElement.blur) {
          document.activeElement.blur();
        }
        break;
    }
  }

  /**
   * Announces current game state to screen readers
   */
  announceGameState() {
    const state = this.gameState.getState();
    const player1Count = state.players.player1.cardCount;
    const player2Count = state.players.player2.cardCount;
    const phase = state.phase;
    
    let announcement = `Game status: ${phase}. `;
    announcement += `You have ${player1Count} cards, computer has ${player2Count} cards. `;
    
    if (phase === 'playing') {
      announcement += 'Press Ctrl+P to play a card.';
    } else if (phase === 'waiting' || phase === 'ended') {
      announcement += 'Press Ctrl+N to start a new game.';
    } else if (phase === 'war') {
      announcement += 'War in progress! Press Ctrl+P to resolve the war.';
    }
    
    this.announceToScreenReader(announcement, 'game-state');
  }

  /**
   * Updates ARIA labels and descriptions dynamically
   * @param {Object} state - Current game state
   */
  updateAriaLabels(state) {
    // Update button states and descriptions
    if (state.phase === 'waiting') {
      this.elements.startGameBtn.setAttribute('aria-label', 'Start a new game of War');
      this.elements.playCardBtn.setAttribute('aria-label', 'Play card - disabled until game starts');
    } else if (state.phase === 'playing') {
      this.elements.startGameBtn.setAttribute('aria-label', 'Start new game - current game in progress');
      this.elements.playCardBtn.setAttribute('aria-label', 'Play your top card against the computer');
    } else if (state.phase === 'war') {
      this.elements.playCardBtn.setAttribute('aria-label', 'Resolve war - play cards to determine winner');
    } else if (state.phase === 'ended') {
      this.elements.startGameBtn.setAttribute('aria-label', 'Play again - start a new game');
      this.elements.playCardBtn.setAttribute('aria-label', 'Play card - disabled, game has ended');
    }
    
    // Update card count descriptions
    const playerCardCount = state.players.player1.cardCount;
    const computerCardCount = state.players.player2.cardCount;
    
    this.elements.playerCardCount.parentElement.setAttribute(
      'aria-label', 
      `You have ${playerCardCount} card${playerCardCount !== 1 ? 's' : ''} remaining`
    );
    
    this.elements.computerCardCount.parentElement.setAttribute(
      'aria-label', 
      `Computer has ${computerCardCount} card${computerCardCount !== 1 ? 's' : ''} remaining`
    );
    
    // Update game message role based on content
    const messageElement = this.elements.gameMessage;
    if (messageElement) {
      if (state.phase === 'ended') {
        messageElement.setAttribute('role', 'alert');
        messageElement.setAttribute('aria-live', 'assertive');
      } else {
        messageElement.setAttribute('role', 'status');
        messageElement.setAttribute('aria-live', 'polite');
      }
    }
  }

  /**
   * Shows recovery options to the user
   * @param {string} recoveryType - Type of recovery needed
   */
  showRecoveryOptions(recoveryType) {
    try {
      const recoveryContainer = document.createElement('div');
      recoveryContainer.className = 'recovery-options';
      recoveryContainer.innerHTML = `
        <div class="recovery-message">
          <h3>Game Recovery</h3>
          <p>The game encountered an issue. Would you like to:</p>
          <div class="recovery-buttons">
            <button id="recovery-restart" class="recovery-btn primary">Start New Game</button>
            <button id="recovery-retry" class="recovery-btn secondary">Try Again</button>
            <button id="recovery-dismiss" class="recovery-btn tertiary">Dismiss</button>
          </div>
        </div>
      `;
      
      // Add to game message area or body
      const target = this.elements.gameMessage || document.body;
      target.appendChild(recoveryContainer);
      
      // Bind recovery actions
      document.getElementById('recovery-restart')?.addEventListener('click', () => {
        this.handleStartGame();
        recoveryContainer.remove();
      });
      
      document.getElementById('recovery-retry')?.addEventListener('click', () => {
        this.render();
        recoveryContainer.remove();
      });
      
      document.getElementById('recovery-dismiss')?.addEventListener('click', () => {
        recoveryContainer.remove();
      });
      
      // Auto-remove after 10 seconds
      setTimeout(() => {
        if (recoveryContainer.parentNode) {
          recoveryContainer.remove();
        }
      }, 10000);
      
    } catch (error) {
      ErrorHandler.handleUIError(error, {
        action: 'showRecoveryOptions',
        recoveryType
      });
    }
  }

  /**
   * Shows detailed error dialog to user
   * @param {Object} errorResult - Error result from ErrorHandler
   */
  showErrorDialog(errorResult) {
    try {
      const errorDialog = document.createElement('div');
      errorDialog.className = 'error-dialog';
      errorDialog.setAttribute('role', 'dialog');
      errorDialog.setAttribute('aria-labelledby', 'error-title');
      errorDialog.innerHTML = `
        <div class="error-content">
          <h3 id="error-title">Game Error</h3>
          <p class="error-message">${errorResult.userMessage}</p>
          <div class="error-actions">
            <button id="error-ok" class="error-btn primary">OK</button>
            ${errorResult.recovery?.action === 'restart_game' ? 
              '<button id="error-restart" class="error-btn secondary">Restart Game</button>' : ''}
          </div>
        </div>
      `;
      
      document.body.appendChild(errorDialog);
      
      // Focus management
      const okButton = document.getElementById('error-ok');
      if (okButton) {
        okButton.focus();
        okButton.addEventListener('click', () => {
          errorDialog.remove();
        });
      }
      
      const restartButton = document.getElementById('error-restart');
      if (restartButton) {
        restartButton.addEventListener('click', () => {
          this.handleStartGame();
          errorDialog.remove();
        });
      }
      
      // Close on Escape key
      const handleEscape = (e) => {
        if (e.key === 'Escape') {
          errorDialog.remove();
          document.removeEventListener('keydown', handleEscape);
        }
      };
      document.addEventListener('keydown', handleEscape);
      
    } catch (error) {
      ErrorHandler.handleUIError(error, {
        action: 'showErrorDialog',
        originalError: errorResult
      });
    }
  }

  /**
   * Attempts to recover game state to a playable condition
   */
  attemptGameStateRecovery() {
    try {
      // Validate current game state
      const currentState = this.game.getGameState();
      ErrorHandler.validateGameState(currentState);
      
      // If validation passes, try to reset to playing state
      if (this.game.gameState !== 'playing' && !this.game.isGameEnded()) {
        this.game.gameState = 'playing';
        this.updateMessage('Game state recovered. You can continue playing.');
        this.render();
      }
      
    } catch (error) {
      ErrorHandler.handleGameError(error, {
        action: 'attemptGameStateRecovery',
        currentGameState: this.game?.gameState
      });
      
      // If recovery fails, offer to restart
      this.showRecoveryOptions('restart');
    }
  }

  /**
   * Forces game end with specified winner
   * @param {string} winner - Winner of the game ('player1' or 'player2')
   */
  forceGameEnd(winner) {
    try {
      this.game.gameState = 'ended';
      this.game.winner = winner;
      
      const gameEndResult = {
        type: 'forced_end',
        winner: winner,
        reason: 'Game ended due to error recovery',
        totalRounds: this.game.roundNumber || 0,
        gameEnded: true
      };
      
      this.handleGameEnd(gameEndResult);
      
    } catch (error) {
      ErrorHandler.handleGameError(error, {
        action: 'forceGameEnd',
        winner
      });
    }
  }

  /**
   * Safely updates UI message with error handling
   * @param {string} message - Message to display
   */
  updateMessage(message) {
    try {
      if (this.elements.gameMessage) {
        this.elements.gameMessage.textContent = message;
      } else {
        // Fallback: create temporary message element
        const tempMessage = document.createElement('div');
        tempMessage.className = 'temp-message';
        tempMessage.textContent = message;
        document.body.appendChild(tempMessage);
        
        setTimeout(() => {
          if (tempMessage.parentNode) {
            tempMessage.remove();
          }
        }, 5000);
      }
    } catch (error) {
      ErrorHandler.handleUIError(error, {
        action: 'updateMessage',
        message
      });
    }
  }

  /**
   * Safely announces to screen reader with error handling
   * @param {string} message - Message to announce
   * @param {string} type - Type of announcement
   */
  announceToScreenReader(message, type = 'general') {
    try {
      if (this.elements.srAnnouncements) {
        this.elements.srAnnouncements.textContent = message;
      } else {
        // Fallback: create temporary announcement element
        const tempAnnouncement = document.createElement('div');
        tempAnnouncement.className = 'sr-only';
        tempAnnouncement.setAttribute('aria-live', 'polite');
        tempAnnouncement.textContent = message;
        document.body.appendChild(tempAnnouncement);
        
        setTimeout(() => {
          if (tempAnnouncement.parentNode) {
            tempAnnouncement.remove();
          }
        }, 3000);
      }
    } catch (error) {
      ErrorHandler.handleUIError(error, {
        action: 'announceToScreenReader',
        message,
        type
      });
    }
  }
}

export default GameView;