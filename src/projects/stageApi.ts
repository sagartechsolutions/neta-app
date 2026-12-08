// Moving a project to a stage, and the server's answer when it refuses one, in the person's language.
import { api } from '../lib/api';
import { T, type L3, type Lang } from '../../shared/library/types';

const STAGE_ERR: Record<string, L3> = {
  bad_stage: T('Please choose a stage from the list.', 'कृपया यादीतील टप्पा निवडा.', 'कृपया सूची में से चरण चुनें.'),
  bad_date: T('The date is not right. Please pick the date again.', 'दिनांक बरोबर नाही. कृपया दिनांक पुन्हा निवडा.', 'तारीख सही नहीं है. कृपया तारीख फिर से चुनें.'),
};
/** The message to show for a failed stage change (or project save): kind words for a refused stage or date, else as it came. */
export const stageError = (e: unknown, L: Lang) => STAGE_ERR[String((e as { code?: string })?.code)]?.[L] ?? (e as Error)?.message ?? String(e);

/** Moves a project to a stage through the stage route (checked on the server, recorded in its history). */
export const moveStage = (base: string, id: unknown, stage: string, note: string, date?: string) =>
  api.post(`${base}/projects/${String(id)}/stage`, { stage, note, ...(date ? { date } : {}) });
