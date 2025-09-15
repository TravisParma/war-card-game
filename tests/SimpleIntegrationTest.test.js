/**
 * Simple Integration Test
 * Basic test to verify integration test setup works
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { JSDOM } from 'jsdom';

// Mock DOM setup
const dom = new JSDOM(`
<!DOCTYPE html>
<html>
<body>
    <div id="test-element">Test</div>
</body>
</html>
`);

global.document = dom.window.document;
global.window = dom.window;

describe('Simple Integration Test', () => {
  it('should have DOM available', () => {
    const element = document.getElementById('test-element');
    expect(element).toBeTruthy();
    expect(element.textContent).toBe('Test');
  });

  it('should be able to import game classes', async () => {
    const { default: Card } = await import('../src/game/Card.js');
    const card = new Card('hearts', 'A');
    expect(card.suit).toBe('hearts');
    expect(card.rank).toBe('A');
    expect(card.value).toBe(14);
  });
});