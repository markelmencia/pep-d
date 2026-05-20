export default function ErrorComponent({error}) {
  return (
    <div className="flex flex-col items-center h-screen justify-center flex-1 gap-4">
      <h2 className="text-red-500">Error</h2>
      <p className="text-white m-0">{error.message}</p>
      <button onClick={() => window.history.back()} className="p-1 px-3 border-2 rounded-xl font-bold">Volver atrás</button>
    </div>
  );
}