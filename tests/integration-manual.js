/**
 * Manual integration test for the GameView component
 * This file can be run in a browser to test the complete integration
 */

// This test should be run in a browser environment with the HTML file loaded

function runIntegrationTests() {
  console.log('Starting GameView integration tests...');
  
  // Test 1: Check if all components are loaded
  console.log('Test 1: Component loading');
  try {
    const hasWarGame = typeof WarGame !== 'undefined';
    const hasGameState = typeof GameState !== 'undefined';
    const hasGameView = typeof GameView !== 'undefined';
    const hasCardComponent = typeof CardComponent !== 'undefined';
    
    console.log('WarGame loaded:', hasWarGame);
    console.log('GameState loaded:', hasGameState);
    console.log('GameView loaded:', hasGameView);
    console.log('CardComponent loaded:', hasCardComponent);
    
    if (hasWarGame && hasGameState && hasGameView && hasCardComponent) {
      console.log('✓ All components loaded successfully');
    } else {
      console.error('✗ Some components failed to load');
      return;
    }
  } catch (error) {
    console.error('✗ Error checking component loading:', error);
    return;
  }
  
  // Test 2: Check if DOM elements exist
  console.log('\nTest 2: DOM elements');
  const requiredElements = [
    'start-game-btn',
    'play-card-btn',
    'game-message',
    'player-card-count',
    'computer-card-count',
    'player-played-card',
    'computer-played-card',
    'war-cards',
    'sr-announcements'
  ];
  
  let allElementsExist = true;
  requiredElements.forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      console.log(`✓ Element ${id} found`);
    } else {
      console.error(`✗ Element ${id} not found`);
      allElementsExist = false;
    }
  });
  
  if (!allElementsExist) {
    console.error('✗ Some required DOM elements are missing');
    return;
  }
  
  // Test 3: Try to create GameView instance
  console.log('\nTest 3: GameView instantiation');
  try {
    const warGame = new WarGame();
    const gameState = new GameState();
    const gameView = new GameView(warGame, gameState);
    
    console.log('✓ GameView created successfully');
    console.log('GameView instance:', gameView);
    
    // Test 4: Check initial state
    console.log('\nTest 4: Initial state');
    const initialState = gameState.getState();
    console.log('Initial game state:', initialState);
    
    if (initialState.phase === 'waiting') {
      console.log('✓ Initial phase is correct');
    } else {
      console.error('✗ Initial phase is incorrect:', initialState.phase);
    }
    
    // Test 5: Test button states
    console.log('\nTest 5: Button states');
    const startBtn = document.getElementById('start-game-btn');
    const playBtn = document.getElementById('play-card-btn');
    
    if (!startBtn.disabled && playBtn.disabled) {
      console.log('✓ Initial button states are correct');
    } else {
      console.error('✗ Initial button states are incorrect');
      console.log('Start button disabled:', startBtn.disabled);
      console.log('Play button disabled:', playBtn.disabled);
    }
    
    // Test 6: Test start game functionality
    console.log('\nTest 6: Start game functionality');
    gameView.handleStartGame().then(() => {
      console.log('✓ Start game completed');
      
      const newState = gameState.getState();
      console.log('Game state after start:', newState);
      
      if (newState.phase === 'playing') {
        console.log('✓ Game phase changed to playing');
      } else {
        console.error('✗ Game phase did not change to playing:', newState.phase);
      }
      
      if (newState.players.player1.cardCount === 26 && newState.players.player2.cardCount === 26) {
        console.log('✓ Cards dealt correctly');
      } else {
        console.error('✗ Cards not dealt correctly');
        console.log('Player 1 cards:', newState.players.player1.cardCount);
        console.log('Player 2 cards:', newState.players.player2.cardCount);
      }
      
      console.log('\n🎉 All integration tests completed!');
      
    }).catch(error => {
      console.error('✗ Error in start game test:', error);
    });
    
  } catch (error) {
    console.error('✗ Error creating GameView:', error);
  }
}

// Auto-run tests when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runIntegrationTests);
} else {
  runIntegrationTests();
}

// Also make it available globally for manual testing
window.runIntegrationTests = runIntegrationTests;