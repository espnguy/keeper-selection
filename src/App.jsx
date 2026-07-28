import { useEffect, useState } from 'react';
import TeamSelect from './screens/TeamSelect.jsx';
import KeeperForm from './screens/KeeperForm.jsx';
import Confirmation from './screens/Confirmation.jsx';

export default function App() {
  const [options, setOptions] = useState(null); // null while loading
  const [teamName, setTeamName] = useState(null);
  const [lastResult, setLastResult] = useState(null); // { playerName, price } | null

  useEffect(() => {
    fetch('/api/options')
      .then((r) => r.json())
      .then(setOptions)
      .catch(() => setOptions({}));
  }, []);

  if (!options) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading…</p>
      </div>
    );
  }

  const TEAMS = Object.keys(options).sort();

  if (!teamName) {
    return <TeamSelect teams={TEAMS} onSelect={setTeamName} />;
  }

  if (lastResult) {
    return (
      <Confirmation
        teamName={teamName}
        result={lastResult}
        onChangePick={() => setLastResult(null)}
        onSwitchTeam={() => {
          setTeamName(null);
          setLastResult(null);
        }}
      />
    );
  }

  return (
    <KeeperForm
      teamName={teamName}
      options={options[teamName]}
      onSubmitted={setLastResult}
      onSwitchTeam={() => setTeamName(null)}
    />
  );
}
