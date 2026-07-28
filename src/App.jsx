import { useState } from 'react';
import { KEEPER_OPTIONS } from '../data/keeperOptions.js';
import TeamSelect from './screens/TeamSelect.jsx';
import KeeperForm from './screens/KeeperForm.jsx';
import Confirmation from './screens/Confirmation.jsx';

const TEAMS = Object.keys(KEEPER_OPTIONS).sort();

export default function App() {
  const [teamName, setTeamName] = useState(null);
  const [lastResult, setLastResult] = useState(null); // { playerName, price } | null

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
      options={KEEPER_OPTIONS[teamName]}
      onSubmitted={setLastResult}
      onSwitchTeam={() => setTeamName(null)}
    />
  );
}
