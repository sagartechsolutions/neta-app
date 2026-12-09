// Small pieces shared by the team sheets: the +91 mobile box, and the "Ready. Send the link" note with the WhatsApp button.
import { Copy, Link2 } from 'lucide-react';
import { toast } from '../../components/ui';
import { WaIcon } from '../../components/WhatsApp';
import { waLink } from '../../lib/format';
import type { Lang } from '../../../shared/library/types';
import { W } from './words';

export function MobileBox({ value, onChange, label, fixed, id }: { value: string; onChange?: (v: string) => void; label: string; fixed?: boolean; id: string }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}{!fixed && ' *'}</label>
      <div className={`flex min-w-0 items-center rounded-lg border border-slate-300 shadow-xs focus-within:border-brand-500 focus-within:ring-3 focus-within:ring-brand-100 ${fixed ? 'bg-slate-50' : 'bg-white'}`}>
        <span className="border-r border-slate-200 px-2.5 text-sm text-slate-500">+91</span>
        <input id={id} className="min-h-10 min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none" type="tel" inputMode="numeric" autoComplete="off" placeholder="98XXXXXXXX"
          readOnly={fixed} value={value} onChange={(e) => onChange?.(e.target.value.replace(/\D/g, '').slice(-10))} />
      </div>
    </div>
  );
}

/** After adding someone (or handing over, or sending again): the link to send. It works once, for 7 days. */
export function LinkNote({ name, phone, token, office, L }: { name: string; phone: string; token: string; office: string; L: Lang }) {
  const link = `${location.origin}/join#${token}`;
  async function copy() {
    try { await navigator.clipboard.writeText(link); toast(W.copied[L]); } catch { toast(link); }
  }
  return (
    <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
      <p className="font-semibold">{W.ready(name)[L]}</p>
      <p className="text-sm leading-relaxed">{W.linkAbout[L]}</p>
      <div className="flex items-start gap-2 rounded-lg bg-white/70 px-3 py-2 text-xs text-slate-600"><Link2 size={14} className="mt-0.5 shrink-0" /><span className="break-all">{link}</span></div>
      <div className="flex flex-wrap gap-2">
        <a className="btn-wa min-h-10" href={waLink(phone, W.waText(office, link)[L])} target="_blank" rel="noreferrer"><WaIcon size={16} /> {W.sendWa[L]}</a>
        <button type="button" className="btn-outline min-h-10" onClick={copy}><Copy size={15} /> {W.copyLink[L]}</button>
      </div>
    </div>
  );
}
