/**
 * Grading Service Tests
 */
import { formatGrade, getGradeColor } from '../src/utils/gradingService';

describe('Grading Service', () => {
  describe('formatGrade', () => {
    it('should format grade correctly', () => {
      expect(formatGrade(10)).toBe('10 Gem Mint');
      expect(formatGrade(9.5)).toBe('9.5 Gem Mint');
      expect(formatGrade(8)).toBe('8 NM');
    });

    it('should handle null/undefined gracefully', () => {
      expect(formatGrade(null)).toBe('Not Graded');
      expect(formatGrade(undefined)).toBe('Not Graded');
    });
  });

  describe('getGradeColor', () => {
    it('should return green for gem mint grades', () => {
      expect(getGradeColor(10)).toBe('#4ade80');
      expect(getGradeColor(9.5)).toBe('#4ade80');
      expect(getGradeColor(9)).toBe('#4ade80');
    });

    it('should return blue for excellent grades', () => {
      expect(getGradeColor(8.5)).toBe('#60a5fa');
      expect(getGradeColor(8)).toBe('#60a5fa');
      expect(getGradeColor(7.5)).toBe('#60a5fa');
    });

    it('should return amber for very good grades', () => {
      expect(getGradeColor(6)).toBe('#fbbf24');
      expect(getGradeColor(5.5)).toBe('#f97316');
    });

    it('should return orange for good grades', () => {
      expect(getGradeColor(4)).toBe('#f97316');
      expect(getGradeColor(4.5)).toBe('#f97316');
    });

    it('should return red for poor grades and edge cases', () => {
      expect(getGradeColor(3)).toBe('#ef4444');
      expect(getGradeColor(0)).toBe('#ef4444');
      expect(getGradeColor(null)).toBe('#ef4444');
      expect(getGradeColor(undefined)).toBe('#ef4444');
    });
  });
});
