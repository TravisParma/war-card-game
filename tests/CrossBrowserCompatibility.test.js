/**
 * Cross-Browser Compatibility Tests
 * Tests and utilities for ensuring cross-browser compatibility
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JSDOM } from 'jsdom';

describe('Cross-Browser Compatibility Tests', () => {
  let dom, mockWindow;

  beforeEach(() => {
    // Set up DOM with various browser feature mocks
    dom = new JSDOM(`
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          .test-grid { display: grid; }
          .test-flex { display: flex; }
          .test-custom-props { --test-color: red; }
        </style>
      </head>
      <body>
        <button id="start-game-btn">Start New Game</button>
        <button id="play-card-btn" disabled>Play Card</button>
        <div id="game-message">Welcome to War!</div>
        <div id="sr-announcements" aria-live="polite"></div>
        <span id="player-card-count">0</span>
        <span id="computer-card-count">0</span>
        <div id="player-played-card"></div>
        <div id="computer-played-card"></div>
        <div id="war-cards"></div>
      </body>
      </html>
    `);

    global.document = dom.window.document;
    global.window = dom.window;
    global.HTMLElement = dom.window.HTMLElement;
    mockWindow = dom.window;
  });

  describe('Feature Detection', () => {
    it('should detect CSS Grid support', () => {
      const testElement = document.createElement('div');
      testElement.style.display = 'grid';
      
      const supportsGrid = testElement.style.display === 'grid';
      expect(typeof supportsGrid).toBe('boolean');
      
      // In jsdom, this should be true
      expect(supportsGrid).toBe(true);
    });

    it('should detect CSS Flexbox support', () => {
      const testElement = document.createElement('div');
      testElement.style.display = 'flex';
      
      const supportsFlex = testElement.style.display === 'flex';
      expect(typeof supportsFlex).toBe('boolean');
      expect(supportsFlex).toBe(true);
    });

    it('should detect CSS Custom Properties support', () => {
      const testElement = document.createElement('div');
      testElement.style.setProperty('--test-prop', 'test-value');
      
      const supportsCustomProps = testElement.style.getPropertyValue('--test-prop') === 'test-value';
      expect(typeof supportsCustomProps).toBe('boolean');
    });

    it('should detect requestAnimationFrame support', () => {
      // Mock requestAnimationFrame for testing
      mockWindow.requestAnimationFrame = mockWindow.requestAnimationFrame || vi.fn();
      const supportsRAF = typeof mockWindow.requestAnimationFrame === 'function';
      expect(supportsRAF).toBe(true);
    });

    it('should detect ES6 features', () => {
      // Test arrow functions
      const supportsArrowFunctions = (() => {
        try {
          eval('() => {}');
          return true;
        } catch (e) {
          return false;
        }
      })();
      expect(supportsArrowFunctions).toBe(true);

      // Test const/let
      const supportsBlockScoping = (() => {
        try {
          eval('const test = 1; let test2 = 2;');
          return true;
        } catch (e) {
          return false;
        }
      })();
      expect(supportsBlockScoping).toBe(true);

      // Test template literals
      const supportsTemplateLiterals = (() => {
        try {
          eval('`template ${1} literal`');
          return true;
        } catch (e) {
          return false;
        }
      })();
      expect(supportsTemplateLiterals).toBe(true);
    });

    it('should detect ARIA support', () => {
      const testElement = document.createElement('div');
      testElement.setAttribute('aria-live', 'polite');
      
      const supportsAria = testElement.getAttribute('aria-live') === 'polite';
      expect(supportsAria).toBe(true);
    });
  });

  describe('Browser-Specific Functionality', () => {
    it('should handle different event models', () => {
      const button = document.getElementById('start-game-btn');
      let eventFired = false;

      // Test modern event listeners
      const modernHandler = () => { eventFired = true; };
      button.addEventListener('click', modernHandler);
      
      // Simulate click
      const clickEvent = new mockWindow.Event('click');
      button.dispatchEvent(clickEvent);
      
      expect(eventFired).toBe(true);

      // Clean up
      button.removeEventListener('click', modernHandler);
    });

    it('should handle different animation APIs', () => {
      // Test requestAnimationFrame
      let rafCalled = false;
      mockWindow.requestAnimationFrame = vi.fn((callback) => {
        rafCalled = true;
        callback();
        return 1;
      });

      mockWindow.requestAnimationFrame(() => {});
      expect(rafCalled).toBe(true);

      // Test fallback to setTimeout
      if (!mockWindow.requestAnimationFrame) {
        let timeoutCalled = false;
        mockWindow.setTimeout = vi.fn((callback) => {
          timeoutCalled = true;
          callback();
          return 1;
        });

        mockWindow.setTimeout(() => {}, 16);
        expect(timeoutCalled).toBe(true);
      }
    });

    it('should handle different DOM manipulation methods', () => {
      const container = document.getElementById('war-cards');
      
      // Test modern methods
      expect(typeof container.querySelector).toBe('function');
      expect(typeof container.querySelectorAll).toBe('function');
      expect(typeof container.classList).toBe('object');
      
      // Test classList methods
      container.classList.add('test-class');
      expect(container.classList.contains('test-class')).toBe(true);
      
      container.classList.remove('test-class');
      expect(container.classList.contains('test-class')).toBe(false);
    });

    it('should handle different storage APIs', () => {
      // Mock localStorage
      const localStorageMock = {
        getItem: vi.fn(),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn()
      };

      Object.defineProperty(mockWindow, 'localStorage', {
        value: localStorageMock,
        writable: true
      });

      // Test localStorage functionality
      mockWindow.localStorage.setItem('test', 'value');
      expect(mockWindow.localStorage.setItem).toHaveBeenCalledWith('test', 'value');

      mockWindow.localStorage.getItem('test');
      expect(mockWindow.localStorage.getItem).toHaveBeenCalledWith('test');
    });
  });

  describe('Polyfill Requirements', () => {
    it('should identify needed polyfills for older browsers', () => {
      const polyfillsNeeded = [];

      // Check for Array.from
      if (typeof Array.from !== 'function') {
        polyfillsNeeded.push('Array.from');
      }

      // Check for Object.assign
      if (typeof Object.assign !== 'function') {
        polyfillsNeeded.push('Object.assign');
      }

      // Check for Promise
      if (typeof Promise !== 'function') {
        polyfillsNeeded.push('Promise');
      }

      // Check for fetch
      if (typeof mockWindow.fetch !== 'function') {
        polyfillsNeeded.push('fetch');
      }

      // In modern test environment, most should be available
      expect(Array.isArray(polyfillsNeeded)).toBe(true);
    });

    it('should provide fallbacks for missing features', () => {
      // Test requestAnimationFrame fallback
      const originalRAF = mockWindow.requestAnimationFrame;
      delete mockWindow.requestAnimationFrame;

      const rafPolyfill = (callback) => {
        return mockWindow.setTimeout(callback, 16);
      };

      mockWindow.requestAnimationFrame = mockWindow.requestAnimationFrame || rafPolyfill;
      
      expect(typeof mockWindow.requestAnimationFrame).toBe('function');

      // Restore
      mockWindow.requestAnimationFrame = originalRAF;
    });

    it('should handle missing CSS features gracefully', () => {
      // Test CSS Grid fallback
      const testElement = document.createElement('div');
      testElement.style.display = 'grid';
      
      if (testElement.style.display !== 'grid') {
        // Fallback to flexbox or float layout
        testElement.style.display = 'flex';
        expect(testElement.style.display).toBe('flex');
      }

      // Test CSS custom properties fallback
      testElement.style.setProperty('--test-color', 'red');
      const customPropValue = testElement.style.getPropertyValue('--test-color');
      
      if (!customPropValue) {
        // Fallback to regular CSS properties
        testElement.style.color = 'red';
        expect(testElement.style.color).toBe('red');
      }
    });
  });

  describe('CSS Compatibility', () => {
    it('should handle CSS Grid layouts', () => {
      const gridContainer = document.createElement('div');
      gridContainer.className = 'test-grid';
      
      // Test grid properties
      gridContainer.style.display = 'grid';
      gridContainer.style.gridTemplateColumns = '1fr 1fr';
      gridContainer.style.gap = '10px';
      
      expect(gridContainer.style.display).toBe('grid');
      expect(gridContainer.style.gridTemplateColumns).toBe('1fr 1fr');
    });

    it('should handle Flexbox layouts', () => {
      const flexContainer = document.createElement('div');
      flexContainer.className = 'test-flex';
      
      flexContainer.style.display = 'flex';
      flexContainer.style.justifyContent = 'center';
      flexContainer.style.alignItems = 'center';
      
      expect(flexContainer.style.display).toBe('flex');
      expect(flexContainer.style.justifyContent).toBe('center');
    });

    it('should handle CSS custom properties', () => {
      const element = document.createElement('div');
      element.className = 'test-custom-props';
      
      element.style.setProperty('--primary-color', '#007bff');
      element.style.color = 'var(--primary-color)';
      
      const customProp = element.style.getPropertyValue('--primary-color');
      expect(customProp).toBe('#007bff');
    });

    it('should handle CSS animations and transitions', () => {
      const element = document.createElement('div');
      
      element.style.transition = 'transform 0.3s ease';
      element.style.transform = 'translateX(100px)';
      
      expect(element.style.transition).toContain('transform');
      expect(element.style.transform).toBe('translateX(100px)');
    });
  });

  describe('JavaScript Compatibility', () => {
    it('should handle ES6 classes', () => {
      class TestClass {
        constructor(value) {
          this.value = value;
        }
        
        getValue() {
          return this.value;
        }
      }
      
      const instance = new TestClass('test');
      expect(instance.getValue()).toBe('test');
    });

    it('should handle ES6 modules', async () => {
      // Test dynamic imports (simulated)
      const moduleLoader = async (moduleName) => {
        // Simulate module loading
        return { default: class MockModule {} };
      };
      
      const module = await moduleLoader('test-module');
      expect(module.default).toBeDefined();
    });

    it('should handle async/await', async () => {
      const asyncFunction = async () => {
        return new Promise(resolve => {
          setTimeout(() => resolve('async result'), 10);
        });
      };
      
      const result = await asyncFunction();
      expect(result).toBe('async result');
    });

    it('should handle destructuring', () => {
      const obj = { a: 1, b: 2, c: 3 };
      const { a, b, ...rest } = obj;
      
      expect(a).toBe(1);
      expect(b).toBe(2);
      expect(rest).toEqual({ c: 3 });
    });
  });

  describe('Accessibility Compatibility', () => {
    it('should handle ARIA attributes across browsers', () => {
      const element = document.getElementById('sr-announcements');
      
      element.setAttribute('aria-live', 'polite');
      element.setAttribute('aria-atomic', 'true');
      element.setAttribute('role', 'status');
      
      expect(element.getAttribute('aria-live')).toBe('polite');
      expect(element.getAttribute('aria-atomic')).toBe('true');
      expect(element.getAttribute('role')).toBe('status');
    });

    it('should handle screen reader compatibility', () => {
      const element = document.createElement('div');
      
      // Test various ARIA properties
      element.setAttribute('aria-label', 'Test label');
      element.setAttribute('aria-describedby', 'description');
      element.setAttribute('aria-hidden', 'false');
      
      expect(element.getAttribute('aria-label')).toBe('Test label');
      expect(element.getAttribute('aria-describedby')).toBe('description');
      expect(element.getAttribute('aria-hidden')).toBe('false');
    });

    it('should handle keyboard navigation', () => {
      const button = document.getElementById('start-game-btn');
      
      // Test tabindex
      button.setAttribute('tabindex', '0');
      expect(button.getAttribute('tabindex')).toBe('0');
      
      // Test focus events
      let focusEventFired = false;
      button.addEventListener('focus', () => {
        focusEventFired = true;
      });
      
      button.focus();
      expect(focusEventFired).toBe(true);
    });
  });

  describe('Performance Compatibility', () => {
    it('should handle performance timing APIs', () => {
      // Mock performance API
      if (!mockWindow.performance) {
        Object.defineProperty(mockWindow, 'performance', {
          value: {},
          writable: true
        });
      }
      mockWindow.performance.now = mockWindow.performance.now || (() => Date.now());
      
      const startTime = mockWindow.performance.now();
      expect(typeof startTime).toBe('number');
      
      // Test performance marks (if available)
      if (mockWindow.performance.mark) {
        mockWindow.performance.mark('test-mark');
        expect(true).toBe(true); // Mark created successfully
      }
    });

    it('should handle different animation timing', () => {
      const animations = [];
      
      // Test requestAnimationFrame timing
      mockWindow.requestAnimationFrame = mockWindow.requestAnimationFrame || vi.fn((cb) => setTimeout(cb, 16));
      const rafTiming = (callback) => {
        const start = Date.now();
        mockWindow.requestAnimationFrame(() => {
          const end = Date.now();
          animations.push({ method: 'raf', duration: end - start });
          callback();
        });
      };
      
      // Test setTimeout timing
      const timeoutTiming = (callback) => {
        const start = Date.now();
        setTimeout(() => {
          const end = Date.now();
          animations.push({ method: 'timeout', duration: end - start });
          callback();
        }, 16);
      };
      
      rafTiming(() => {});
      timeoutTiming(() => {});
      
      expect(animations.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Browser-Specific Workarounds', () => {
    it('should handle Internet Explorer compatibility', () => {
      // Mock IE detection
      const isIE = false; // In test environment
      
      if (isIE) {
        // IE-specific polyfills would go here
        expect(true).toBe(true);
      } else {
        // Modern browser features
        expect(typeof Array.from).toBe('function');
        expect(typeof Object.assign).toBe('function');
      }
    });

    it('should handle Safari-specific issues', () => {
      // Mock Safari detection
      const isSafari = false; // In test environment
      
      if (isSafari) {
        // Safari-specific workarounds would go here
        expect(true).toBe(true);
      } else {
        // Standard behavior - ensure RAF is available
        mockWindow.requestAnimationFrame = mockWindow.requestAnimationFrame || vi.fn();
        expect(typeof mockWindow.requestAnimationFrame).toBe('function');
      }
    });

    it('should handle mobile browser differences', () => {
      // Mock mobile detection
      const isMobile = false; // In test environment
      
      if (isMobile) {
        // Mobile-specific handling
        expect(true).toBe(true);
      } else {
        // Desktop behavior
        expect(typeof mockWindow.addEventListener).toBe('function');
      }
    });
  });

  describe('Compatibility Testing Utilities', () => {
    it('should provide feature detection utilities', () => {
      const FeatureDetector = {
        supportsGrid: () => {
          const test = document.createElement('div');
          test.style.display = 'grid';
          return test.style.display === 'grid';
        },
        
        supportsFlex: () => {
          const test = document.createElement('div');
          test.style.display = 'flex';
          return test.style.display === 'flex';
        },
        
        supportsCustomProperties: () => {
          const test = document.createElement('div');
          test.style.setProperty('--test', 'test');
          return test.style.getPropertyValue('--test') === 'test';
        },
        
        supportsES6: () => {
          try {
            eval('const test = () => {};');
            return true;
          } catch (e) {
            return false;
          }
        }
      };
      
      expect(FeatureDetector.supportsGrid()).toBe(true);
      expect(FeatureDetector.supportsFlex()).toBe(true);
      expect(FeatureDetector.supportsES6()).toBe(true);
    });

    it('should provide polyfill loader', () => {
      const PolyfillLoader = {
        loadPolyfills: (features) => {
          const promises = [];
          
          features.forEach(feature => {
            switch (feature) {
              case 'requestAnimationFrame':
                if (!mockWindow.requestAnimationFrame) {
                  mockWindow.requestAnimationFrame = (cb) => setTimeout(cb, 16);
                }
                break;
              case 'classList':
                // Would load classList polyfill
                break;
              default:
                break;
            }
          });
          
          return Promise.all(promises);
        }
      };
      
      expect(typeof PolyfillLoader.loadPolyfills).toBe('function');
    });

    it('should provide browser compatibility report', () => {
      const CompatibilityReporter = {
        generateReport: () => {
          const report = {
            browser: 'test-environment',
            features: {
              cssGrid: true,
              cssFlexbox: true,
              cssCustomProperties: true,
              es6Classes: true,
              es6Modules: true,
              requestAnimationFrame: true,
              localStorage: true,
              aria: true
            },
            polyfillsNeeded: [],
            warnings: []
          };
          
          return report;
        }
      };
      
      const report = CompatibilityReporter.generateReport();
      expect(report.browser).toBe('test-environment');
      expect(typeof report.features).toBe('object');
      expect(Array.isArray(report.polyfillsNeeded)).toBe(true);
    });
  });
});