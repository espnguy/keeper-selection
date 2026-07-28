export default function Confirmation({ teamName, result, onChangePick, onSwitchTeam }) {
  const kept = result.playerName !== null;

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-phone sm:max-w-lg lg:max-w-2xl bg-white rounded-2xl shadow-xl p-8 lg:p-10 text-center border-t-4 border-field-green">
        <div className="text-4xl mb-4">✅</div>
        <h1 className="text-2xl lg:text-3xl font-bold mb-2 text-field-green-dark">Pick recorded</h1>
        <p className="text-gray-600 mb-6 lg:text-lg">
          {teamName} is {kept ? (
            <>
              keeping <span className="font-semibold text-gray-900">{result.playerName}</span> for{' '}
              <span className="font-bold text-amber-700">${result.price}</span>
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
