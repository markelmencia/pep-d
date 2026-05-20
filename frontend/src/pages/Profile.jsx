import { useState, useEffect, useRef } from 'react';
import userAPI from "../api/users"
import authAPI from "../api/auth"
import exerciseAPI from '../api/exercises';
import { useParams } from 'react-router-dom';
import Header from "../components/Header"
import crown from "../assets/crown.svg"
import pythonLogo from "../assets/python-light.svg"
import javaLogo from "../assets/java.svg"
import cLogo from "../assets/c.svg"
import { DifficultyTag } from "../components/ExerciseComponents"
import { Link } from 'react-router-dom';

// TODO: logo
// TODO: eliminar cuenta
// TODO: responsive

function User({includeOptions}) {

  const {username} = useParams()
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState([]);
  const [ranking, setRanking] = useState(0);
  const [pythonCompletions, setPythonCompletions] = useState(0);
  const [javaCompletions, setJavaCompletions] = useState(0);
  const [cCompletions, setCCompletions] = useState(0);
  const [totalPythonExercises, setTotalPythonExercises] = useState(0);
  const [totalJavaExercises, setTotalJavaExercises] = useState(0);
  const [totalCExercises, setTotalCExercises] = useState(0);
  const [nameChange, setNameChange] = useState(false);
  const [inputUsername, setInputUsername] = useState("");
  const inputRef = useRef(null);
  const inputUsernamePlaceholder = "Nombre de usuario"

  async function logout() {
    const loggedOff = await authAPI.logout()
    if (loggedOff) {
      window.location.href = `http://localhost:5173/`
    }
  }

  async function confirmUsernameChange() {
    try {
      await userAPI.changeUsername(inputUsername)
      window.location.href = `http://localhost:5173/profile`
    } catch (error) {
      setError("Usuario no válido")
    }
  }

  async function deleteUser() {
    try {
      await userAPI.deleteUser(user.id)
      window.location.href = `http://localhost:5173/`
    } catch (error) {
      setError("Error al eliminar de usuario")
    }
  }

  useEffect(() => {
    const checkSession = async () => {
      try {
        const data = await authAPI.me()
        if (!data) {
          window.location.href = `http://localhost:8000/auth/google`
        }
        setUser(data)
      } catch (error) {
        console.log(error)
        window.location.href = `http://localhost:8000/auth/google`
      } finally {
        setLoading(false);
      }
    };

    if (includeOptions) {
      checkSession();
    }

    if (nameChange && inputRef.current) {
      inputRef.current.focus();
    }

    const fetchData = async () => {
      try {
        const users = await userAPI.getUsers();
        var user = null
        if (includeOptions) {
          user = await authAPI.me();
        } else {
          user = await userAPI.getUserByUsername(username);
        }

        users.sort((a, b) => b.points - a.points);

        const userRank = users.findIndex(u => u.id === user.id) + 1;

        setUser(user);
        setRanking(userRank);
        setInputUsername(user.username);
        setPythonCompletions(user.completions.filter(completion => completion.exercise.language === "python").length);
        setJavaCompletions(user.completions.filter(completion => completion.exercise.language === "java").length);
        setCCompletions(user.completions.filter(completion => completion.exercise.language === "c").length);
        setTotalPythonExercises((await exerciseAPI.getLanguageExercises("python")).length);
        setTotalJavaExercises((await exerciseAPI.getLanguageExercises("java")).length);
        setTotalCExercises((await exerciseAPI.getLanguageExercises("c")).length);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [username, nameChange]);

  if (loading) {
    return (
      <div>
        Cargando...
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div>
          <h2>Error</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <title>{`PEP-D - ${user.username}`}</title>
      <Header />
      <div className='flex p-5 flex-col mx-auto items-center justify-center mt-20 border-4 border-[#383838] max-w-200 rounded-2xl'>
        <div className='flex flex-col items-center justify-center'>
          {user.is_admin && <div className={`text-[14px] inline-block border-2 mb-1 rounded-lg font-bold px-2 border-red-600 bg-red-600`}>
            admin
          </div>}
          <h2 className='relative'>
            {ranking === 1 && !nameChange && <img src={crown} alt="Imagen de una corona" className='absolute rotate-16 w-11 h-11 mt-2 -right-5 -top-7'/>} 
            {nameChange ? <input ref={inputRef} maxLength={20} className="outline-none text-center h-15" style={{ width: `${(inputUsername || inputUsernamePlaceholder).length}ch`}} type="text" value={inputUsername} onChange={(e) => setInputUsername(e.target.value)} placeholder={inputUsernamePlaceholder}/> : user.username}
          </h2>
        </div>
        <hr className='my-2 w-30 text-[#383838]'/>
        <span className='text-[#9a9a9a] mb-4'>Usuari@ desde el {new Date(user.join_date).toLocaleDateString()}</span>
        <div>
          <span className='font-bold mx-1'>{user.points} puntos</span>
          <span className={`mx-1 border-2 ${ranking === 1 ? "border-amber-400 bg-amber-400 font-bold" : ranking === 2 ? "border-gray-400 bg-gray-400 font-bold" : ranking === 3 ? "bg-amber-700 border-amber-700 font-bold" : "border-[#383838] bg-[#383838]"} rounded-2xl px-2`}>#{ranking}</span>
        </div>

        <span className='mx-1 text-[#9a9a9a]'>{user.total_attempts} intento(s) en ejercicios totales</span>
        {includeOptions && <div className='flex gap-3'>
          <button onClick={() => {setNameChange(!nameChange)}} className={`rounded-lg p-1 mt-3 px-2 font-bold ${nameChange ? "bg-red-600" : "bg-blue-400"}`}>{nameChange ? "Cancelar" : "Cambiar nombre"}</button>
          {nameChange ? <button onClick={confirmUsernameChange} className='rounded-lg p-1 mt-3 px-2 font-bold bg-green-600'>Confirmar nombre</button> : <button onClick={logout} className='rounded-lg p-1 mt-3 px-2 font-bold bg-red-600'>Cerrar sesión</button>}
          <button onClick={deleteUser} className='rounded-lg p-1 mt-3 px-2 bg-red-600 font-bold'>Eliminar cuenta</button>
        </div>}
      </div>

      <div className='flex p-5 flex-col mx-auto items-center justify-center max-w-200 rounded-2xl'>
        <h3 className='mb-3'>Progreso</h3>
        <div className='flex gap-10'>
          <div className='flex flex-col items-center'>
            <Link to={"/exercises/?languages=python"}>
              <img src={pythonLogo} alt="Logo de Python" className='m-3 w-30 h-30'/>
            </Link>
            <span className='font-bold'>Ejercicios de <span className='text-[#306998] font-extrabold'>Python</span></span>
            <div className="relative w-40 mt-2 max-w-md h-4 border-3 border-[#306998] rounded-full overflow-hidden">
                <div className="absolute h-full bg-[#306998]" style={{width: `${(pythonCompletions * 100) / totalPythonExercises}%`}}></div>
            </div>
            <span className='my-1'>{`${pythonCompletions}/${totalPythonExercises}`}</span>
          </div>
          <div className='flex flex-col items-center'>
            <Link to={"/exercises/?languages=java"}>
              <img src={javaLogo} alt="Logo de Java" className='ml-4 m-3 w-30 h-30'/>
            </Link>
            <span className='font-bold'>Ejercicios de <span className='text-[#F44336] font-extrabold'>Java</span></span>
            <div className="relative w-40 mt-2 max-w-md h-4 border-3 border-[#F44336] rounded-full overflow-hidden">
                <div className="absolute h-full bg-[#F44336]" style={{width: `${(javaCompletions * 100) / totalJavaExercises}%`}}></div>
            </div>
            <span className='my-1'>{`${javaCompletions}/${totalJavaExercises}`}</span>
          </div>
          <div className='flex flex-col items-center'>
            <Link to={"/exercises/?languages=c"}>
              <img src={cLogo} alt="Logo de C" className='m-3 w-30 h-30'/>
            </Link>
            <span className='font-bold'>Ejercicios de <span className='text-[#4c97e7] font-extrabold'>C</span></span>
            <div className="relative w-40 mt-2 max-w-md h-4 border-3 border-[#4c97e7] rounded-full overflow-hidden">
                <div className="absolute h-full bg-[#4c97e7]" style={{width: `${(cCompletions * 100) / totalCExercises}%`}}></div>
            </div>
            <span className='my-1'>{`${cCompletions}/${totalCExercises}`}</span>
          </div>
        </div>
      </div>

      <div className='flex p-5 flex-col mx-auto max-w-200'>
        <h3 className='mb-3 text-center'>Ejercicios completados</h3>

        <ul className='max-h-70 overflow-auto'>
          {user.completions.map(completion => (
            <li className='flex items-center justify-between gap-2 px-3 py-1' key={completion.id}>
              <div className='flex items-center gap-2'>
                <img src={completion.exercise.language === "python" ? pythonLogo: completion.exercise.language === "java" ? javaLogo : cLogo} alt="Logo del lenguaje del ejercicio" className='w-5 h-5'/>
                <Link to={`/exercises/${completion.exercise.id}`}>
                  <h4>{completion.exercise.name}</h4>
                </Link>
                <DifficultyTag difficulty={completion.exercise.difficulty} />
              </div>
              <p>{new Date(completion.date).toLocaleDateString()}</p>
            </li>
          ))}
        </ul> 
      </div>        

      
    </div>
  );
}

export default User
