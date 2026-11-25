import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { AccessIcon } from '../components/server-access/AccessIcon';
import { ServerAccessHistory } from '../components/server-access/ServerAccessHistory';
import { ServerAccessPurposeForm } from '../components/server-access/ServerAccessPurposeForm';

export function ServerAccessPage() {
  const { role, user } = useAuth();
  const canReadHistory = role === 'Super Admin';
  const [selected, setSelected] = useState(null);
  const tab = canReadHistory ? selected ?? 'history' : 'purpose';
  const tabs = canReadHistory ? [['history', 'Riwayat Akses'], ['purpose', 'Input Tujuan']] : [['purpose', 'Input Tujuan']];

  return <>
    <div className="text-slate-900 dark:text-slate-100">
      <nav className="flex w-fit gap-2 border-b border-slate-200 dark:border-slate-700" aria-label="Menu Server Access">
        {tabs.map(([value, label]) => <button type="button" key={value} aria-pressed={tab === value} onClick={() => setSelected(value)}
          className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold ${tab === value ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 dark:text-slate-400'}`}><AccessIcon name={value === 'history' ? 'history' : 'edit'} />{label}</button>)}
      </nav>
      {tab === 'history' ? <ServerAccessHistory /> : (
        <ServerAccessPurposeForm key={user?.id} onSubmitted={() => {
          if (canReadHistory) setSelected('history');
        }} />
      )}
    </div>
  </>;
}
