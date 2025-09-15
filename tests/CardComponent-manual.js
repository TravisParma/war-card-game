/**
 * Manual verification script for CardComponent
 * This script demonstrates the CardComponent functionality in a browser environment
 */

import Card from '../src/game/Card.js';
import CardComponent from '../src/components/CardComponent.js';

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', () => {
  console.log('CardComponent Manual Verification');
  
  // Create test container
  const container = document.createElement('div');
  container.id = 'card-test-container';
  container.style.cssText = `
    display: flex;
    gap: 20px;
    padding: 20px;
    flex-wrap: wrap;
    background: #f0f0f0;
    min-height: 200px;
  `;
  document.body.appendChild(container);
  
  // Create title
  const title = document.createElement('h2');
  title.textContent = 'CardComponent Manual Tests';
  document.body.insertBefore(title, container);
  
  // Test 1: Basic card creation
  console.log('Test 1: Creating basic cards');
  const cards = [
    new Card('hearts', 'A'),
    new Card('diamonds', 'K'),
    new Card('clubs', 'Q'),
    new Card('spades', 'J')
  ];
  
  const cardComponents = cards.map(card => {
    const cardDiv = document.createElement('div');
    cardDiv.style.cssText = 'margin: 10px;';
    container.appendChild(cardDiv);
    return new CardComponent(card, cardDiv);
  });
  
  // Test 2: Face-down card
  console.log('Test 2: Creating face-down card');
  const faceDownDiv = document.createElement('div');
  faceDownDiv.style.cssText = 'margin: 10px;';
  container.appendChild(faceDownDiv);
  const faceDownCard = new CardComponent(new Card('hearts', '10'), faceDownDiv, { faceUp: false });
  
  // Test 3: Interactive card
  console.log('Test 3: Creating interactive card');
  const interactiveDiv = document.createElement('div');
  interactiveDiv.style.cssText = 'margin: 10px;';
  container.appendChild(interactiveDiv);
  const interactiveCard = new CardComponent(new Card('spades', '7'), interactiveDiv, { interactive: true });
  
  // Add control buttons
  const controlsDiv = document.createElement('div');
  controlsDiv.style.cssText = 'margin: 20px; display: flex; gap: 10px; flex-wrap: wrap;';
  document.body.appendChild(controlsDiv);
  
  // Flip test button
  const flipButton = document.createElement('button');
  flipButton.textContent = 'Flip Face-Down Card';
  flipButton.onclick = () => {
    console.log('Flipping face-down card');
    faceDownCard.flip(true);
  };
  controlsDiv.appendChild(flipButton);
  
  // Highlight test button
  const highlightButton = document.createElement('button');
  highlightButton.textContent = 'Highlight Winner';
  highlightButton.onclick = () => {
    console.log('Highlighting first card as winner');
    cardComponents[0].highlight('winner');
  };
  controlsDiv.appendChild(highlightButton);
  
  // War highlight test button
  const warButton = document.createElement('button');
  warButton.textContent = 'War Highlight';
  warButton.onclick = () => {
    console.log('Highlighting second card for war');
    cardComponents[1].highlight('war');
  };
  controlsDiv.appendChild(warButton);
  
  // Move test button
  const moveButton = document.createElement('button');
  moveButton.textContent = 'Move Card';
  moveButton.onclick = () => {
    console.log('Moving third card');
    const targetDiv = document.createElement('div');
    targetDiv.style.cssText = 'margin: 10px; border: 2px dashed #ccc; width: 100px; height: 140px;';
    container.appendChild(targetDiv);
    cardComponents[2].moveTo(targetDiv);
  };
  controlsDiv.appendChild(moveButton);
  
  // Flip all test button
  const flipAllButton = document.createElement('button');
  flipAllButton.textContent = 'Flip All Cards';
  flipAllButton.onclick = () => {
    console.log('Flipping all cards');
    cardComponents.forEach((component, index) => {
      setTimeout(() => {
        component.flip(!component.options.faceUp);
      }, index * 200);
    });
  };
  controlsDiv.appendChild(flipAllButton);
  
  // Test state button
  const stateButton = document.createElement('button');
  stateButton.textContent = 'Log Card States';
  stateButton.onclick = () => {
    console.log('Card Component States:');
    cardComponents.forEach((component, index) => {
      console.log(`Card ${index}:`, component.getState());
    });
    console.log('Face-down card:', faceDownCard.getState());
    console.log('Interactive card:', interactiveCard.getState());
  };
  controlsDiv.appendChild(stateButton);
  
  // Add instructions
  const instructions = document.createElement('div');
  instructions.style.cssText = 'margin: 20px; padding: 15px; background: #e8f4f8; border-radius: 5px;';
  instructions.innerHTML = `
    <h3>Manual Test Instructions:</h3>
    <ul>
      <li>Verify that cards display correctly with proper suits and ranks</li>
      <li>Check that red cards (hearts, diamonds) are red and black cards (clubs, spades) are black</li>
      <li>Test the flip animation by clicking "Flip Face-Down Card"</li>
      <li>Test highlighting animations with the highlight buttons</li>
      <li>Test card movement with the "Move Card" button</li>
      <li>Verify accessibility by using tab navigation and screen reader</li>
      <li>Test responsive behavior by resizing the window</li>
      <li>Check console for any errors or warnings</li>
    </ul>
  `;
  document.body.appendChild(instructions);
  
  console.log('CardComponent manual verification setup complete');
  console.log('Created', cardComponents.length + 2, 'card components for testing');
});