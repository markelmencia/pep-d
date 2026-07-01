import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import userAPI from '../api/users';
import Header from '../components/Header';
import pythonLogo from "../assets/python-light.svg"
import javaLogo from "../assets/java.svg"
import cLogo from "../assets/c.svg"
import authAPI from '../api/auth';
import ErrorComponent from '../components/ErrorComponent';
import LoadingComponent from '../components/LoadingComponent';

// TODO: Soluciones de ejercicios

function Ranking() {
  const [searchParams, setSearchParams] = useSearchParams();
  const language = searchParams.get("language")
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ranking, setRanking] = useState([]);
  const [meUsername, setMeUsername] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
    try {
      var usersData = null
      if (language) {
        usersData = await userAPI.getUsers(language)
      } else {
        usersData = await userAPI.getUsers(null)
      }

      const userData = await authAPI.me()

      if (userData) {
        setMeUsername(userData.username)
      }

      usersData.sort((a, b) => b.points - a.points)
      setRanking(usersData)
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [language]);

  if (loading) {
    return <LoadingComponent />
  }

  if (error) {
    return <ErrorComponent error={error}/>
  }

  return (
    <div className='h-screen overflow-hidden'>
      <title>PEP-D - Ranking</title>
      <Header />
      <div className='flex flex-col justify-center items-center mx-auto px-5 max-w-150'>
        <h2 className='text-center mt-10'>{`Ranking ${language === "python" ? "de Python" : language === "java" ? "de Java" : language === "c" ? "de C" : "global"}`}</h2>
        <div className='flex p-5 flex-col mx-auto items-center justify-center max-w-200 rounded-2xl'>
          <div className='flex gap-10'>
            <div className='flex flex-col items-center'>
              <Link to={language === "python" ? "/ranking" :"/ranking/?language=python"}>
                <img src={pythonLogo} alt="Logo de Python" className={`m-3 w-30 h-30 ${language === "python" ? "opacity-50" : ""}`}/>
              </Link>
              <span className='font-bold'>Ranking de <span className='text-[#306998] font-extrabold'>Python</span></span>
            </div>
            <div className='flex flex-col items-center'>
              <Link to={language === "java" ? "/ranking" :"/ranking/?language=java"}>
                <img src={javaLogo} alt="Logo de Java" className={`ml-4 m-3 w-30 h-30 ${language === "java" ? "opacity-50" : ""}`}/>
              </Link>
              <span className='font-bold'>Ranking de <span className='text-[#F44336] font-extrabold'>Java</span></span>
            </div>
            <div className='flex flex-col items-center'>
              <Link to={language === "c" ? "/ranking" :"/ranking/?language=c"}>
                <img src={cLogo} alt="Logo de C" className={`m-3 w-30 h-30 ${language === "c" ? "opacity-50" : ""}`}/>
              </Link>
              <span className='font-bold'>Ranking de <span className='text-[#4c97e7] font-extrabold'>C</span></span>
            </div>
          </div>
        </div>
        <hr className='w-2/3 mb-5 text-[#9a9a9a]'/>
        <ul className='w-full overflow-auto h-150'>
          {ranking.map((user, i) => (
            <li key={user.id} className='flex justify-between items-center w-full py-2'>
              <div className='flex items-center gap-2'>
                <span className='font-medium'><h4 className={`m-0 ${i == 0 ? "text-amber-400" : i == 1 ? "text-gray-400" : i == 2 ? "text-amber-700" : ""}`}>{i + 1}.</h4></span>
                <Link to={`/profile/${user.username}`}>
                  <span className={`font-bold text-[19px] ${meUsername === user.username ? "text-blue-300" : ""}`}>{user.username}</span>
                </Link>
              </div>

              <span className='ml-4'>{user.points} puntos</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Ranking
