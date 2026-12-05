// A list column that shows a stored code (status, priority...) as a coloured chip in the person's language.
import { Chip } from '../components/ui';
import type { Column } from '../components/RecordPage';
import type { Row } from './api';
import type { Lang } from '../../shared/library/types';
import { word } from './words';

export const chipCol = (key: string, label: string, w: Parameters<typeof word>[0], L: Lang, extra: Partial<Column> = {}): Column => ({
  key, label, chip: true, ...extra,
  text: (r: Row) => word(w, r[key], L),
  render: (r: Row) => <Chip value={r[key]} text={word(w, r[key], L)} />,
});
