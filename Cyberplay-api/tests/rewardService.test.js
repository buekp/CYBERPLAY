const test = require("node:test");
const assert = require("node:assert/strict");

const {
  calculatePixelBlasterReward
} = require("../services/rewardService");

test("should calculate valid enemy kills correctly", () => {
  const result = calculatePixelBlasterReward({
    basic: 2,
    fast: 3,
    armored: 1,
    elite: 1,
    boss: 1
  });

  assert.equal(result.totalScore, 260);
  assert.equal(result.coinsEarned, 26);
  assert.equal(result.leftoverPoints, 0);
});

test("should reject negative kill counts", () => {
  assert.throws(
    () => calculatePixelBlasterReward({ basic: -1 }),
    /Invalid kill count/
  );
});

test("should reject decimal kill counts", () => {
  assert.throws(
    () => calculatePixelBlasterReward({ basic: 1.5 }),
    /Invalid kill count/
  );
});

test("should reject unknown enemy types", () => {
  assert.throws(
    () => calculatePixelBlasterReward({ dragon: 5 }),
    /Unknown enemy type/
  );
});

test("should reject invalid input types", () => {
  assert.throws(
    () => calculatePixelBlasterReward(null),
    /Invalid enemy kill data/
  );

  assert.throws(
    () => calculatePixelBlasterReward([]),
    /Invalid enemy kill data/
  );
});

test("should correctly handle leftover points", () => {
  const result = calculatePixelBlasterReward({
    basic: 1
  });

  assert.equal(result.totalScore, 5);
  assert.equal(result.coinsEarned, 0);
  assert.equal(result.leftoverPoints, 5);
});

test("should reject scores exceeding the safe integer limit", () => {
  assert.throws(
    () => calculatePixelBlasterReward({
      boss: Number.MAX_SAFE_INTEGER
    }),
    /exceeds the allowed limit/
  );
});