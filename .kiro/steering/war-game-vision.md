# War Card Game - Project Vision & Guidelines

## Project Overview

This project implements a web-based version of the classic card game War using standard rules. The focus is on creating a simple, functional game with a clean UI that can be easily updated and extended.

## Game Rules (Standard War)

- Each player gets half the deck (26 cards)
- Players simultaneously reveal their top card
- Higher card wins both cards (Ace is high)
- On ties, players place 3 cards face down and 1 face up - highest face-up card wins all cards
- Game continues until one player has all cards or runs out of cards during a war

## Technical Vision

### Architecture Principles
- **Modular Design**: Separate game logic, UI components, and state management
- **Testable Code**: Write unit tests for game logic and components
- **Progressive Enhancement**: Start simple, build features incrementally
- **Responsive Design**: Works on desktop and mobile devices

### Technology Stack
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: CSS Grid/Flexbox for layout, CSS animations for card movements
- **Testing**: Jest for unit tests
- **Build**: Simple build process, no complex bundling initially

### UI/UX Guidelines
- **Simplicity First**: Clean, uncluttered interface
- **Visual Feedback**: Clear animations for card plays and wins
- **Accessibility**: Proper ARIA labels, keyboard navigation support
- **Performance**: Smooth animations, responsive interactions

## Development Standards

### Code Organization
```
/src
  /components     # UI components
  /game          # Game logic and state
  /utils         # Helper functions
  /styles        # CSS files
/tests           # Test files
/assets          # Images, sounds
```

### Naming Conventions
- Use camelCase for JavaScript variables and functions
- Use kebab-case for CSS classes and file names
- Use PascalCase for component/class names
- Descriptive names that explain purpose

### Code Quality
- Write self-documenting code with clear variable names
- Add comments for complex game logic
- Keep functions small and focused
- Use consistent formatting and indentation

## Implementation Phases

1. **Core Game Logic**: Implement War rules and game state management
2. **Basic UI**: Simple card display and game controls
3. **Animations**: Smooth card movements and transitions
4. **Polish**: Sound effects, improved styling, edge case handling
5. **Extensions**: Game statistics, different game modes, multiplayer

## Testing Strategy
- Unit tests for all game logic functions
- Integration tests for game flow
- Manual testing for UI interactions
- Cross-browser compatibility testing

## Future Extensibility
The codebase should be structured to easily support:
- Different card game variations
- Multiplayer functionality
- Game statistics and history
- Custom card designs/themes
- Sound effects and music