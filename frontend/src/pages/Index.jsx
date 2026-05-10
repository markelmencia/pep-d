import Header from "../components/Header";
import crown from "../assets/crown.svg"
import pythonIcon from "../assets/python-light.svg"
import javaIcon from "../assets/java.svg"
import cIcon from "../assets/c.svg"
import codeIcon from "../assets/code.svg"
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import authAPI from "../api/auth";

function Landing() {

  const [user, setUser] = useState(null);

  useEffect(() => {
    const checkSession = async () => {
      try {
        var data = await authAPI.me()
        setUser(data)
      } catch (error) {
        setUser(null)
      }
    };
    checkSession();
  }, []);

  return (
    <div>
      <Header />
      <div className="text-center">
        <div className="relative inline-block mt-20 items-center justify-center">
          <img src={crown} alt="Imagen de una corona" className='absolute rotate-25 w-15 h-15 -right-6 -top-7'/>
          <h1>PEP-<span className="text-[#0153ce]">D</span></h1>
        </div>
        <p className="text-[25px] m-0">Plataforma de Ejercicios de Programación de Deusto</p>
        <hr className="text-[#222222] border-2 w-100 my-5 mx-auto"/>
        <p className="w-200 text-[18px] mx-auto text-white">
          <strong>¡Bienvenid@ a PEP-D!</strong> En esta plataforma puedes practicar el contenido de las asignaturas de Programación realizando ejercicios completamente online.
        </p>
        <div className="flex gap-4 justify-center mt-5">
          <Link to="/exercises"><button className="py-2 px-3 bg-green-500 hover:bg-green-600 transition-all duration-100 font-bold text-xl rounded-lg">Hacer ejercicios</button></Link>
          <Link to="/profile"><button className="py-2 px-3 bg-blue-500 hover:bg-blue-600 transition-all durantion-100 font-bold text-xl rounded-lg">{user ? "Ver perfil" : "Iniciar sesión"}</button></Link>
        </div>
        <hr className="text-[#222222] border-2 w-50 my-5 mx-auto"/>
      </div>
      <div className="flex justify-center gap-10 mt-10">
        <Link to={`/exercises/?languages=python`}>
          <div className="border-3 border-[#202020] bg-[#202020] rounded-xl w-55 h-55 flex flex-col items-center justify-center pt-0 overflow-hidden hover:-translate-y-2 transition-transform duration-200">
            <img src={pythonIcon} className="w-30 h-30"/>
            <span className="font-bold text-xl mt-3">Ejercicios de <span className="text-[#306998]">Python</span></span>
          </div>
        </Link>

        <Link to={`/exercises/?languages=java`}>
          <div className="border-3 border-[#202020] bg-[#202020] rounded-xl w-55 h-55 flex flex-col items-center justify-center pt-0 overflow-hidden hover:-translate-y-2 transition-transform duration-200">
            <img src={javaIcon} className="w-30 h-30"/>
            <span className="font-bold text-xl mt-3">Ejercicios de <span className="text-[#F44336]">Java</span></span>
          </div>
        </Link>

        <Link to={`/exercises/?languages=c`}>
          <div className="border-3 border-[#202020] bg-[#202020] rounded-xl w-55 h-55 flex flex-col items-center justify-center pt-0 overflow-hidden hover:-translate-y-2 transition-transform duration-200">
            <img src={cIcon} className="w-30 h-30"/>
            <span className="font-bold text-xl mt-3">Ejercicios de <span className="text-[#4C97E7]">C</span></span>
          </div>
        </Link>
      </div>
      
      <div className="flex flex-col justify-center items-center w-200 mx-auto">
        <h3 className="text-center m-5 text-5xl">Cómo funciona</h3>
        <div className="flex gap-5 items-center border-[#171717] bg-[#171717] rounded-xl p-5">
          <img src={codeIcon} alt="Icono de programación" className="w-40 h-40"/>
          <p className="text-white text-[16px] m-0">
            Con PEP-D puedes mejorar tu programación realizando ejercicios creados por los y las docentes de las asignaturas de programación de los grados de Informática. Los ejercicios se pueden hacer de forma totalmente online mediante el editor ejecutable integrado en la página. Obtén puntos a medida que completas ejercicios y mejora tus habilidades de programación!
          </p>
        </div>
      </div>
    </div>
  );
}

export default Landing