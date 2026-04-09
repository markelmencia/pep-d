import {authAPI} from "../api/endpoints";
import {useState, useEffect} from 'react';

function Register() {
  const [text, setText] = useState("");

  const register = async () => {
    const registered = await authAPI.register(text)
    if (registered) {
      window.location.href = `http://localhost:5173/`
    }
  };

  useEffect(() => {
    const checkSession = async () => {
      const result = await authAPI.check_pending()
      if (!result) {
        console.log("User did not have a pending session. Redirecting to login...")
        window.location.href = `http://localhost:8000/auth/google`
      }
    };
    checkSession();
  }, []);

  return (
    <div>
      <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Nombre de usuario"/>

      <button onClick={register}>
        Registrarse
      </button>
    </div>
  );
}

export default Register

