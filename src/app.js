/**
 * Main application entry point for the War Card Game
 * Initializes and coordinates all game components
 */

// Import game components
import WarGame from './game/WarGame.js';
import GameState from './game/GameState.js';
import GameView from './components/GameView.js';
import EventEmitter from './utils/EventEmitter.js';

/**
 * Main application class that coordinates all game components
 */
class WarCardGameApp {
  constructor() {
    this.warGame = null;
    this.gameState = null;
    this.gameView = null;
    this.eventEmitter = new EventEmitter();
    
    this.initialize();
  }

  /**
   * Initializes the application
   */
  initialize() {
    try {
      // Wait for DOM to be ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.initializeComponents());
      } else {
        this.initializeComponents();
      }
    } catch (error) {
      console.error('Error initializing War Card Game:', error);
      this.showError('Failed to initialize game. Please refresh the page.');
    }
  }

  /**
   * Initializes all game components
   */
  initializeComponents() {
    try {
      // Create game instances
      this.warGame = new WarGame();
      this.gameState = new GameState();
      
      // Create UI components
      this.gameView = new GameView(this.warGame, this.gameState);
      
      // Set up event listeners
      this.setupEventListeners();
      
      console.log('War Card Game initialized successfully');
      
    } catch (error) {
      console.error('Error initializing game components:', error);
      this.showError('Failed to initialize game components. Please refresh the page.');
    }
  }

  /**
   * Sets up global event listeners
   */
  setupEventListeners() {
    // Handle window resize for responsive design
    window.addEventListener('resize', this.handleResize.bind(this));
    
    // Handle visibility change (pause/resume game when tab is hidden/shown)
    document.addEventListener('visibilitychange', this.handleVisibilityChange.bind(this));
    
    // Handle keyboard shortcuts
    document.addEventListener('keydown', this.handleKeyboardShortcuts.bind(this));
    
    // Handle errors
    window.addEventListener('error', this.handleGlobalError.bind(this));
    window.addEventListener('unhandledrejection', this.handleUnhandledRejection.bind(this));
  }

  /**
   * Handles window resize events
   */
  handleResize() {
    // Debounce resize events
    clearTimeout(this.resizeTimeout);
    this.resizeTimeout = setTimeout(() => {
      this.eventEmitter.emit('window:resize');
    }, 250);
  }

  /**
   * Handles visibility change events
   */
  handleVisibilityChange() {
    if (document.hidden) {
      this.eventEmitter.emit('app:pause');
    } else {
      this.eventEmitter.emit('app:resume');
    }
  }

  /**
   * Handles keyboard shortcuts
   * @param {KeyboardEvent} event - Keyboard event
   */
  handleKeyboardShortcuts(event) {
    // Only handle shortcuts when not typing in input fields
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
      return;
    }

    switch (event.key) {
      case 'n':
      case 'N':
        // Start new game
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault();
          const startBtn = document.getElementById('start-game-btn');
          if (startBtn && !startBtn.disabled) {
            startBtn.click();
          }
        }
        break;
        
      case ' ':
      case 'Enter':
        // Play card (if space or enter is pressed and no button is focused)
        if (!document.activeElement || document.activeElement === document.body) {
          event.preventDefault();
          const playBtn = document.getElementById('play-card-btn');
          if (playBtn && !playBtn.disabled) {
            playBtn.click();
          }
        }
        break;
        
      case 'Escape':
        // Clear focus from any focused element
        if (document.activeElement) {
          document.activeElement.blur();
        }
        break;
    }
  }

  /**
   * Handles global JavaScript errors
   * @param {ErrorEvent} event - Error event
   */
  handleGlobalError(event) {
    console.error('Global error:', event.error);
    this.showError('An unexpected error occurred. The game may not function properly.');
  }

  /**
   * Handles unhandled promise rejections
   * @param {PromiseRejectionEvent} event - Promise rejection event
   */
  handleUnhandledRejection(event) {
    console.error('Unhandled promise rejection:', event.reason);
    this.showError('An unexpected error occurred. The game may not function properly.');
  }

  /**
   * Shows an error message to the user
   * @param {string} message - Error message to display
   */
  showError(message) {
    const gameMessage = document.getElementById('game-message');
    if (gameMessage) {
      gameMessage.textContent = message;
      gameMessage.style.color = 'var(--color-danger, #dc2626)';
    }
    
    // Also announce to screen readers
    const srAnnouncements = document.getElementById('sr-announcements');
    if (srAnnouncements) {
      srAnnouncements.textContent = `Error: ${message}`;
    }
  }

  /**
   * Gets the current game state
   * @returns {Object} Current game state
   */
  getGameState() {
    return this.gameState ? this.gameState.getState() : null;
  }

  /**
   * Gets the WarGame instance
   * @returns {WarGame} WarGame instance
   */
  getWarGame() {
    return this.warGame;
  }

  /**
   * Gets the GameView instance
   * @returns {GameView} GameView instance
   */
  getGameView() {
    return this.gameView;
  }

  /**
   * Destroys the application and cleans up resources
   */
  destroy() {
    try {
      // Clear timeouts
      if (this.resizeTimeout) {
        clearTimeout(this.resizeTimeout);
      }
      
      // Remove event listeners
      window.removeEventListener('resize', this.handleResize.bind(this));
      document.removeEventListener('visibilitychange', this.handleVisibilityChange.bind(this));
      document.removeEventListener('keydown', this.handleKeyboardShortcuts.bind(this));
      window.removeEventListener('error', this.handleGlobalError.bind(this));
      window.removeEventListener('unhandledrejection', this.handleUnhandledRejection.bind(this));
      
      // Destroy components
      if (this.gameView) {
        this.gameView.destroy();
      }
      
      // Clear references
      this.warGame = null;
      this.gameState = null;
      this.gameView = null;
      this.eventEmitter.removeAllListeners();
      
    } catch (error) {
      console.error('Error during app cleanup:', error);
    }
  }
}

// Initialize the application when the script loads
let app;

try {
  app = new WarCardGameApp();
  
  // Make app available globally for debugging
  if (typeof window !== 'undefined') {
    window.WarCardGameApp = app;
  }
  
} catch (error) {
  console.error('Failed to create War Card Game application:', error);
}

export default WarCardGameApp;