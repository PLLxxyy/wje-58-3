import { describe, it, expect } from 'vitest';
import { generateInkSpots } from './inkGenerator';

const FIXED_SEED = 12345;
const TEST_WIDTH = 800;
const TEST_HEIGHT = 1000;

describe('inkGenerator', () => {
  describe('墨点数量', () => {
    it('density 为 0 时不应生成任何墨点', () => {
      const spots = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 0, FIXED_SEED);
      expect(spots.length).toBe(0);
    });

    it('density 为 10 时应生成 30 个墨点 (10 * 3)', () => {
      const spots = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 10, FIXED_SEED);
      expect(spots.length).toBe(30);
    });

    it('density 为 25 时应生成 75 个墨点 (25 * 3)', () => {
      const spots = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 25, FIXED_SEED);
      expect(spots.length).toBe(75);
    });

    it('density 为 100 时应生成 300 个墨点 (100 * 3)', () => {
      const spots = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 100, FIXED_SEED);
      expect(spots.length).toBe(300);
    });

    it('墨点数量应精确等于 density * 3', () => {
      for (let density = 0; density <= 100; density += 10) {
        const spots = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, density, FIXED_SEED);
        expect(spots.length).toBe(Math.floor(density * 3));
      }
    });
  });

  describe('墨点属性范围', () => {
    const spots = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 50, FIXED_SEED);

    it('x 坐标应在 [0, width] 范围内', () => {
      spots.forEach(spot => {
        expect(spot.x).toBeGreaterThanOrEqual(0);
        expect(spot.x).toBeLessThanOrEqual(TEST_WIDTH);
      });
    });

    it('y 坐标应在 [0, height] 范围内', () => {
      spots.forEach(spot => {
        expect(spot.y).toBeGreaterThanOrEqual(0);
        expect(spot.y).toBeLessThanOrEqual(TEST_HEIGHT);
      });
    });

    it('size 应在 [1, 8] 范围内', () => {
      spots.forEach(spot => {
        expect(spot.size).toBeGreaterThanOrEqual(1);
        expect(spot.size).toBeLessThanOrEqual(8);
      });
    });

    it('opacity 应在 [0.1, 0.6] 范围内', () => {
      spots.forEach(spot => {
        expect(spot.opacity).toBeGreaterThanOrEqual(0.1);
        expect(spot.opacity).toBeLessThanOrEqual(0.6);
      });
    });

    it('type 应为 dot, smudge, feather 之一', () => {
      const validTypes = ['dot', 'smudge', 'feather'] as const;
      spots.forEach(spot => {
        expect(validTypes).toContain(spot.type);
      });
    });
  });

  describe('墨点类型分布', () => {
    it('大量墨点中 dot 应占约 60%', () => {
      const spots = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 100, FIXED_SEED);
      const dotCount = spots.filter(s => s.type === 'dot').length;
      const dotPercentage = (dotCount / spots.length) * 100;
      expect(dotPercentage).toBeGreaterThan(50);
      expect(dotPercentage).toBeLessThan(70);
    });

    it('大量墨点中 smudge 应占约 25%', () => {
      const spots = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 100, FIXED_SEED);
      const smudgeCount = spots.filter(s => s.type === 'smudge').length;
      const smudgePercentage = (smudgeCount / spots.length) * 100;
      expect(smudgePercentage).toBeGreaterThan(15);
      expect(smudgePercentage).toBeLessThan(35);
    });

    it('大量墨点中 feather 应占约 15%', () => {
      const spots = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 100, FIXED_SEED);
      const featherCount = spots.filter(s => s.type === 'feather').length;
      const featherPercentage = (featherCount / spots.length) * 100;
      expect(featherPercentage).toBeGreaterThan(5);
      expect(featherPercentage).toBeLessThan(25);
    });
  });

  describe('固定 seed 结果稳定性', () => {
    it('相同 seed 和参数下结果应完全一致', () => {
      const spots1 = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 25, FIXED_SEED);
      const spots2 = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 25, FIXED_SEED);
      expect(spots1).toEqual(spots2);
    });

    it('不同 seed 下结果应不同', () => {
      const spots1 = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 50, 111);
      const spots2 = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 50, 222);
      expect(spots1).not.toEqual(spots2);
    });

    it('多次调用相同参数结果保持稳定', () => {
      const results = [];
      for (let i = 0; i < 5; i++) {
        results.push(generateInkSpots(400, 600, 30, FIXED_SEED));
      }
      for (let i = 1; i < results.length; i++) {
        expect(results[i]).toEqual(results[0]);
      }
    });

    it('第一个墨点位置在固定 seed 下应可预测', () => {
      const spots = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 10, FIXED_SEED);
      expect(spots[0]).toMatchSnapshot();
    });
  });

  describe('不同尺寸画布', () => {
    it('小画布墨点坐标应在小范围内', () => {
      const smallWidth = 100;
      const smallHeight = 100;
      const spots = generateInkSpots(smallWidth, smallHeight, 10, FIXED_SEED);
      spots.forEach(spot => {
        expect(spot.x).toBeGreaterThanOrEqual(0);
        expect(spot.x).toBeLessThanOrEqual(smallWidth);
        expect(spot.y).toBeGreaterThanOrEqual(0);
        expect(spot.y).toBeLessThanOrEqual(smallHeight);
      });
    });

    it('大画布墨点坐标应在大范围内', () => {
      const largeWidth = 2000;
      const largeHeight = 3000;
      const spots = generateInkSpots(largeWidth, largeHeight, 10, FIXED_SEED);
      spots.forEach(spot => {
        expect(spot.x).toBeGreaterThanOrEqual(0);
        expect(spot.x).toBeLessThanOrEqual(largeWidth);
        expect(spot.y).toBeGreaterThanOrEqual(0);
        expect(spot.y).toBeLessThanOrEqual(largeHeight);
      });
    });
  });

  describe('输出结构完整性', () => {
    it('每个墨点应包含所有必需字段', () => {
      const spots = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 10, FIXED_SEED);
      spots.forEach(spot => {
        expect(spot).toHaveProperty('x');
        expect(spot).toHaveProperty('y');
        expect(spot).toHaveProperty('size');
        expect(spot).toHaveProperty('opacity');
        expect(spot).toHaveProperty('type');
        expect(typeof spot.x).toBe('number');
        expect(typeof spot.y).toBe('number');
        expect(typeof spot.size).toBe('number');
        expect(typeof spot.opacity).toBe('number');
        expect(['dot', 'smudge', 'feather']).toContain(spot.type);
      });
    });

    it('density 为 0 时应返回空数组', () => {
      const spots = generateInkSpots(TEST_WIDTH, TEST_HEIGHT, 0, FIXED_SEED);
      expect(spots).toEqual([]);
      expect(Array.isArray(spots)).toBe(true);
    });
  });
});
