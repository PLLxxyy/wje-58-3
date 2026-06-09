import { describe, it, expect } from 'vitest';
import { applyCharacterReplacement } from './charReplacement';

const TEST_TEXT = 'Hello World 123';
const FIXED_SEED = 12345;

describe('charReplacement', () => {
  describe('错字率 (errorRate)', () => {
    it('errorRate 为 0 时不应有任何错字', () => {
      const result = applyCharacterReplacement(TEST_TEXT, 0, 0, 0, FIXED_SEED);
      const errorCount = result.filter(c => c.isError).length;
      expect(errorCount).toBe(0);
      result.forEach(c => {
        expect(c.char).toBe(c.originalChar);
      });
    });

    it('errorRate 为 100 时所有字母数字都应为错字', () => {
      const result = applyCharacterReplacement(TEST_TEXT, 100, 0, 0, FIXED_SEED);
      const alphanumericCount = result.filter(c => /^[a-zA-Z0-9]$/.test(c.originalChar)).length;
      const errorCount = result.filter(c => c.isError).length;
      expect(errorCount).toBe(alphanumericCount);
    });

    it('errorRate 为 50 时错字率应约为 50%', () => {
      const largeText = 'abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const result = applyCharacterReplacement(largeText, 50, 0, 0, FIXED_SEED);
      const errorCount = result.filter(c => c.isError).length;
      const totalAlphanumeric = result.length;
      const errorRate = (errorCount / totalAlphanumeric) * 100;
      expect(errorRate).toBeGreaterThan(30);
      expect(errorRate).toBeLessThan(70);
    });

    it('非字母数字字符不应被替换为错字', () => {
      const specialText = '!@#$%^&*()_+-=[]{}|;:,.<>?  ';
      const result = applyCharacterReplacement(specialText, 100, 0, 0, FIXED_SEED);
      result.forEach(c => {
        expect(c.isError).toBe(false);
        expect(c.char).toBe(c.originalChar);
      });
    });
  });

  describe('错位 (misalignment)', () => {
    it('misalignment 为 0 时 offsetX 和 offsetY 都应为 0', () => {
      const result = applyCharacterReplacement(TEST_TEXT, 0, 0, 0, FIXED_SEED);
      result.forEach(c => {
        expect(c.offsetX).toBeCloseTo(0);
        expect(c.offsetY).toBeCloseTo(0);
        expect(Math.abs(c.offsetX)).toBeLessThan(Number.EPSILON);
        expect(Math.abs(c.offsetY)).toBeLessThan(Number.EPSILON);
      });
    });

    it('misalignment 为 100 时 offsetX 应在 [-3, 3] 范围内', () => {
      const result = applyCharacterReplacement(TEST_TEXT, 0, 100, 0, FIXED_SEED);
      result.forEach(c => {
        expect(c.offsetX).toBeGreaterThanOrEqual(-3);
        expect(c.offsetX).toBeLessThanOrEqual(3);
      });
    });

    it('misalignment 为 100 时 offsetY 应在 [-2, 2] 范围内', () => {
      const result = applyCharacterReplacement(TEST_TEXT, 0, 100, 0, FIXED_SEED);
      result.forEach(c => {
        expect(c.offsetY).toBeGreaterThanOrEqual(-2);
        expect(c.offsetY).toBeLessThanOrEqual(2);
      });
    });

    it('misalignment 为 50 时错位范围应按比例缩小', () => {
      const result = applyCharacterReplacement(TEST_TEXT, 0, 50, 0, FIXED_SEED);
      result.forEach(c => {
        expect(c.offsetX).toBeGreaterThanOrEqual(-1.5);
        expect(c.offsetX).toBeLessThanOrEqual(1.5);
        expect(c.offsetY).toBeGreaterThanOrEqual(-1);
        expect(c.offsetY).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('重影偏移 (ghostIntensity)', () => {
    it('ghostIntensity 为 0 时 ghostOffset 应为 0', () => {
      const result = applyCharacterReplacement(TEST_TEXT, 0, 0, 0, FIXED_SEED);
      result.forEach(c => {
        expect(c.ghostOffset).toBe(0);
      });
    });

    it('ghostIntensity 为 100 时 ghostOffset 应在 [0, 3] 范围内', () => {
      const result = applyCharacterReplacement(TEST_TEXT, 0, 0, 100, FIXED_SEED);
      result.forEach(c => {
        expect(c.ghostOffset).toBeGreaterThanOrEqual(0);
        expect(c.ghostOffset).toBeLessThanOrEqual(3);
      });
    });

    it('ghostIntensity 为 50 时 ghostOffset 应在 [0, 1.5] 范围内', () => {
      const result = applyCharacterReplacement(TEST_TEXT, 0, 0, 50, FIXED_SEED);
      result.forEach(c => {
        expect(c.ghostOffset).toBeGreaterThanOrEqual(0);
        expect(c.ghostOffset).toBeLessThanOrEqual(1.5);
      });
    });
  });

  describe('透明度 (opacity)', () => {
    it('opacity 应始终在 [0.85, 1] 范围内', () => {
      const result = applyCharacterReplacement(TEST_TEXT, 0, 0, 0, FIXED_SEED);
      result.forEach(c => {
        expect(c.opacity).toBeGreaterThanOrEqual(0.85);
        expect(c.opacity).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('固定 seed 结果稳定性', () => {
    it('相同 seed 和参数下结果应完全一致', () => {
      const result1 = applyCharacterReplacement(TEST_TEXT, 10, 20, 30, FIXED_SEED);
      const result2 = applyCharacterReplacement(TEST_TEXT, 10, 20, 30, FIXED_SEED);
      expect(result1).toEqual(result2);
    });

    it('不同 seed 下结果应不同', () => {
      const result1 = applyCharacterReplacement(TEST_TEXT, 50, 50, 50, 111);
      const result2 = applyCharacterReplacement(TEST_TEXT, 50, 50, 50, 222);
      expect(result1).not.toEqual(result2);
    });

    it('多次调用相同参数结果保持稳定', () => {
      const results = [];
      for (let i = 0; i < 5; i++) {
        results.push(applyCharacterReplacement('Test123', 25, 15, 40, FIXED_SEED));
      }
      for (let i = 1; i < results.length; i++) {
        expect(results[i]).toEqual(results[0]);
      }
    });

    it('错字位置在固定 seed 下应可预测', () => {
      const result = applyCharacterReplacement(TEST_TEXT, 20, 0, 0, FIXED_SEED);
      const errorIndices = result
        .map((c, i) => c.isError ? i : -1)
        .filter(i => i >= 0);
      expect(errorIndices).toMatchSnapshot();
    });
  });

  describe('输出结构完整性', () => {
    it('每个字符应包含所有必需字段', () => {
      const result = applyCharacterReplacement(TEST_TEXT, 0, 0, 0, FIXED_SEED);
      result.forEach((c, index) => {
        expect(c).toHaveProperty('char');
        expect(c).toHaveProperty('originalChar');
        expect(c).toHaveProperty('isError');
        expect(c).toHaveProperty('offsetX');
        expect(c).toHaveProperty('offsetY');
        expect(c).toHaveProperty('opacity');
        expect(c).toHaveProperty('ghostOffset');
        expect(typeof c.char).toBe('string');
        expect(typeof c.originalChar).toBe('string');
        expect(typeof c.isError).toBe('boolean');
        expect(typeof c.offsetX).toBe('number');
        expect(typeof c.offsetY).toBe('number');
        expect(typeof c.opacity).toBe('number');
        expect(typeof c.ghostOffset).toBe('number');
      });
    });

    it('输出数组长度应与输入文本长度一致', () => {
      const texts = ['', 'a', 'Hello', TEST_TEXT, '测试中文'];
      texts.forEach(text => {
        const result = applyCharacterReplacement(text, 0, 0, 0, FIXED_SEED);
        expect(result.length).toBe(text.length);
      });
    });
  });
});
