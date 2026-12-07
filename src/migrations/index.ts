import * as migration_20261030_003953_initial from './20261030_003953_initial';
import * as migration_20261030_014915_users_roles from './20261030_014915_users_roles';
import * as migration_20261030_031525_categories from './20261030_031525_categories';
import * as migration_20261030_035148_tags from './20261030_035148_tags';
import * as migration_20261030_035731_media_metadata from './20261030_035731_media_metadata';
import * as migration_20261030_041127_authors from './20261030_041127_authors';
import * as migration_20261030_211826_articles from './20261030_211826_articles';
import * as migration_20261104_223151_add_media_object_key from './20261104_223151_add_media_object_key';
import * as migration_20261120_190000_article_slug_redirects from './20261120_190000_article_slug_redirects';
import * as migration_20261120_223000_article_editorial_metadata from './20261120_223000_article_editorial_metadata';
import * as migration_20261207_203927_reconcile_article_schema from './20261207_203927_reconcile_article_schema';

export const migrations = [
  {
    up: migration_20261030_003953_initial.up,
    down: migration_20261030_003953_initial.down,
    name: '20261030_003953_initial',
  },
  {
    up: migration_20261030_014915_users_roles.up,
    down: migration_20261030_014915_users_roles.down,
    name: '20261030_014915_users_roles',
  },
  {
    up: migration_20261030_031525_categories.up,
    down: migration_20261030_031525_categories.down,
    name: '20261030_031525_categories',
  },
  {
    up: migration_20261030_035148_tags.up,
    down: migration_20261030_035148_tags.down,
    name: '20261030_035148_tags',
  },
  {
    up: migration_20261030_035731_media_metadata.up,
    down: migration_20261030_035731_media_metadata.down,
    name: '20261030_035731_media_metadata',
  },
  {
    up: migration_20261030_041127_authors.up,
    down: migration_20261030_041127_authors.down,
    name: '20261030_041127_authors',
  },
  {
    up: migration_20261030_211826_articles.up,
    down: migration_20261030_211826_articles.down,
    name: '20261030_211826_articles',
  },
  {
    up: migration_20261104_223151_add_media_object_key.up,
    down: migration_20261104_223151_add_media_object_key.down,
    name: '20261104_223151_add_media_object_key',
  },
  {
    up: migration_20261120_190000_article_slug_redirects.up,
    down: migration_20261120_190000_article_slug_redirects.down,
    name: '20261120_190000_article_slug_redirects',
  },
  {
    up: migration_20261120_223000_article_editorial_metadata.up,
    down: migration_20261120_223000_article_editorial_metadata.down,
    name: '20261120_223000_article_editorial_metadata',
  },
  {
    up: migration_20261207_203927_reconcile_article_schema.up,
    down: migration_20261207_203927_reconcile_article_schema.down,
    name: '20261207_203927_reconcile_article_schema'
  },
];
