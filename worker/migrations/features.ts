// Database changes for: features each plan opens (shared/features.ts). Reserved migration id: 22.
// Never change an entry after it has gone live.
//   offices.plan_extras  JSON given by admin to one office: extra features, posts, storage, AI uses a day, till a date
export const MIGRATIONS_FEATURES: { id: number; sql: string }[] = [
  { id: 22, sql: 'ALTER TABLE offices ADD COLUMN plan_extras TEXT;' },
];
