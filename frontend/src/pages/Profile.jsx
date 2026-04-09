import Header from "../components/Header";
import {useState, useEffect} from 'react';
import {authAPI} from "../api/endpoints";

function Profile() {
  const [user, setUser] = useState([]);
  const [loading, setLoading] = useState(true);

  async function logout() {
    const loggedOff = await authAPI.logout()
    if (loggedOff) {
      window.location.href = `http://localhost:5173/`
    }
  }

  useEffect(() => {
    const checkSession = async () => {
      try {
        const data = await authAPI.me()
        setUser(data)
      } catch (error) {
        console.log(error)
        window.location.href = `http://localhost:8000/auth/google`
      } finally {
        setLoading(false);
      }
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

    return (
    <div>
        <Header />
        <h1>{user.username}</h1>
        <button onClick={logout}>Cerrar sesión</button>
    </div>
    );
}

export default Profile