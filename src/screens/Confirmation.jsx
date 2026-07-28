export default function Confirmation({ teamName, result, onChangePick, onSwitchTeam }) {
  const kept = result.playerName !== null;

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-phone bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="text-4xl mb-4">✅</div>
        <h1 className="text-2xl font-bold mb-2">Pick recorded</h1>
        <p className="text-gray-600 mb-6">
          {teamName} is {kept ? (
            <>
              keeping <span className="font-semibold text-gray-900">{result.playerName}</span> for{' '}
              <span className="font-semibold text-gray-900">${result.price}</span>
            </>
          ) : (
            <span className="font-semibold text-gray-900">keeping no player</span>
          )}
          .
        </p>

        <button
          className="w-full bg-field-green hover:bg-field-green-dark text-white font-semibold py-3 rounded-lg mb-3"
          onClick={onChangePick}
        >
          Change my pick
        </button>
        <button className="w-full text-gray-500 text-sm" onClick={onSwitchTeam}>
          Switch team
        </button>
      </div>
    </div>
  );
}
