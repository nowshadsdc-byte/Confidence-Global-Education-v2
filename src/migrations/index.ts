import * as migration_20261213_110242_initial from './20261213_110242_initial';

export const migrations = [
  {
    up: migration_20261213_110242_initial.up,
    down: migration_20261213_110242_initial.down,
    name: '20261213_110242_initial'
  },
];
