import { useEffect, useState } from 'react';

const NONE = '__NONE__';

export default function KeeperForm({ teamName, options, onSubmitted, onSwitchTeam }) {
  const [loading, setLoading] = useState(true);
  const [submissionsOpen, setSubmissionsOpen] = useState(true);
  const [selected, setSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/keeper?team=${encodeURIComponent(teamName)}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setSubmissionsOpen(data.submissionsOpen);
        if (data.currentPick) {
          setSelected(data.currentPick.playerName === null ? NONE : data.currentPick.playerName);
        }
      })
      .catch(() => setError('Could not load your current pick. You can still submit below.'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [teamName]);

  async function handleSubmit() {
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/keeper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamName,
          playerName: selected === NONE ? null : selected,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong.');
        return;
      }
      onSubmitted({
        playerName: data.currentPick.playerName,
        price: data.currentPick.price,
      });
    } catch {
      setError('Network error — please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-phone bg-white rounded-2xl shadow-lg p-8">
        <button className="text-sm text-gray-500 mb-4" onClick={onSwitchTeam}>
          ← Switch team
        </button>
        <h1 className="text-2xl font-bold mb-1">{teamName}</h1>
        <p className="text-gray-600 mb-6">Select the one player you'd like to keep.</p>

        {loading ? (
          <p className="text-gray-500">Loading…</p>
        ) : !submissionsOpen ? (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg p-4 mb-4">
            Keeper submissions are closed.
            {selected && (
              <p className="mt-2 font-medium">
                Your recorded pick: {selected === NONE ? 'Keeping no player' : selected}
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="space-y-2 mb-6">
              <label
                className={`flex items-center gap-3 border rounded-lg px-4 py-3 cursor-pointer ${
                  selected === NONE ? 'border-field-green bg-green-50' : 'border-gray-200'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected === NONE}
                  onChange={() => setSelected(NONE)}
                />
                <span className="font-medium">Keep No Player</span>
              </label>

              {options.map((opt) => (
                <label
                  key={opt.player}
                  className={`flex items-center justify-between gap-3 border rounded-lg px-4 py-3 cursor-pointer ${
                    selected === opt.player ? 'border-field-green bg-green-50' : 'border-gray-200'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selected === opt.player}
                      onChange={() => setSelected(opt.player)}
                    />
                    <span>{opt.player}</span>
                  </span>
                  <span className="text-gray-500 font-medium">${opt.price}</span>
                </label>
              ))}
            </div>

            {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

            <button
              className="w-full bg-field-green hover:bg-field-green-dark text-white font-semibold py-3 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
              disabled={!selected || submitting}
              onClick={handleSubmit}
            >
              {submitting ? 'Submitting…' : 'Submit Pick'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
