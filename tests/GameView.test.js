import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import GameView from '../src/components/GameView.js';
import WarGame from '../src/game/WarGame.js';
import GameState from '../src/game/GameState.js';

// Mock DOM elements
const createMockElement = (id) => {
  const element = {
    id,
    textContent: '',
    innerHTML: '',
    disabled: false,
    classList: {
      add: vi.fn(),
      remove: vi.fn(),
      contains: vi.fn()
    },
    setAttribute: vi.fn(),
    getAttribute: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    appendChild: vi.fn(),
    removeChild: vi.fn(),
    parentNode: null,
    parentElement: {
      setAttribute: vi.fn()
    }
  };
  return element;
};

// Mock document.getElementById
const mockElements = {
  'start-game-btn': createMockElement('start-game-btn'),
  'play-card-btn': createMockElement('play-card-btn'),
  'game-message': createMockElement('game-message'),
  'round-results': createMockElement('round-results'),
  'sr-announcements': createMockElement('sr-announcements'),
  'player-card-count': createMockElement('player-card-count'),
  'computer-card-count': createMockElement('computer-card-count'),
  'player-played-card': createMockElement('player-played-card'),
  'computer-played-card': createMockElement('computer-played-card'),
  'war-cards': createMockElement('war-cards')
};

// Mock CardComponent
global.CardComponent = class MockCardComponent {
  constructor(card, container, options = {}) {
    this.card = card;
    this.container = container;
    this.options = options;
    this.element = createMockElement('card');
  }
  
  flip(faceUp) {
    return Promise.resolve();
  }
  
  highlight(type) {
    return Promise.resolve();
  }
  
  destroy() {
    // Mock cleanup
  }
};

