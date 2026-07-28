import { useState } from 'react';

export default function TeamSelect({ teams, onSelect }) {
  const [value, setValue] = useState('');

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-phone bg-white rounded-2xl shadow-lg overflow-hidden">
        <img
          src="/keeper-hero.jpg"
          alt="Keeper Selection"
          className="w-full h-40 object-cover"
        />
        <div className="p-8">
          <h1 className="text-2xl font-bold mb-2">Keeper Selection</h1>
          <p className="text-gray-600 mb-6">Pick your team to choose your keeper for next season.</p>

          <label className="block text-sm font-medium text-gray-700 mb-1">Your team</label>
          <select
            className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-6"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          >
            <option value="" disabled>
              Select a team…
            </option>
            {teams.map((team) => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>

          <button
            className="w-full bg-field-green hover:bg-field-green-dark text-white font-semibold py-3 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={!value}
            onClick={() => onSelect(value)}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
