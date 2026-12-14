import * as migration_20261213_110242_initial from './20261213_110242_initial';
import * as migration_20261214_121102_about_page_sections from './20261214_121102_about_page_sections';

export const migrations = [
  {
    up: migration_20261213_110242_initial.up,
    down: migration_20261213_110242_initial.down,
    name: '20261213_110242_initial',
  },
  {
    up: migration_20261214_121102_about_page_sections.up,
    down: migration_20261214_121102_about_page_sections.down,
    name: '20261214_121102_about_page_sections'
  },
];
