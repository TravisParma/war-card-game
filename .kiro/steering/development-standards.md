# Development Standards for War Card Game

## Code Style Guidelines

### JavaScript Standards
- Use ES6+ features (const/let, arrow functions, destructuring)
- Prefer functional programming patterns where appropriate
- Use async/await for asynchronous operations
- Implement proper error handling with try/catch blocks

### CSS Standards
- Use CSS custom properties (variables) for consistent theming
- Implement mobile-first responsive design
- Use semantic class names that describe purpose, not appearance
- Organize CSS with logical grouping (layout, components, utilities)

### HTML Standards
- Use semantic HTML5 elements
- Include proper ARIA attributes for accessibility
- Ensure proper heading hierarchy
- Optimize for screen readers

## Game Logic Requirements

### Card Representation
```javascript
// Standard card object structure
{
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades',
  rank: 'A' | '2' | '3' | ... | 'K',
  value: 1-13 // for comparison (Ace = 14 in War)
}
```

### Game State Management
- Maintain immutable game state where possible
- Use clear state transitions
- Implement undo/redo capability in state design
- Separate UI state from game logic state

### Performance Guidelines
- Minimize DOM manipulations
- Use CSS transforms for animations
- Implement efficient card shuffling algorithms
- Avoid memory leaks in event listeners

## Testing Requirements

### Unit Test Coverage
- All game logic functions must have unit tests
- Test edge cases (empty hands, ties, etc.)
- Mock external dependencies
- Aim for 90%+ code coverage on game logic

### Test Structure
```javascript
describe('Game Logic', () => {
  describe('Card Comparison', () => {
    it('should handle normal card comparison', () => {
      // test implementation
    });
    
    it('should handle war scenarios', () => {
      // test implementation
    });
  });
});
```

## UI Component Guidelines

### Component Structure
- Keep components small and focused
- Use composition over inheritance
- Implement proper prop validation
- Handle loading and error states

### Animation Standards
- Use CSS transitions for simple state changes
- Implement smooth card dealing animations (300-500ms)
- Provide reduced motion options for accessibility
- Ensure animations don't block user interactions

### Responsive Design Breakpoints
```css
/* Mobile first approach */
.card-table {
  /* Mobile styles (default) */
}

@media (min-width: 768px) {
  /* Tablet styles */
}

@media (min-width: 1024px) {
  /* Desktop styles */
}
```

## Error Handling Standards

### Game Logic Errors
- Validate all user inputs
- Handle edge cases gracefully
- Provide meaningful error messages
- Log errors for debugging

### UI Error Handling
- Show user-friendly error messages
- Provide recovery options when possible
- Maintain game state during errors
- Implement proper loading states

## Documentation Requirements

### Code Documentation
- Document complex algorithms with comments
- Include JSDoc comments for public functions
- Maintain README with setup instructions
- Document game rules and variations

### API Documentation
If extending to multiplayer:
- Document all API endpoints
- Include request/response examples
- Specify error codes and messages
- Provide integration examples