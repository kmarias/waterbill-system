const { computeAmount, dueDate } = require('../src/billing');

describe('computeAmount', () => {
  test.each([
    [0, 150], [6, 150], [10, 150], [11, 170], [25, 450],
  ])('%i m3 costs PHP %i', (m3, amount) => {
    expect(computeAmount(m3)).toBe(amount);
  });

  test('negative consumption is rejected', () => {
    expect(() => computeAmount(-1)).toThrow(RangeError);
  });
});

test('bills are due 15 days after they are made', () => {
  expect(dueDate(new Date(2026, 10, 21))).toBe('2026-12-06');   // months count from 0: 10 is November
});