import { describe, expect, it } from 'vitest';
import {
  convertUnit,
  formatIngredientLine,
  formatQuantity,
  normalizeUnit,
  pluralizeUnit,
  scaleQuantity,
} from '../units';

describe('units utility', () => {
  it('formats common decimals as clean Unicode fractions', () => {
    expect(formatQuantity(0.5, 'cup')).toBe('½');
    expect(formatQuantity(1.5, 'cup')).toBe('1½');
    expect(formatQuantity(0.25, 'tsp')).toBe('¼');
    expect(formatQuantity(2.75, 'cup')).toBe('2¾');
    expect(formatQuantity(0.33, 'cup')).toBe('⅓');
  });

  it('rounds metric weights and volumes neatly without fractions', () => {
    expect(formatQuantity(403.6, 'g')).toBe('405');
    expect(formatQuantity(28.35, 'g')).toBe('28');
    expect(formatQuantity(1.5, 'kg')).toBe('1.5');
  });

  it('normalizes and pluralizes unit labels', () => {
    expect(normalizeUnit('Tablespoons')).toBe('tbsp');
    expect(normalizeUnit('cloves')).toBe('clove');
    expect(pluralizeUnit('clove', 1)).toBe('clove');
    expect(pluralizeUnit('clove', 5)).toBe('cloves');
    expect(pluralizeUnit('tbsp', 4)).toBe('tbsp');
  });

  it('scales quantities proportionally by servings', () => {
    expect(scaleQuantity(2, 4, 8)).toBe(4);
    expect(scaleQuantity(1, 2, 3)).toBe(1.5);
  });

  it('converts between US and Metric systems', () => {
    const ml = convertUnit(1, 'cup', 'metric');
    expect(ml.unit).toBe('ml');
    expect(Math.round(ml.quantity)).toBe(240);

    const oz = convertUnit(28.35, 'g', 'us');
    expect(oz.unit).toBe('oz');
    expect(Math.round(oz.quantity)).toBe(1);

    expect(formatIngredientLine(1.5, 'cup', 'us')).toBe('1½ cups');
  });
});
