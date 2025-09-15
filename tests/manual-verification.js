import Card from '../src/game/Card.js';
import Deck from '../src/game/Deck.js';

console.log('=== Manual Verification of Card and Deck Classes ===\n');

// Test Card class
console.log('1. Testing Card class:');
const aceHearts = new Card('hearts', 'A');
const kingSpades = new Card('spades', 'K');
const twoClubs = new Card('clubs', '2');

console.log(`   Ace of Hearts: ${aceHearts.toString()}, value: ${aceHearts.value}`);
console.log(`   King of Spades: ${kingSpades.toString()}, value: ${kingSpades.value}`);
console.log(`   Two of Clubs: ${twoClubs.toString()}, value: ${twoClubs.value}`);

console.log(`   Ace > King: ${aceHearts.isHigherThan(kingSpades)}`);
console.log(`   King > Two: ${kingSpades.isHigherThan(twoClubs)}`);
console.log(`   Two = Two: ${twoClubs.isEqualTo(new Card('diamonds', '2'))}`);

// Test Deck class
console.log('\n2. Testing Deck class:');
const deck = new Deck();
console.log(`   New deck size: ${deck.size()}`);
console.log(`   Is empty: ${deck.isEmpty()}`);

console.log('\n3. Testing shuffle:');
const originalTop3 = deck.getCards().slice(0, 3).map(c => c.toString());
console.log(`   Original top 3: ${originalTop3.join(', ')}`);

deck.shuffle();
const shuffledTop3 = deck.getCards().slice(0, 3).map(c => c.toString());
console.log(`   Shuffled top 3: ${shuffledTop3.join(', ')}`);

console.log('\n4. Testing dealing:');
const dealtCards = deck.deal(5);
console.log(`   Dealt 5 cards: ${dealtCards.map(c => c.toString()).join(', ')}`);
console.log(`   Remaining deck size: ${deck.size()}`);

const oneCard = deck.dealOne();
console.log(`   Dealt one card: ${oneCard.toString()}`);
console.log(`   Final deck size: ${deck.size()}`);

console.log('\n5. Testing reset:');
deck.reset();
console.log(`   After reset - deck size: ${deck.size()}`);
console.log(`   Is empty: ${deck.isEmpty()}`);

console.log('\n=== All manual verification tests completed successfully! ===');