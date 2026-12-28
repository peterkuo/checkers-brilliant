'use strict';

const CheckersConfig = {
  id: 'checkers-brilliant',
  publicUrl: 'https://peterkuo.github.io/checkers-brilliant/',
  shortUrlLabel: 'peterkuo.github.io/checkers-brilliant',
  downloadPrefix: 'checkers-brilliant',
  levels: [1, 2, 3, 4, 5, 6],
  defaultLevel: 3,
  isBrilliant: true
};
if (typeof module !== 'undefined' && module.exports) module.exports = CheckersConfig;
