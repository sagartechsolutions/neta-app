// Karyakartas: the worker network, each with a profile. (Owned by the parties and profiles feature.)
import { UserCheck } from 'lucide-react';
import { RecordPage } from '../components/RecordPage';
import { WaQuick } from '../components/WhatsApp';
import { useSession } from '../lib/session';
import type { Row } from '../lib/api';

const PHONE = (r: Row) => (r.phone ? <span className="inline-flex items-center gap-1"><a className="text-brand-700 hover:underline" href={`tel:${r.phone}`} onClick={(e) => e.stopPropagation()}>{String(r.phone)}</a><WaQuick phone={r.phone} /></span> : null);

export function KaryakartasPage() {
  const { t } = useSession();
  return (
    <RecordPage
      resource="karyakartas" title={t('Karyakartas')} singular="Karyakarta" icon={<UserCheck size={22} />}
      subtitle="Your worker network by village and booth."
      canWrite={['leader', 'pa', 'staff']}
      importable
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'phone', label: 'Mobile', type: 'tel' },
        { key: 'village_ward', label: 'Village / ward' },
        { key: 'booth_no', label: 'Booth no.' },
        { key: 'position', label: 'Responsibility', suggest: ['Booth pramukh', 'Panna pramukh', 'Shakha pramukh', 'Youth wing', 'Mahila wing', 'Village president', 'Social media'] },
        { key: 'dob', label: 'Date of birth', type: 'date' },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'name', label: 'Name', className: 'font-medium' },
        { key: 'phone', label: 'Mobile', render: PHONE, text: (r) => String(r.phone ?? '') },
        { key: 'village_ward', label: 'Village / ward' },
        { key: 'booth_no', label: 'Booth' },
        { key: 'position', label: 'Responsibility' },
      ]}
    />
  );
}
