import * as migration_20261213_110242_initial from './20261213_110242_initial';
import * as migration_20261214_121102_about_page_sections from './20261214_121102_about_page_sections';
import * as migration_20261215_055230_universities from './20261215_055230_universities';
import * as migration_20261215_071101_university_abbreviation from './20261215_071101_university_abbreviation';
import * as migration_20261215_074500_university_offer_slug from './20261215_074500_university_offer_slug';

export const migrations = [
  {
    up: migration_20261213_110242_initial.up,
    down: migration_20261213_110242_initial.down,
    name: '20261213_110242_initial',
  },
  {
    up: migration_20261214_121102_about_page_sections.up,
    down: migration_20261214_121102_about_page_sections.down,
    name: '20261214_121102_about_page_sections',
  },
  {
    up: migration_20261215_055230_universities.up,
    down: migration_20261215_055230_universities.down,
    name: '20261215_055230_universities',
  },
  {
    up: migration_20261215_071101_university_abbreviation.up,
    down: migration_20261215_071101_university_abbreviation.down,
    name: '20261215_071101_university_abbreviation',
  },
  {
    up: migration_20261215_074500_university_offer_slug.up,
    down: migration_20261215_074500_university_offer_slug.down,
    name: '20261215_074500_university_offer_slug'
  },
];
