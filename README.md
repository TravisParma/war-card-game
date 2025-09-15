# War Card Game

A web-based implementation of the classic card game War, built with vanilla JavaScript, HTML5, and CSS3. Play against the computer in this timeless card battle where the highest card wins!

## 🎮 Game Overview

War is a simple yet engaging card game where players compete to win all the cards. This digital version features smooth animations, accessibility support, and responsive design that works on both desktop and mobile devices.

## 🃏 Game Rules

### Basic Gameplay
1. **Setup**: A standard 52-card deck is shuffled and split evenly between you and the computer (26 cards each)
2. **Playing**: Both players simultaneously reveal their top card
3. **Winning Rounds**: The player with the higher card wins both cards and adds them to the bottom of their deck
4. **Card Values**: Cards are ranked from lowest to highest: 2, 3, 4, 5, 6, 7, 8, 9, 10, J, Q, K, A (Ace is high)

### War Scenarios
When both players play cards of the same rank, a "War" occurs:
1. Each player places 3 cards face down
2. Then each player places 1 card face up
3. The player with the higher face-up card wins all the cards in play
4. If the face-up cards are also equal, the war continues with another set of 4 cards

### Winning the Game
- The game ends when one player has all 52 cards
- If a player runs out of cards during a war, they lose immediately

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No additional software installation required

### Running the Game

#### Option 1: Direct File Opening
1. Download or clone this repository
2. Open `index.html` in your web browser
3. Click "Start New Game" to begin playing

#### Option 2: Local Server (Recommended)
For the best experience, serve the files through a local web server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server

# Using PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

### Controls
- **Start New Game**: Click the button or press `Ctrl+N`
- **Play Card**: Click the button or press `Ctrl+P`
- **Navigation**: Use `Tab` to move between elements
- **Activate**: Press `Enter` or `Space` on focused buttons

## 🎯 Features

### Core Gameplay
- ✅ Complete War card game implementation
- ✅ Automatic card shuffling and dealing
- ✅ War scenario handling (ties)
- ✅ Win/loss detection
- ✅ Card counting and game state tracking

### User Interface
- ✅ Clean, intuitive design
- ✅ Smooth card animations
- ✅ Responsive layout (mobile-friendly)
- ✅ Visual feedback for all actions
- ✅ Game status messages

### Accessibility
- ✅ Full keyboard navigation support
- ✅ Screen reader compatibility
- ✅ ARIA labels and live regions
- ✅ High contrast mode support
- ✅ Reduced motion preferences
- ✅ Focus management

### Technical Features
- ✅ Vanilla JavaScript (ES6+)
- ✅ Modular component architecture
- ✅ Comprehensive error handling
- ✅ Cross-browser compatibility
- ✅ Performance optimizations

## 🧪 Testing

This project includes comprehensive test coverage:

### Running Tests
```bash
# Install dependencies
npm install

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage report
npm run test:coverage

# Run integration tests
npm run test:integration

# Run specific test suites
npm run test:war-scenarios
npm run test:ui
npm run test:compatibility
```

### Test Coverage
- Unit tests for game logic
- Integration tests for complete game flows
- UI interaction tests
- War scenario edge cases
- Cross-browser compatibility
- Accessibility compliance

## 📁 Project Structure

```
war-card-game/
├── index.html              # Main game page
├── package.json            # Dependencies and scripts
├── README.md              # This file
├── src/
│   ├── app.js             # Main application entry point
│   ├── components/        # UI components
│   │   ├── CardComponent.js
│   │   └── GameView.js
│   ├── game/              # Game logic
│   │   └── WarGame.js
│   ├── styles/            # CSS files
│   │   └── main.css
│   └── utils/             # Helper utilities
│       └── ErrorHandler.js
├── tests/                 # Test files
│   ├── *.test.js         # Unit and integration tests
│   ├── TestRunner.js     # Custom test runner
│   └── README.md         # Testing documentation
└── assets/               # Game assets (if any)
```

## 🎨 Customization

### Styling
The game uses CSS custom properties for easy theming. Key variables are defined in `src/styles/main.css`:

```css
:root {
  --primary-color: #2c5aa0;
  --secondary-color: #4a90e2;
  --success-color: #28a745;
  --danger-color: #dc3545;
  --card-bg: #ffffff;
  --table-bg: #0f5132;
}
```

### Game Logic
Core game mechanics are in `src/game/WarGame.js`. The modular design makes it easy to:
- Modify game rules
- Add new features
- Extend for multiplayer
- Implement different card games

## 🔧 Development

### Code Standards
- ES6+ JavaScript features
- Semantic HTML5
- Mobile-first CSS
- Accessibility best practices
- Comprehensive error handling

### Browser Support
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 🐛 Troubleshooting

### Common Issues

**Game won't start**
- Ensure JavaScript is enabled in your browser
- Check browser console for error messages
- Try refreshing the page

**Cards not displaying properly**
- Clear browser cache
- Ensure CSS files are loading correctly
- Check for ad blockers interfering with styles

**Performance issues**
- Close other browser tabs
- Disable browser extensions temporarily
- Try a different browser

### Reporting Issues
If you encounter bugs or have suggestions:
1. Check the browser console for error messages
2. Note your browser version and operating system
3. Describe the steps to reproduce the issue

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Areas for improvement:
- Additional game modes
- Multiplayer support
- Enhanced animations
- Mobile app version
- Sound effects

## 🎉 Acknowledgments

- Classic War card game rules
- Web accessibility guidelines (WCAG 2.1)
- Modern JavaScript best practices
- Responsive design principles

---

**Enjoy playing War!** 🃏⚔️🃏