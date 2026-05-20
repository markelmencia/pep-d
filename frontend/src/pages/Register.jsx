import authAPI from "../api/auth";
import {useState, useEffect} from 'react';
import ErrorComponent from "../components/ErrorComponent";
import Header from "../components/Header";
import LoadingComponent from "../components/LoadingComponent";

// TODO: mejores errores en esta página

function Register() {
  const [text, setText] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const register = async () => {
    try {
      const registered = await authAPI.register(text)
      if (registered) {
        window.location.href = `http://localhost:5173/`
      }
    } catch (error) {
      setError(error)
    }
  };

  useEffect(() => {
    const checkSession = async () => {
      const result = await authAPI.check_pending()
      if (!result) {
        window.location.href = `http://localhost:8000/auth/google`
      }
      setLoading(false)
    };
    checkSession();
  }, []);

  if (loading) {
    return <LoadingComponent />
  }
  
  if (error) {
    return <ErrorComponent error={error}/>
  }

  return (
    <div>
      <Header/>
      <div className="h-[85vh] flex flex-col  justify-center">
        <div className="flex flex-col w-200 mx-auto py-10 p-5 text-center items-center border-3 rounded-xl">
          <title>PEP-D - Registro</title>
          <h3>Solo un paso más...</h3>
          <p>Introduce un nombre para el usuario de tu plataforma</p>
          <input className="bg-[#383838] text-[20px] focus:outline-none mb-4 text-center w-100 rounded-md p-1" type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Nombre de usuario"/>

          <div className="flex gap-2">
            <button className="font-bold bg-blue-400 text-xl px-3 py-1 rounded-md " onClick={register}>
              Registrarse
            </button>
            <button className="font-bold bg-red-600 text-xl px-3 py-1 rounded-md " onClick={() => {window.location.href = `/`}}>
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register
