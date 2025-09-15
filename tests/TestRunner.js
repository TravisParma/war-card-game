/**
 * Comprehensive Test Runner
 * Orchestrates all test suites and provides detailed reporting
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

class TestRunner {
  constructor() {
    this.testSuites = [
      {
        name: 'Unit Tests',
        pattern: 'tests/*.test.js',
        exclude: ['CompleteGameFlow.test.js', 'MultipleWarScenarios.test.js', 'UIIntegration.test.js', 'CrossBrowserCompatibility.test.js']
      },
      {
        name: 'Complete Game Flow Integration',
        pattern: 'tests/CompleteGameFlow.test.js'
      },
      {
        name: 'Multiple War Scenarios',
        pattern: 'tests/MultipleWarScenarios.test.js'
      },
      {
        name: 'UI Integration Tests',
        pattern: 'tests/UIIntegration.test.js'
      },
      {
        name: 'Cross-Browser Compatibility',
        pattern: 'tests/CrossBrowserCompatibility.test.js'
      }
    ];
    
    this.results = {
      passed: 0,
      failed: 0,
      skipped: 0,
      total: 0,
      coverage: null,
      suiteResults: []
    };
  }

  async runAllTests() {
    console.log('🚀 Starting Comprehensive Test Suite\n');
    
    for (const suite of this.testSuites) {
      await this.runTestSuite(suite);
    }
    
    await this.generateCoverageReport();
    this.printSummary();
    
    return this.results;
  }

  async runTestSuite(suite) {
    console.log(`📋 Running ${suite.name}...`);
    
    try {
      let command = `npx vitest run ${suite.pattern}`;
      
      if (suite.exclude) {
        const excludePattern = suite.exclude.map(file => `!tests/${file}`).join(' ');
        command += ` ${excludePattern}`;
      }
      
      const output = execSync(command, { 
        encoding: 'utf8',
        stdio: 'pipe'
      });
      
      const suiteResult = this.parseTestOutput(output, suite.name);
      this.results.suiteResults.push(suiteResult);
      
      this.results.passed += suiteResult.passed;
      this.results.failed += suiteResult.failed;
      this.results.skipped += suiteResult.skipped;
      this.results.total += suiteResult.total;
      
      console.log(`✅ ${suite.name}: ${suiteResult.passed}/${suiteResult.total} passed\n`);
      
    } catch (error) {
      console.error(`❌ ${suite.name} failed:`, error.message);
      
      const failedResult = {
        name: suite.name,
        passed: 0,
        failed: 1,
        skipped: 0,
        total: 1,
        error: error.message
      };
      
      this.results.suiteResults.push(failedResult);
      this.results.failed += 1;
      this.results.total += 1;
    }
  }

  parseTestOutput(output, suiteName) {
    // Parse vitest output to extract test results
    const lines = output.split('\n');
    
    let passed = 0;
    let failed = 0;
    let skipped = 0;
    
    for (const line of lines) {
      if (line.includes('✓') || line.includes('PASS')) {
        passed++;
      } else if (line.includes('✗') || line.includes('FAIL')) {
        failed++;
      } else if (line.includes('○') || line.includes('SKIP')) {
        skipped++;
      }
    }
    
    // If no specific counts found, try to parse summary line
    const summaryMatch = output.match(/(\d+) passed.*?(\d+) failed/);
    if (summaryMatch) {
      passed = parseInt(summaryMatch[1]);
      failed = parseInt(summaryMatch[2]);
    }
    
    const total = passed + failed + skipped;
    
    return {
      name: suiteName,
      passed,
      failed,
      skipped,
      total: total || 1 // Ensure at least 1 if we can't parse
    };
  }

  async generateCoverageReport() {
    console.log('📊 Generating coverage report...');
    
    try {
      const coverageOutput = execSync('npx vitest run --coverage', {
        encoding: 'utf8',
        stdio: 'pipe'
      });
      
      // Parse coverage from output
      const coverageMatch = coverageOutput.match(/All files\s+\|\s+([\d.]+)/);
      if (coverageMatch) {
        this.results.coverage = parseFloat(coverageMatch[1]);
      }
      
      console.log('✅ Coverage report generated\n');
      
    } catch (error) {
      console.warn('⚠️  Could not generate coverage report:', error.message);
    }
  }

  printSummary() {
    console.log('📈 Test Summary');
    console.log('================');
    console.log(`Total Tests: ${this.results.total}`);
    console.log(`Passed: ${this.results.passed} ✅`);
    console.log(`Failed: ${this.results.failed} ${this.results.failed > 0 ? '❌' : '✅'}`);
    console.log(`Skipped: ${this.results.skipped} ⏭️`);
    
    if (this.results.coverage !== null) {
      console.log(`Coverage: ${this.results.coverage}% ${this.results.coverage >= 80 ? '✅' : '⚠️'}`);
    }
    
    console.log('\n📋 Suite Breakdown:');
    for (const suite of this.results.suiteResults) {
      const status = suite.failed === 0 ? '✅' : '❌';
      console.log(`  ${status} ${suite.name}: ${suite.passed}/${suite.total}`);
    }
    
    const overallStatus = this.results.failed === 0 ? '🎉 ALL TESTS PASSED!' : '⚠️  SOME TESTS FAILED';
    console.log(`\n${overallStatus}`);
    
    if (this.results.failed === 0) {
      console.log('🚀 Ready for production!');
    } else {
      console.log('🔧 Please fix failing tests before deployment.');
    }
  }

  async runSpecificSuite(suiteName) {
    const suite = this.testSuites.find(s => s.name.toLowerCase().includes(suiteName.toLowerCase()));
    
    if (!suite) {
      console.error(`❌ Test suite "${suiteName}" not found`);
      console.log('Available suites:');
      this.testSuites.forEach(s => console.log(`  - ${s.name}`));
      return;
    }
    
    await this.runTestSuite(suite);
    this.printSummary();
  }

  async runWithWatch() {
    console.log('👀 Running tests in watch mode...');
    console.log('Press Ctrl+C to stop\n');
    
    try {
      execSync('npx vitest', { stdio: 'inherit' });
    } catch (error) {
      console.log('\n👋 Watch mode stopped');
    }
  }

  listTestFiles() {
    console.log('📁 Available Test Files:');
    console.log('========================');
    
    const testDir = 'tests';
    const files = fs.readdirSync(testDir)
      .filter(file => file.endsWith('.test.js'))
      .sort();
    
    files.forEach(file => {
      const filePath = path.join(testDir, file);
      const stats = fs.statSync(filePath);
      const size = (stats.size / 1024).toFixed(1);
      console.log(`  📄 ${file} (${size}KB)`);
    });
    
    console.log(`\nTotal: ${files.length} test files`);
  }

  async validateTestSetup() {
    console.log('🔍 Validating test setup...');
    
    const checks = [
      {
        name: 'Vitest installed',
        check: () => {
          try {
            execSync('npx vitest --version', { stdio: 'pipe' });
            return true;
          } catch {
            return false;
          }
        }
      },
      {
        name: 'Test files exist',
        check: () => {
          const testFiles = fs.readdirSync('tests').filter(f => f.endsWith('.test.js'));
          return testFiles.length > 0;
        }
      },
      {
        name: 'Source files exist',
        check: () => {
          return fs.existsSync('src') && fs.readdirSync('src').length > 0;
        }
      },
      {
        name: 'Vitest config exists',
        check: () => {
          return fs.existsSync('vitest.config.js');
        }
      }
    ];
    
    let allPassed = true;
    
    for (const check of checks) {
      const passed = check.check();
      const status = passed ? '✅' : '❌';
      console.log(`  ${status} ${check.name}`);
      
      if (!passed) {
        allPassed = false;
      }
    }
    
    if (allPassed) {
      console.log('\n🎉 Test setup is valid!');
    } else {
      console.log('\n⚠️  Test setup has issues. Please fix before running tests.');
    }
    
    return allPassed;
  }
}

// CLI interface
if (import.meta.url === `file://${process.argv[1]}`) {
  const runner = new TestRunner();
  const command = process.argv[2];
  
  switch (command) {
    case 'all':
      runner.runAllTests();
      break;
    case 'watch':
      runner.runWithWatch();
      break;
    case 'list':
      runner.listTestFiles();
      break;
    case 'validate':
      runner.validateTestSetup();
      break;
    case 'suite':
      const suiteName = process.argv[3];
      if (suiteName) {
        runner.runSpecificSuite(suiteName);
      } else {
        console.error('Please specify a suite name');
      }
      break;
    default:
      console.log('🧪 War Card Game Test Runner');
      console.log('============================');
      console.log('Usage: node tests/TestRunner.js <command>');
      console.log('');
      console.log('Commands:');
      console.log('  all      - Run all test suites');
      console.log('  watch    - Run tests in watch mode');
      console.log('  list     - List all test files');
      console.log('  validate - Validate test setup');
      console.log('  suite <name> - Run specific test suite');
      console.log('');
      console.log('Examples:');
      console.log('  node tests/TestRunner.js all');
      console.log('  node tests/TestRunner.js suite "UI Integration"');
      console.log('  node tests/TestRunner.js watch');
  }
}

export default TestRunner;