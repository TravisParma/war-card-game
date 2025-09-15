import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import Card from '../src/game/Card.js';
import CardComponent from '../src/components/CardComponent.js';

// Mock DOM environment
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');
global.document = dom.window.document;
global.window = dom.window;
global.HTMLElement = dom.window.HTMLElement;

describe('CardComponent', () => {
  let card;
  let container;
  let cardComponent;

  beforeEach(() => {
    // Create a fresh DOM container for each test
    container = document.createElement('div');
    container.id = 'test-container';
    document.body.appendChild(container);
    
    // Create a test card
    card = new Card('hearts', 'A');
  });

  afterEach(() => {
    // Clean up after each test
    if (cardComponent) {
      cardComponent.destroy();
      cardComponent = null;
    }
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
    
    // Clean up any ARIA live regions
    const liveRegion = document.getElementById('card-announcements');
    if (liveRegion) {
      liveRegion.parentNode.removeChild(liveRegion);
    }
  });

  describe('Constructor and Initialization', () => {
    it('should create a CardComponent with default options', () => {
      cardComponent = new CardComponent(card, container);
      
      expect(cardComponent.card).toBe(card);
      expect(cardComponent.container).toBe(container);
      expect(cardComponent.options.faceUp).toBe(true);
      expect(cardComponent.options.interactive).toBe(false);
      expect(cardComponent.element).toBeTruthy();
      expect(cardComponent.isFlipped).toBe(false);
      expect(cardComponent.isAnimating).toBe(false);
    });

    it('should create a CardComponent with custom options', () => {
      const options = { faceUp: false, interactive: true };
      cardComponent = new CardComponent(card, container, options);
      
      expect(cardComponent.options.faceUp).toBe(false);
      expect(cardComponent.options.interactive).toBe(true);
    });

    it('should attach the card element to the container', () => {
      cardComponent = new CardComponent(card, container);
      
      expect(container.children.length).toBe(1);
      expect(container.children[0]).toBe(cardComponent.element);
    });
  });

  describe('DOM Element Creation', () => {
    it('should create a card element with proper classes for red cards', () => {
      const redCard = new Card('hearts', 'K');
      cardComponent = new CardComponent(redCard, container);
      
      const element = cardComponent.element;
      expect(element.classList.contains('card')).toBe(true);
      expect(element.classList.contains('red')).toBe(true);
      expect(element.classList.contains('suit-hearts')).toBe(true);
      expect(element.classList.contains('rank-k')).toBe(true);
    });

    it('should create a card element with proper classes for black cards', () => {
      const blackCard = new Card('spades', '7');
      cardComponent = new CardComponent(blackCard, container);
      
      const element = cardComponent.element;
      expect(element.classList.contains('card')).toBe(true);
      expect(element.classList.contains('black')).toBe(true);
      expect(element.classList.contains('suit-spades')).toBe(true);
      expect(element.classList.contains('rank-7')).toBe(true);
    });

    it('should create interactive card when specified', () => {
      cardComponent = new CardComponent(card, container, { interactive: true });
      
      const element = cardComponent.element;
      expect(element.classList.contains('interactive')).toBe(true);
      expect(element.getAttribute('tabindex')).toBe('0');
      expect(element.getAttribute('role')).toBe('button');
    });

    it('should create face-down card when specified', () => {
      cardComponent = new CardComponent(card, container, { faceUp: false });
      
      const element = cardComponent.element;
      expect(element.classList.contains('face-down')).toBe(true);
      expect(element.classList.contains('card-back')).toBe(true);
    });
  });

  describe('Accessibility Features', () => {
    it('should have proper ARIA attributes for face-up cards', () => {
      cardComponent = new CardComponent(card, container);
      
      const element = cardComponent.element;
      expect(element.getAttribute('role')).toBe('img');
      expect(element.getAttribute('aria-label')).toBe('Ace of Hearts');
    });

    it('should have proper ARIA attributes for face-down cards', () => {
      cardComponent = new CardComponent(card, container, { faceUp: false });
      
      const element = cardComponent.element;
      expect(element.getAttribute('aria-label')).toBe('Face down playing card');
    });

    it('should have unique ID for tracking', () => {
      cardComponent = new CardComponent(card, container);
      
      const element = cardComponent.element;
      expect(element.id).toMatch(/^card-hearts-A-\d+$/);
    });
  });

  describe('Card Content Creation', () => {
    it('should create face-up content with all elements', () => {
      cardComponent = new CardComponent(card, container);
      
      const element = cardComponent.element;
      const ranks = element.querySelectorAll('.card-rank');
      const suits = element.querySelectorAll('.card-suit');
      
      expect(ranks.length).toBe(2); // top and bottom
      expect(suits.length).toBe(3); // top, center, bottom
      expect(ranks[0].textContent).toBe('A');
      expect(suits[0].textContent).toBe('♥');
    });

    it('should create face-down content', () => {
      cardComponent = new CardComponent(card, container, { faceUp: false });
      
      const element = cardComponent.element;
      const backContent = element.querySelector('.card-back-content');
      
      expect(backContent).toBeTruthy();
      expect(backContent.textContent).toBe('🂠');
    });
  });

  describe('Suit Symbol Mapping', () => {
    it('should return correct symbols for all suits', () => {
      const hearts = new CardComponent(new Card('hearts', 'A'), container);
      const diamonds = new CardComponent(new Card('diamonds', 'A'), container);
      const clubs = new CardComponent(new Card('clubs', 'A'), container);
      const spades = new CardComponent(new Card('spades', 'A'), container);
      
      expect(hearts.getSuitSymbol()).toBe('♥');
      expect(diamonds.getSuitSymbol()).toBe('♦');
      expect(clubs.getSuitSymbol()).toBe('♣');
      expect(spades.getSuitSymbol()).toBe('♠');
    });
  });

  describe('Card Flipping', () => {
    beforeEach(() => {
      cardComponent = new CardComponent(card, container);
      // Mock setTimeout for testing
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should flip card from face-up to face-down', async () => {
      const flipPromise = cardComponent.flip(false);
      
      // Fast-forward through the animation
      vi.advanceTimersByTime(150);
      expect(cardComponent.element.classList.contains('card-back')).toBe(true);
      
      vi.advanceTimersByTime(150);
      await flipPromise;
      
      expect(cardComponent.options.faceUp).toBe(false);
      expect(cardComponent.isFlipped).toBe(false);
      expect(cardComponent.isAnimating).toBe(false);
    });

    it('should flip card from face-down to face-up', async () => {
      cardComponent = new CardComponent(card, container, { faceUp: false });
      
      const flipPromise = cardComponent.flip(true);
      
      // Fast-forward through the animation
      vi.advanceTimersByTime(150);
      expect(cardComponent.element.classList.contains('card-back')).toBe(false);
      
      vi.advanceTimersByTime(150);
      await flipPromise;
      
      expect(cardComponent.options.faceUp).toBe(true);
      expect(cardComponent.isFlipped).toBe(true);
      expect(cardComponent.isAnimating).toBe(false);
    });

    it('should not flip if already animating', async () => {
      cardComponent.isAnimating = true;
      
      const result = await cardComponent.flip();
      expect(result).toBeUndefined();
    });

    it('should add and remove flip animation class', async () => {
      const flipPromise = cardComponent.flip(false);
      
      expect(cardComponent.element.classList.contains('card-flip')).toBe(true);
      
      vi.advanceTimersByTime(300);
      await flipPromise;
      
      expect(cardComponent.element.classList.contains('card-flip')).toBe(false);
    });
  });

  describe('Card Movement', () => {
    let targetElement;

    beforeEach(() => {
      cardComponent = new CardComponent(card, container);
      targetElement = document.createElement('div');
      targetElement.id = 'target';
      document.body.appendChild(targetElement);
      
      // Mock getBoundingClientRect
      cardComponent.element.getBoundingClientRect = vi.fn(() => ({
        left: 0, top: 0, right: 80, bottom: 112
      }));
      targetElement.getBoundingClientRect = vi.fn(() => ({
        left: 100, top: 50, right: 180, bottom: 162
      }));
      
      vi.useFakeTimers();
    });

    afterEach(() => {
      if (targetElement && targetElement.parentNode) {
        targetElement.parentNode.removeChild(targetElement);
      }
      vi.useRealTimers();
    });

    it('should move card to target element', async () => {
      const movePromise = cardComponent.moveTo(targetElement);
      
      expect(cardComponent.isAnimating).toBe(true);
      expect(cardComponent.element.style.transform).toBe('translate(100px, 50px)');
      
      vi.advanceTimersByTime(500);
      await movePromise;
      
      expect(cardComponent.isAnimating).toBe(false);
      expect(targetElement.children[0]).toBe(cardComponent.element);
    });

    it('should remove card after movement if specified', async () => {
      const movePromise = cardComponent.moveTo(targetElement, { removeAfter: true });
      
      vi.advanceTimersByTime(500);
      await movePromise;
      
      expect(cardComponent.element.parentNode).toBeNull();
    });

    it('should not move if already animating', async () => {
      cardComponent.isAnimating = true;
      
      const result = await cardComponent.moveTo(targetElement);
      expect(result).toBeUndefined();
    });

    it('should not move if no target element', async () => {
      const result = await cardComponent.moveTo(null);
      expect(result).toBeUndefined();
    });
  });

  describe('Card Highlighting', () => {
    beforeEach(() => {
      cardComponent = new CardComponent(card, container);
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should add and remove winner highlight', () => {
      cardComponent.highlight('winner', 1000);
      
      expect(cardComponent.element.classList.contains('highlight-winner')).toBe(true);
      
      vi.advanceTimersByTime(1000);
      
      expect(cardComponent.element.classList.contains('highlight-winner')).toBe(false);
    });

    it('should add and remove loser highlight', () => {
      cardComponent.highlight('loser', 500);
      
      expect(cardComponent.element.classList.contains('highlight-loser')).toBe(true);
      
      vi.advanceTimersByTime(500);
      
      expect(cardComponent.element.classList.contains('highlight-loser')).toBe(false);
    });

    it('should add and remove war highlight', () => {
      cardComponent.highlight('war');
      
      expect(cardComponent.element.classList.contains('highlight-war')).toBe(true);
      
      vi.advanceTimersByTime(1000);
      
      expect(cardComponent.element.classList.contains('highlight-war')).toBe(false);
    });

    it('should not highlight if animating', () => {
      cardComponent.isAnimating = true;
      cardComponent.highlight('winner');
      
      expect(cardComponent.element.classList.contains('highlight-winner')).toBe(false);
    });
  });

  describe('Screen Reader Announcements', () => {
    beforeEach(() => {
      cardComponent = new CardComponent(card, container);
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should create ARIA live region for announcements', () => {
      cardComponent.announceToScreenReader('Test message');
      
      const liveRegion = document.getElementById('card-announcements');
      expect(liveRegion).toBeTruthy();
      expect(liveRegion.getAttribute('aria-live')).toBe('polite');
      expect(liveRegion.getAttribute('aria-atomic')).toBe('true');
      expect(liveRegion.classList.contains('sr-only')).toBe(true);
    });

    it('should announce messages to screen reader', () => {
      cardComponent.announceToScreenReader('Test announcement');
      
      vi.advanceTimersByTime(100);
      
      const liveRegion = document.getElementById('card-announcements');
      expect(liveRegion.textContent).toBe('Test announcement');
    });

    it('should reuse existing ARIA live region', () => {
      cardComponent.announceToScreenReader('First message');
      cardComponent.announceToScreenReader('Second message');
      
      const liveRegions = document.querySelectorAll('#card-announcements');
      expect(liveRegions.length).toBe(1);
    });
  });

  describe('Component Lifecycle', () => {
    it('should remove card from container', () => {
      cardComponent = new CardComponent(card, container);
      
      expect(container.children.length).toBe(1);
      
      cardComponent.removeFromContainer();
      
      expect(container.children.length).toBe(0);
    });

    it('should destroy component and clean up resources', () => {
      cardComponent = new CardComponent(card, container);
      
      expect(cardComponent.element).toBeTruthy();
      expect(cardComponent.card).toBeTruthy();
      
      cardComponent.destroy();
      
      expect(cardComponent.element).toBeNull();
      expect(cardComponent.card).toBeNull();
      expect(cardComponent.container).toBeNull();
    });

    it('should get current component state', () => {
      cardComponent = new CardComponent(card, container, { interactive: true });
      
      const state = cardComponent.getState();
      
      expect(state.card).toBe(card);
      expect(state.faceUp).toBe(true);
      expect(state.isFlipped).toBe(false);
      expect(state.isAnimating).toBe(false);
      expect(state.interactive).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle unknown suit gracefully', () => {
      const unknownCard = { suit: 'unknown', rank: 'A', value: 14, toString: () => 'Unknown Card' };
      cardComponent = new CardComponent(unknownCard, container);
      
      expect(cardComponent.getSuitSymbol()).toBe('?');
    });

    it('should handle missing container gracefully', () => {
      cardComponent = new CardComponent(card, null);
      
      expect(cardComponent.container).toBeNull();
      expect(cardComponent.element).toBeTruthy();
    });

    it('should handle removeFromContainer when not attached', () => {
      cardComponent = new CardComponent(card, container);
      cardComponent.element.parentNode.removeChild(cardComponent.element);
      
      // Should not throw error
      expect(() => cardComponent.removeFromContainer()).not.toThrow();
    });
  });
});