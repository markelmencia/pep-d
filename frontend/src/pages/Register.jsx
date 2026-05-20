import authAPI from "../api/auth";
import {useState, useEffect} from 'react';
import ErrorComponent from "../components/ErrorComponent";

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
    return (
      <div>
        Cargando...
      </div>
    );
  }
  
  if (error) {
    return <ErrorComponent error={error}/>
  }

  return (
    <div>
      <title>PEP-D - Registro</title>
      <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Nombre de usuario"/>

      <button onClick={register}>
        Registrarse
      </button>
    </div>
  );
}

export default Register
