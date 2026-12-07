import React, { useState } from 'react';
import { Sun, Moon, RotateCcw } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';
import { ATLAS_IMAGES } from '../../data/assets';
import { AtlasImage, PageHeader } from '../../components/ui/Primitives';

export function SettingsProfilePage() {
  const user = useAtlasStore((s) => s.user);
  const theme = useAtlasStore((s) => s.theme);
  const setTheme = useAtlasStore((s) => s.setTheme);
  const updateUserProfile = useAtlasStore((s) => s.updateUserProfile);
  const resetDemoData = useAtlasStore((s) => s.resetDemoData);

  const [form, setForm] = useState(user);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile(form);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        kicker="WORKSPACE · PREFERENCES"
        title="Settings & User Profile"
        description="Manage operator profile details, Dark/Light theme persistence, regional units, and demonstration dataset state."
      />

      <form onSubmit={handleSave} className="space-y-6">
        {/* Operator Profile */}
        <section className="p-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-5">
          <div className="flex items-center gap-4 pb-5 border-b border-[var(--border-subtle)]">
            <AtlasImage
              src={ATLAS_IMAGES.opsDirectorAvatar}
              alt={form.name}
              className="w-16 h-16 rounded-full object-cover border border-[var(--border-strong)]"
            />
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">{form.name}</h2>
              <p className="text-xs text-[var(--text-secondary)]">{form.role} · {form.organization}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="prof-name" className="block text-[var(--text-secondary)] mb-1">Full Name</label>
              <input
                id="prof-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label htmlFor="prof-email" className="block text-[var(--text-secondary)] mb-1">Email Address</label>
              <input
                id="prof-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label htmlFor="prof-role" className="block text-[var(--text-secondary)] mb-1">Operational Role</label>
              <input
                id="prof-role"
                type="text"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full px-3.5 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label htmlFor="prof-tz" className="block text-[var(--text-secondary)] mb-1">Display Timezone</label>
              <select
                id="prof-tz"
                value={form.timezone}
                onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                className="w-full px-3 py-2 rounded border border-[var(--border-strong)] bg-[var(--bg-main)] text-[var(--text-primary)]"
              >
                <option value="UTC">UTC (Coordinated Universal Time)</option>
                <option value="Europe/Amsterdam">CET — Rotterdam / Europe</option>
                <option value="Asia/Singapore">SGT — Singapore / APAC</option>
                <option value="America/Los_Angeles">PST — Los Angeles / North America</option>
              </select>
            </div>
          </div>
        </section>

        {/* Appearance & Units */}
        <section className="p-6 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-4">
          <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">Appearance & Preferences</h2>
          <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-[var(--border-subtle)] text-xs">
            <div>
              <p className="font-medium text-[var(--text-primary)]">Interface Theme</p>
              <p className="text-[var(--text-muted)]">Persisted across sessions in localStorage.</p>
            </div>
            <div className="inline-flex p-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded cursor-pointer ${
                  theme === 'dark' ? 'bg-[var(--bg-elevated)] text-[var(--accent-primary)] font-semibold' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" /> Dark
              </button>
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded cursor-pointer ${
                  theme === 'light' ? 'bg-[var(--bg-elevated)] text-[var(--accent-primary)] font-semibold' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" /> Light
              </button>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-[var(--text-primary)]">Receive critical disruption digest alerts (simulated)</span>
              <input
                type="checkbox"
                checked={form.emailAlerts}
                onChange={(e) => setForm({ ...form, emailAlerts: e.target.checked })}
                className="accent-[var(--accent-primary)] w-4 h-4"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-[var(--text-primary)]">Compact high-density table spacing</span>
              <input
                type="checkbox"
                checked={form.compactTables}
                onChange={(e) => setForm({ ...form, compactTables: e.target.checked })}
                className="accent-[var(--accent-primary)] w-4 h-4"
              />
            </label>
          </div>

          <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 cursor-pointer"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded border border-[var(--status-warning)]/50 text-[var(--status-warning)] hover:bg-[var(--status-warning)]/10 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Dataset
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
