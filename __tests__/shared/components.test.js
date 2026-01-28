/**
 * Shared components unit tests
 */

import { jest } from '@jest/globals';

// Mock React Native components
jest.mock('react-native', () => ({
  View: 'View',
  Text: 'Text',
  Switch: 'Switch',
}));

// Mock React
jest.mock('react', () => ({
  createElement: jest.fn(),
}));

describe('Shared Components', () => {
  it('should export FilterSection component', () => {
    const { FilterSection } = require('../../src/features/shared/components');
    expect(FilterSection).toBeDefined();
    expect(typeof FilterSection).toBe('function');
  });

  it('should export SettingsRow component', () => {
    const { SettingsRow } = require('../../src/features/shared/components');
    expect(SettingsRow).toBeDefined();
    expect(typeof SettingsRow).toBe('function');
  });

  it('should export ViewModeChip component', () => {
    const { ViewModeChip } = require('../../src/features/shared/components');
    expect(ViewModeChip).toBeDefined();
    expect(typeof ViewModeChip).toBe('function');
  });
});
