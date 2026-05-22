'use client';

import { useRouter } from 'next/navigation';
import { Icons } from '@/components/shell/Icons';
import { useFabContext } from '@/components/shell/FabContext';

// Global floating action button. Renders the current page's registered
// action (see useFab); falls back to quick idea capture everywhere else.
export default function Fab() {
  const router = useRouter();
  const { action } = useFabContext();

  const label = action?.label ?? 'Quick capture';
  const onClick = action?.onClick ?? (() => router.push('/ideas/capture'));

  return (
    <button className="pm-fab" aria-label={label} title={label} onClick={onClick}>
      <Icons.Plus size={18} />
      <span className="pm-fab-label">{label}</span>
    </button>
  );
}
