import { useState } from 'react';

export default function TeamSelect({ teams, onSelect }) {
  const [value, setValue] = useState('');

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-phone sm:max-w-lg lg:max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden border-t-4 border-field-green">
        <img
          src="/keeper-hero.jpg"
          alt="Keeper Selection"
          className="w-full h-44 sm:h-52 lg:h-64 object-cover"
        />
        <div className="p-8 lg:p-10">
          <h1 className="text-2xl lg:text-3xl font-bold mb-2 text-field-green-dark">Goon Keeper Selection</h1>
          <p className="text-gray-600 mb-6 lg:text-lg">Pick your team to choose your keeper for next season.</p>

          <label className="block text-sm font-medium text-gray-700 mb-1">Your team</label>
          <select
            className="w-full border border-gray-300 rounded-lg px-3 py-3 mb-6 outline-none focus:border-field-green focus:ring-1 focus:ring-field-green"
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
            className="w-full bg-field-green hover:bg-field-green-dark text-white font-semibold py-3 lg:py-4 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={!value}
            onClick={() => onSelect(value)}
          >
            Continue
          </button>

          <a
            href="/currentkeepers"
            className="block text-center text-sm text-gray-400 hover:text-field-green mt-4"
          >
            View current picks
          </a>
        </div>
      </div>
    </div>
  );
}