describe('GameView', () => {
  let gameView;
  let warGame;
  let gameState;

  beforeEach(() => {
    // Mock document.getElementById
    global.document = {
      getElementById: vi.fn((id) => mockElements[id] || null),
      createElement: vi.fn(() => createMockElement('div')),
      body: {
        appendChild: vi.fn()
      }
    };

    // Reset all mock functions
    Object.values(mockElements).forEach(element => {
      Object.values(element).forEach(prop => {
        if (typeof prop === 'function' && prop.mockReset) {
          prop.mockReset();
        }
      });
    });

    warGame = new WarGame();
    gameState = new GameState();
  });

  afterEach(() => {
    if (gameView) {
      gameView.destroy();
    }
  });

  describe('Constructor', () => {
    it('should create GameView instance with required dependencies', () => {
      gameView = new GameView(warGame, gameState);
      
      expect(gameView.game).toBe(warGame);
      expect(gameView.gameState).toBe(gameState);
      expect(gameView.elements).toBeDefined();
      expect(gameView.cardComponents).toBeDefined();
      expect(gameView.isAnimating).toBe(false);
    });

    it('should initialize DOM elements correctly', () => {
      gameView = new GameView(warGame, gameState);
      
      expect(document.getElementById).toHaveBeenCalledWith('start-game-btn');
      expect(document.getElementById).toHaveBeenCalledWith('play-card-btn');
      expect(document.getElementById).toHaveBeenCalledWith('game-message');
      expect(gameView.elements.startGameBtn).toBe(mockElements['start-game-btn']);
    });

    it('should bind event listeners to buttons', () => {
      gameView = new GameView(warGame, gameState);
      
      expect(mockElements['start-game-btn'].addEventListener).toHaveBeenCalledWith('click', expect.any(Function));
      expect(mockElements['play-card-btn'].addEventListener).toHaveBeenCalledWith('click', expect.any(Function));
    });

    it('should throw error if required elements are missing', () => {
      // Mock missing element
      document.getElementById = vi.fn((id) => {
        if (id === 'start-game-btn') return null;
        return mockElements[id] || null;
      });

      expect(() => {
        gameView = new GameView(warGame, gameState);
      }).toThrow('Missing required DOM elements: startGameBtn');
    });
  });

  describe('Game State Management', () => {
    beforeEach(() => {
      gameView = new GameView(warGame, gameState);
    });

    it('should update card counts correctly', () => {
      gameView.updateCardCounts(20, 32);
      
      expect(mockElements['player-card-count'].textContent).toBe(20);
      expect(mockElements['computer-card-count'].textContent).toBe(32);
    });

    it('should update game message', () => {
      const message = 'Test message';
      gameView.updateMessage(message);
      
      expect(mockElements['game-message'].textContent).toBe(message);
    });

    it('should update button states based on game phase', () => {
      // Test waiting phase
      gameView.updateButtonStates('waiting');
      expect(mockElements['start-game-btn'].disabled).toBe(false);
      expect(mockElements['play-card-btn'].disabled).toBe(true);

      // Test playing phase
      gameView.updateButtonStates('playing');
      expect(mockElements['start-game-btn'].disabled).toBe(true);
      expect(mockElements['play-card-btn'].disabled).toBe(false);

      // Test ended phase
      gameView.updateButtonStates('ended');
      expect(mockElements['start-game-btn'].disabled).toBe(false);
      expect(mockElements['play-card-btn'].disabled).toBe(true);
    });
  });

  describe('Event Handling', () => {
    beforeEach(() => {
      gameView = new GameView(warGame, gameState);
      vi.spyOn(gameView, 'announceToScreenReader').mockImplementation(() => {});
    });

    it('should handle start game correctly', async () => {
      vi.spyOn(warGame, 'startNewGame').mockReturnValue({
        player1: { cardCount: 26 },
        player2: { cardCount: 26 }
      });

      await gameView.handleStartGame();

      expect(warGame.startNewGame).toHaveBeenCalled();
      expect(gameView.announceToScreenReader).toHaveBeenCalledWith(
        'New game started. You have 26 cards, computer has 26 cards.'
      );
    });

    it('should handle play card when game is in progress', async () => {
      // Set up game in progress
      vi.spyOn(warGame, 'isGameInProgress').mockReturnValue(true);
      vi.spyOn(warGame, 'playRound').mockReturnValue({
        roundNumber: 1,
        player1Card: { toString: () => 'Ace of Spades', compareTo: () => 1 },
        player2Card: { toString: () => 'King of Hearts', compareTo: () => -1 },
        winner: 'player1',
        isWar: false,
        gameEnded: false
      });
      vi.spyOn(warGame, 'getGameState').mockReturnValue({
        player1: { cardCount: 27 },
        player2: { cardCount: 25 }
      });

      await gameView.handlePlayCard();

      expect(warGame.playRound).toHaveBeenCalled();
    });

    it('should not handle play card when animating', async () => {
      gameView.isAnimating = true;
      vi.spyOn(warGame, 'playRound');

      await gameView.handlePlayCard();

      expect(warGame.playRound).not.toHaveBeenCalled();
    });
  });

  describe('Card Display', () => {
    beforeEach(() => {
      gameView = new GameView(warGame, gameState);
    });

    it('should clear played cards correctly', () => {
      // Set up mock card components
      const mockCard1 = { destroy: vi.fn() };
      const mockCard2 = { destroy: vi.fn() };
      gameView.cardComponents.player1 = mockCard1;
      gameView.cardComponents.player2 = mockCard2;

      gameView.clearPlayedCards();

      expect(mockCard1.destroy).toHaveBeenCalled();
      expect(mockCard2.destroy).toHaveBeenCalled();
      expect(gameView.cardComponents.player1).toBeNull();
      expect(gameView.cardComponents.player2).toBeNull();
    });

    it('should clear war cards correctly', () => {
      const mockWarElement = { parentNode: { removeChild: vi.fn() } };
      gameView.cardComponents.warCards = [mockWarElement];

      gameView.clearWarCards();

      expect(mockWarElement.parentNode.removeChild).toHaveBeenCalledWith(mockWarElement);
      expect(gameView.cardComponents.warCards).toEqual([]);
    });
  });

  describe('Message Generation', () => {
    beforeEach(() => {
      gameView = new GameView(warGame, gameState);
    });

    it('should generate correct round message', () => {
      const roundResult = {
        roundNumber: 5,
        winner: 'player1',
        player1Card: { toString: () => 'Ace of Spades' }
      };

      const message = gameView.getRoundMessage(roundResult);
      expect(message).toBe('You won round 5 with Ace of Spades');
    });

    it('should generate correct game end message', () => {
      const gameEndResult = {
        winner: 'player2',
        totalRounds: 15
      };

      const message = gameView.getGameEndMessage(gameEndResult);
      expect(message).toBe('Game Over! Computer won after 15 rounds.');
    });
  });

  describe('Accessibility', () => {
    beforeEach(() => {
      gameView = new GameView(warGame, gameState);
    });

    it('should announce messages to screen readers', () => {
      const message = 'Test announcement';
      
      gameView.announceToScreenReader(message);
      
      // Should clear first, then set message after delay
      expect(mockElements['sr-announcements'].textContent).toBe('');
      
      // Test that setTimeout was called (we can't easily test the delayed execution in unit tests)
      // In a real scenario, this would be tested with integration tests
    });

    it('should update ARIA labels for card counts', () => {
      gameView.updateCardCounts(15, 37);
      
      expect(mockElements['player-card-count'].parentElement.setAttribute)
        .toHaveBeenCalledWith('aria-label', 'You have 15 cards');
      expect(mockElements['computer-card-count'].parentElement.setAttribute)
        .toHaveBeenCalledWith('aria-label', 'Computer has 37 cards');
    });
  });

  describe('Cleanup', () => {
    beforeEach(() => {
      gameView = new GameView(warGame, gameState);
    });

    it('should clean up resources when destroyed', () => {
      vi.spyOn(gameView, 'clearPlayedCards');
      vi.spyOn(gameView, 'clearWarCards');

      gameView.destroy();

      expect(gameView.clearPlayedCards).toHaveBeenCalled();
      expect(gameView.clearWarCards).toHaveBeenCalled();
      expect(gameView.elements).toEqual({});
      expect(gameView.game).toBeNull();
      expect(gameView.gameState).toBeNull();
    });
  });
});