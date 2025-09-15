import ErrorHandler from '../utils/ErrorHandler.js';

/**
 * CardComponent - Handles DOM representation and animations for playing cards
 */
class CardComponent {
  /**
   * Creates a new CardComponent instance
   * @param {Card} card - The card object to represent
   * @param {HTMLElement} container - The container element to append the card to
   * @param {Object} options - Configuration options
   * @param {boolean} options.faceUp - Whether the card should be face up initially
   * @param {boolean} options.interactive - Whether the card should be interactive
   */
  constructor(card, container, options = {}) {
    this.card = card;
    this.container = container;
    this.options = {
      faceUp: true,
      interactive: false,
      ...options
    };
    
    this.element = null;
    this.isFlipped = false;
    this.isAnimating = false;
    
    this.createElement();
    this.attachToContainer();
  }

  /**
   * Creates the DOM element for the card
   * @returns {HTMLElement} The created card element
   */
  createElement() {
    const cardElement = document.createElement('div');
    cardElement.className = this.getCardClasses();
    cardElement.setAttribute('role', 'img');
    cardElement.setAttribute('aria-label', this.getAriaLabel());
    
    // Add unique ID for tracking
    cardElement.id = `card-${this.card.suit}-${this.card.rank}-${Date.now()}`;
    
    if (this.options.interactive) {
      cardElement.setAttribute('tabindex', '0');
      cardElement.setAttribute('role', 'button');
      
      // Add keyboard event listeners for interactive cards
      cardElement.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          // Trigger click event for keyboard activation
          cardElement.click();
        }
      });
      
      // Add focus and blur handlers for better accessibility
      cardElement.addEventListener('focus', () => {
        this.announceToScreenReader(`Focused on ${this.getAriaLabel()}`);
      });
    }
    
    // Create card content
    if (this.options.faceUp) {
      this.createFaceUpContent(cardElement);
    } else {
      this.createFaceDownContent(cardElement);
    }
    
    this.element = cardElement;
    return cardElement;
  }

  /**
   * Creates the face-up content for the card
   * @param {HTMLElement} cardElement - The card element to populate
   */
  createFaceUpContent(cardElement) {
    // Top rank and suit
    const topRank = document.createElement('div');
    topRank.className = 'card-rank card-rank-top';
    topRank.textContent = this.card.rank;
    topRank.setAttribute('aria-hidden', 'true');
    
    const topSuit = document.createElement('div');
    topSuit.className = 'card-suit card-suit-top';
    topSuit.textContent = this.getSuitSymbol();
    topSuit.setAttribute('aria-hidden', 'true');
    
    // Center suit (larger)
    const centerSuit = document.createElement('div');
    centerSuit.className = 'card-suit card-suit-center';
    centerSuit.textContent = this.getSuitSymbol();
    centerSuit.setAttribute('aria-hidden', 'true');
    
    // Bottom rank and suit (rotated)
    const bottomRank = document.createElement('div');
    bottomRank.className = 'card-rank card-rank-bottom';
    bottomRank.textContent = this.card.rank;
    bottomRank.setAttribute('aria-hidden', 'true');
    
    const bottomSuit = document.createElement('div');
    bottomSuit.className = 'card-suit card-suit-bottom';
    bottomSuit.textContent = this.getSuitSymbol();
    bottomSuit.setAttribute('aria-hidden', 'true');
    
    cardElement.appendChild(topRank);
    cardElement.appendChild(topSuit);
    cardElement.appendChild(centerSuit);
    cardElement.appendChild(bottomRank);
    cardElement.appendChild(bottomSuit);
  }

  /**
   * Creates the face-down content for the card
   * @param {HTMLElement} cardElement - The card element to populate
   */
  createFaceDownContent(cardElement) {
    cardElement.classList.add('card-back');
    
    const backContent = document.createElement('div');
    backContent.className = 'card-back-content';
    backContent.textContent = '🂠';
    backContent.setAttribute('aria-hidden', 'true');
    
    cardElement.appendChild(backContent);
  }

  /**
   * Gets the appropriate CSS classes for the card
   * @returns {string} Space-separated CSS classes
   */
  getCardClasses() {
    const classes = ['card'];
    
    // Add color class based on suit
    if (this.card.suit === 'hearts' || this.card.suit === 'diamonds') {
      classes.push('red');
    } else {
      classes.push('black');
    }
    
    // Add suit class
    classes.push(`suit-${this.card.suit}`);
    
    // Add rank class (safely handle undefined rank)
    if (this.card.rank) {
      classes.push(`rank-${this.card.rank.toLowerCase()}`);
    }
    
    if (!this.options.faceUp) {
      classes.push('face-down');
    }
    
    if (this.options.interactive) {
      classes.push('interactive');
    }
    
    return classes.join(' ');
  }

  /**
   * Gets the suit symbol for display
   * @returns {string} Unicode suit symbol
   */
  getSuitSymbol() {
    const symbols = {
      'hearts': '♥',
      'diamonds': '♦',
      'clubs': '♣',
      'spades': '♠'
    };
    return symbols[this.card.suit] || '?';
  }

  /**
   * Gets the ARIA label for accessibility
   * @returns {string} Descriptive label for screen readers
   */
  getAriaLabel() {
    if (!this.options.faceUp) {
      return 'Face down playing card';
    }
    return `${this.card.toString()}`;
  }

  /**
   * Attaches the card element to its container
   */
  attachToContainer() {
    if (this.container && this.element) {
      this.container.appendChild(this.element);
    }
  }

  /**
   * Removes the card element from its container
   */
  removeFromContainer() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
  }

  /**
   * Flips the card with animation
   * @param {boolean} faceUp - Whether to flip face up or face down
   * @returns {Promise} Promise that resolves when animation completes
   */
  async flip(faceUp = !this.options.faceUp) {
    if (this.isAnimating) {
      return Promise.resolve();
    }

    this.isAnimating = true;
    
    return new Promise((resolve) => {
      try {
        // Validate element exists
        if (!this.element || !this.element.parentNode) {
          throw new Error('Card element not available for animation');
        }

        // Add flip animation class
        this.element.classList.add('card-flip');
        
        // Update ARIA label for screen readers
        const announcement = faceUp ? 
          `Card revealed: ${this.card.toString()}` : 
          'Card turned face down';
        this.announceToScreenReader(announcement);
        
        // Set up animation timeout fallback
        const animationTimeout = setTimeout(() => {
          ErrorHandler.handleEdgeCase('animation_timeout', {
            animation: 'card_flip',
            duration: 300,
            cardId: this.element?.id
          });
          
          this.handleAnimationFallback(faceUp);
          resolve();
        }, 500); // 200ms buffer beyond expected 300ms
        
        // Wait for half the animation to change content
        setTimeout(() => {
          try {
            // Clear existing content
            this.element.innerHTML = '';
            this.element.className = this.getCardClasses();
            
            // Update face up state
            this.options.faceUp = faceUp;
            
            // Recreate content
            if (faceUp) {
              this.createFaceUpContent(this.element);
            } else {
              this.createFaceDownContent(this.element);
            }
            
            // Update ARIA label
            this.element.setAttribute('aria-label', this.getAriaLabel());
          } catch (contentError) {
            ErrorHandler.handleAnimationError(contentError, {
              action: 'flip_content_update',
              faceUp,
              cardId: this.element?.id
            });
          }
        }, 150); // Half of the 300ms animation
        
        // Remove animation class when complete
        setTimeout(() => {
          clearTimeout(animationTimeout);
          
          try {
            if (this.element && this.element.classList) {
              this.element.classList.remove('card-flip');
            }
            this.isAnimating = false;
            this.isFlipped = faceUp;
            resolve();
          } catch (cleanupError) {
            ErrorHandler.handleAnimationError(cleanupError, {
              action: 'flip_cleanup',
              cardId: this.element?.id
            });
            this.handleAnimationFallback(faceUp);
            resolve();
          }
        }, 300);
        
      } catch (error) {
        const errorResult = ErrorHandler.handleAnimationError(error, {
          action: 'card_flip',
          faceUp,
          cardId: this.element?.id
        });
        
        this.handleAnimationFallback(faceUp);
        resolve();
      }
    });
  }

  /**
   * Handles animation fallback when animations fail
   * @param {boolean} faceUp - Target face up state
   */
  handleAnimationFallback(faceUp) {
    try {
      // Immediately update to target state without animation
      this.isAnimating = false;
      this.isFlipped = faceUp;
      this.options.faceUp = faceUp;
      
      if (this.element) {
        // Remove any animation classes
        this.element.classList.remove('card-flip', 'card-slide-in', 'card-slide-out');
        
        // Update content immediately
        this.element.innerHTML = '';
        this.element.className = this.getCardClasses();
        
        if (faceUp) {
          this.createFaceUpContent(this.element);
        } else {
          this.createFaceDownContent(this.element);
        }
        
        this.element.setAttribute('aria-label', this.getAriaLabel());
      }
    } catch (fallbackError) {
      ErrorHandler.handleUIError(fallbackError, {
        action: 'animation_fallback',
        cardId: this.element?.id
      });
    }
  }

  /**
   * Moves the card to a target element with animation
   * @param {HTMLElement} targetElement - The element to move the card to
   * @param {Object} options - Animation options
   * @returns {Promise} Promise that resolves when animation completes
   */
  async moveTo(targetElement, options = {}) {
    if (this.isAnimating || !targetElement) {
      return Promise.resolve();
    }

    const {
      duration = 500,
      removeAfter = false,
      onComplete = null
    } = options;

    this.isAnimating = true;

    return new Promise((resolve) => {
      // Get current and target positions
      const currentRect = this.element.getBoundingClientRect();
      const targetRect = targetElement.getBoundingClientRect();
      
      // Calculate movement distance
      const deltaX = targetRect.left - currentRect.left;
      const deltaY = targetRect.top - currentRect.top;
      
      // Apply transform for smooth movement
      this.element.style.transition = `transform ${duration}ms ease-in-out`;
      this.element.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
      this.element.style.zIndex = '1000';
      
      // Announce movement to screen readers
      this.announceToScreenReader(`${this.card.toString()} moved`);
      
      setTimeout(() => {
        // Reset styles
        this.element.style.transition = '';
        this.element.style.transform = '';
        this.element.style.zIndex = '';
        
        // Move to target container if specified
        if (removeAfter) {
          this.removeFromContainer();
        } else {
          targetElement.appendChild(this.element);
        }
        
        this.isAnimating = false;
        
        if (onComplete) {
          onComplete();
        }
        
        resolve();
      }, duration);
    });
  }

  /**
   * Highlights the card (e.g., when it wins a round)
   * @param {string} type - Type of highlight ('winner', 'loser', 'war')
   * @param {number} duration - Duration of highlight in milliseconds
   * @returns {Promise} Promise that resolves when highlight completes
   */
  async highlight(type = 'winner', duration = 500) {
    if (this.isAnimating) return Promise.resolve();
    
    this.isAnimating = true;
    
    return new Promise((resolve) => {
      const highlightClass = `highlight-${type}`;
      
      // Add enhanced animation classes based on type
      if (type === 'winner') {
        this.element.classList.add('winner-glow');
      } else if (type === 'loser') {
        this.element.classList.add('loser-fade');
      } else if (type === 'war') {
        this.element.classList.add('highlight-war');
      }
      
      this.element.classList.add(highlightClass);
      
      // Announce highlight to screen readers
      const messages = {
        winner: `${this.card.toString()} wins the round`,
        loser: `${this.card.toString()} loses the round`,
        war: `${this.card.toString()} in war scenario`
      };
      
      this.announceToScreenReader(messages[type] || `${this.card.toString()} highlighted`);
      
      setTimeout(() => {
        this.element.classList.remove(highlightClass);
        if (type === 'winner') {
          this.element.classList.remove('winner-glow');
        } else if (type === 'loser') {
          this.element.classList.remove('loser-fade');
        } else if (type === 'war') {
          this.element.classList.remove('highlight-war');
        }
        
        this.isAnimating = false;
        resolve();
      }, duration);
    });
  }

  /**
   * Announces text to screen readers using ARIA live region
   * @param {string} message - Message to announce
   * @param {string} urgency - 'polite' or 'assertive'
   */
  announceToScreenReader(message, urgency = 'polite') {
    // Find or create ARIA live region
    let liveRegion = document.getElementById('card-announcements');
    if (!liveRegion) {
      liveRegion = document.createElement('div');
      liveRegion.id = 'card-announcements';
      liveRegion.setAttribute('aria-live', urgency);
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.className = 'sr-only';
      document.body.appendChild(liveRegion);
    }
    
    // Update urgency if needed
    liveRegion.setAttribute('aria-live', urgency);
    
    // Clear and set new message
    liveRegion.textContent = '';
    setTimeout(() => {
      liveRegion.textContent = message;
    }, 100);
  }

  /**
   * Animates card collection to winner's deck
   * @param {HTMLElement} targetDeck - The target deck element
   * @returns {Promise} Promise that resolves when animation completes
   */
  async collectToWinner(targetDeck) {
    if (this.isAnimating || !targetDeck) {
      return Promise.resolve();
    }

    this.isAnimating = true;

    return new Promise((resolve) => {
      // Add collection animation
      this.element.classList.add('card-collect-to-winner');
      
      // Announce collection to screen readers
      this.announceToScreenReader(`${this.card.toString()} collected`);
      
      setTimeout(() => {
        // Trigger deck pulse animation
        targetDeck.classList.add('deck-receiving');
        setTimeout(() => {
          targetDeck.classList.remove('deck-receiving');
        }, 300);
        
        // Remove card after animation
        this.removeFromContainer();
        this.isAnimating = false;
        resolve();
      }, 450);
    });
  }

  /**
   * Animates card entrance with slide-in effect
   * @returns {Promise} Promise that resolves when animation completes
   */
  async slideIn() {
    if (this.isAnimating) return Promise.resolve();
    
    this.isAnimating = true;
    
    return new Promise((resolve) => {
      this.element.classList.add('card-slide-in');
      
      setTimeout(() => {
        this.element.classList.remove('card-slide-in');
        this.isAnimating = false;
        resolve();
      }, 350);
    });
  }

  /**
   * Animates card exit with slide-out effect
   * @returns {Promise} Promise that resolves when animation completes
   */
  async slideOut() {
    if (this.isAnimating) return Promise.resolve();
    
    this.isAnimating = true;
    
    return new Promise((resolve) => {
      this.element.classList.add('card-slide-out');
      
      setTimeout(() => {
        this.removeFromContainer();
        this.isAnimating = false;
        resolve();
      }, 300);
    });
  }

  /**
   * Destroys the card component and cleans up resources
   */
  destroy() {
    if (this.element) {
      this.removeFromContainer();
      this.element = null;
    }
    this.card = null;
    this.container = null;
  }

  /**
   * Gets the current state of the card component
   * @returns {Object} Current state object
   */
  getState() {
    return {
      card: this.card,
      faceUp: this.options.faceUp,
      isFlipped: this.isFlipped,
      isAnimating: this.isAnimating,
      interactive: this.options.interactive
    };
  }
}

export default CardComponent;