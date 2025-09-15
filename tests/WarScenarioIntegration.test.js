/**
 * Integration tests for War Scenario UI and Logic
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import WarGame from '../src/game/WarGame.js';
import GameView from '../src/components/GameView.js';
import GameState from '../src/game/GameState.js';
import Card from '../src/game/Card.js';

// Mock DOM setup
const dom = new JSDOM(`
<!DOCTYPE html>
<html>
<body>
    <div id="start-game-btn"></div>
    <div id="play-card-btn"></div>
    <div id="game-message"></div>
    <div id="round-results"></div>
    <div id="sr-announcements"></div>
    <div id="player-card-count"></div>
    <div id="computer-card-count"></div>
    <div id="player-played-card"></div>
    <div id="computer-played-card"></div>
    <div id="war-cards"></div>
</body>
</html>
`);

global.document = dom.window.document;
global.window = dom.window;
global.HTMLElement = dom.window.HTMLElement;

describe('War Scenario Integration', () => {
  let warGame;
  let gameState;
  let gameView;

  beforeEach(() => {
    // Reset DOM
    document.getElementById('war-cards').innerHTML = '';
    document.getElementById('player-played-card').innerHTML = '';
    document.getElementById('computer-played-card').innerHTML = '';
    
    // Create fresh instances
    warGame = new WarGame();
    gameState = new GameState();
    gameView = new GameView(warGame, gameState);
  });

  describe('War Scenario UI Display', () => {
    it('should display initial war state when cards are tied', async () => {
      // Create tied cards
      const player1Card = new Card('hearts', 'K');
      const player2Card = new Card('spades', 'K');
      
      // Test the initial war state display
      await gameView.displayInitialWarState({
        player1Card,
        player2Card
      });
      
      // Check that war indicator is displayed
      const warIndicator = document.querySelector('.war-indicator.war-declared');
      expect(warIndicator).toBeTruthy();
      expect(warIndicator.textContent).toContain('WAR!');
      expect(warIndicator.textContent).toContain('Cards are tied');
      
      // Check that tied cards are displayed
      const playerCard = document.querySelector('#player-played-card .card');
      const computerCard = document.querySelector('#computer-played-card .card');
      expect(playerCard).toBeTruthy();
      expect(computerCard).toBeTruthy();
    });

    it('should display complete war scenario with face-down and face-up cards', async () => {
      const warResult = {
        type: 'war_resolved',
        winner: 'player1',
        player1FaceUp: new Card('hearts', 'A'),
        player2FaceUp: new Card('clubs', '10'),
        cardsWon: 8
      };
      
      await gameView.displayWarScenario(warResult);
      
      // Check war scenario container exists
      const warContainer = document.querySelector('.war-scenario-container');
      expect(warContainer).toBeTruthy();
      
      // Check player sections exist
      const playerSections = document.querySelectorAll('.war-player-section');
      expect(playerSections.length).toBe(2);
      
      // Check face-down cards are displayed (3 for each player)
      const faceDownCards = document.querySelectorAll('.war-face-down-card');
      expect(faceDownCards.length).toBe(6); // 3 per player
      
      // Check face-up cards are displayed
      const faceUpCards = document.querySelectorAll('.war-face-up-container .card');
      expect(faceUpCards.length).toBe(2);
      
      // Check war status display
      const warStatus = document.querySelector('.war-status');
      expect(warStatus).toBeTruthy();
      expect(warStatus.textContent).toContain('WAR BATTLE');
      expect(warStatus.textContent).toContain('8 cards in play');
    });

    it('should animate war card collection to winner', async () => {
      const warResult = {
        type: 'war_resolved',
        winner: 'player1',
        player1FaceUp: new Card('hearts', 'A'),
        player2FaceUp: new Card('clubs', '10'),
        cardsWon: 8
      };
      
      // First display the war scenario
      await gameView.displayWarScenario(warResult);
      
      // Then animate collection
      const collectionPromise = gameView.animateWarCardCollection(warResult.winner, warResult.cardsWon);
      
      // Check that collection effect is created
      setTimeout(() => {
        const collectionEffect = document.querySelector('.war-collection-effect');
        expect(collectionEffect).toBeTruthy();
        expect(collectionEffect.textContent).toContain('+8 cards');
      }, 100);
      
      await collectionPromise;
      
      // After animation, war cards should be cleared
      const warContainer = document.querySelector('.war-scenario-container');
      expect(warContainer).toBeFalsy();
    });
  });

  describe('War Logic Integration', () => {
    it('should handle war scenario flow from tie to resolution', async () => {
      // Initialize game state to playing first
      gameState.updateState({
        phase: 'playing',
        players: {
          player1: { cardCount: 26 },
          player2: { cardCount: 26 }
        }
      });
      
      // Mock a war scenario by setting up the game state
      warGame.startNewGame();
      
      // Mock the playRound to return a war scenario
      const originalPlayRound = warGame.playRound;
      warGame.playRound = vi.fn().mockReturnValueOnce({
        isWar: true,
        player1Card: new Card('hearts', 'K'),
        player2Card: new Card('spades', 'K'),
        roundNumber: 1
      }).mockReturnValueOnce({
        type: 'war_resolved',
        winner: 'player1',
        player1FaceUp: new Card('hearts', 'A'),
        player2FaceUp: new Card('clubs', '10'),
        cardsWon: 8
      });
      
      // Set up current round for war scenario
      warGame.currentRound = {
        isWar: true,
        player1Card: new Card('hearts', 'K'),
        player2Card: new Card('spades', 'K'),
        roundNumber: 1
      };
      
      // Simulate playing a card that results in war
      await gameView.handlePlayCard();
      
      // Check that war state is set
      expect(gameState.getPhase()).toBe('war');
      
      // Check that war UI is displayed
      const warIndicator = document.querySelector('.war-indicator');
      expect(warIndicator).toBeTruthy();
      
      // Simulate resolving the war
      await gameView.handlePlayCard();
      
      // Check that game returns to playing state
      expect(gameState.getPhase()).toBe('playing');
      
      // Restore original method
      warGame.playRound = originalPlayRound;
    });

    it('should handle multiple consecutive wars', async () => {
      // Initialize game state to playing first
      gameState.updateState({
        phase: 'playing',
        players: {
          player1: { cardCount: 26 },
          player2: { cardCount: 26 }
        }
      });
      
      warGame.startNewGame();
      
      // Mock multiple wars
      const originalPlayRound = warGame.playRound;
      warGame.playRound = vi.fn()
        .mockReturnValueOnce({
          isWar: true,
          player1Card: new Card('hearts', 'K'),
          player2Card: new Card('spades', 'K'),
          roundNumber: 1
        })
        .mockReturnValueOnce({
          type: 'war_resolved',
          winner: 'player1',
          player1FaceUp: new Card('hearts', 'A'),
          player2FaceUp: new Card('clubs', 'A'),
          cardsWon: 8
        })
        .mockReturnValueOnce({
          type: 'war_resolved',
          winner: 'player2',
          player1FaceUp: new Card('diamonds', '7'),
          player2FaceUp: new Card('spades', 'Q'),
          cardsWon: 16
        });
      
      // Set up current round for war scenario
      warGame.currentRound = {
        isWar: true,
        player1Card: new Card('hearts', 'K'),
        player2Card: new Card('spades', 'K'),
        roundNumber: 1
      };
      
      // First war
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('war');
      
      // First resolution (another tie)
      await gameView.handlePlayCard();
      
      // Second resolution (final winner)
      await gameView.handlePlayCard();
      expect(gameState.getPhase()).toBe('playing');
      
      warGame.playRound = originalPlayRound;
    });

    it('should handle insufficient cards during war', async () => {
      // Initialize game state to playing first
      gameState.updateState({
        phase: 'playing',
        players: {
          player1: { cardCount: 3 },
          player2: { cardCount: 49 }
        }
      });
      
      const warResult = {
        type: 'war_insufficient_cards',
        winner: 'player2',
        cardsInPlay: [],
        gameEnded: true,
        totalRounds: 10
      };
      
      await gameView.handleWarScenario(warResult);
      
      // Should handle as game end
      expect(gameState.getPhase()).toBe('ended');
    });
  });

  describe('Accessibility and Screen Reader Support', () => {
    it('should provide proper ARIA labels for war elements', async () => {
      const warResult = {
        type: 'war_resolved',
        winner: 'player1',
        player1FaceUp: new Card('hearts', 'A'),
        player2FaceUp: new Card('clubs', '10'),
        cardsWon: 8
      };
      
      await gameView.displayWarScenario(warResult);
      
      // Check ARIA labels
      const warContainer = document.querySelector('.war-scenario-container');
      expect(warContainer.getAttribute('aria-label')).toContain('War scenario with 8 cards in play');
      
      const faceDownCards = document.querySelectorAll('.war-face-down-card');
      faceDownCards.forEach(card => {
        expect(card.getAttribute('aria-label')).toBe('Face down war card');
      });
    });

    it('should announce war events to screen readers', async () => {
      // Initialize game state to playing first
      gameState.updateState({
        phase: 'playing',
        players: {
          player1: { cardCount: 26 },
          player2: { cardCount: 26 }
        }
      });
      
      const mockAnnounce = vi.spyOn(gameView, 'announceToScreenReader');
      
      // Mock a war scenario result
      const warResult = {
        isWar: true,
        player1Card: new Card('hearts', 'K'),
        player2Card: new Card('spades', 'K'),
        roundNumber: 1
      };
      
      // Set up current round for war scenario
      warGame.currentRound = warResult;
      
      await gameView.handleWarScenario(warResult);
      
      // Should announce war declaration
      expect(mockAnnounce).toHaveBeenCalledWith(
        expect.stringContaining('War declared')
      );
    });
  });

  describe('Visual Indicators and Animations', () => {
    it('should add appropriate CSS classes for war animations', async () => {
      const warResult = {
        type: 'war_resolved',
        winner: 'player1',
        player1FaceUp: new Card('hearts', 'A'),
        player2FaceUp: new Card('clubs', '10'),
        cardsWon: 8
      };
      
      await gameView.displayWarScenario(warResult);
      
      // Check that war scenario container has reveal class
      const warContainer = document.querySelector('.war-scenario-container');
      expect(warContainer.classList.contains('war-scenario-reveal')).toBe(true);
      
      // Check face-down cards have animation delay (check first 3 cards for player 1)
      const faceDownCards = document.querySelectorAll('.war-face-down-card');
      expect(faceDownCards.length).toBe(6); // 3 per player
      
      // Check that animation delays are set (first 3 cards should have delays 0, 100, 200ms)
      for (let i = 0; i < 3; i++) {
        expect(faceDownCards[i].style.animationDelay).toBe(`${i * 100}ms`);
      }
    });

    it('should clear war cards properly after animations', async () => {
      const warResult = {
        type: 'war_resolved',
        winner: 'player1',
        player1FaceUp: new Card('hearts', 'A'),
        player2FaceUp: new Card('clubs', '10'),
        cardsWon: 8
      };
      
      await gameView.displayWarScenario(warResult);
      
      // Verify war cards are displayed
      expect(document.querySelector('.war-scenario-container')).toBeTruthy();
      
      // Clear war cards
      gameView.clearWarCards();
      
      // Verify war cards are cleared
      expect(document.querySelector('.war-scenario-container')).toBeFalsy();
      expect(document.getElementById('war-cards').innerHTML).toBe('');
    });
  });
});