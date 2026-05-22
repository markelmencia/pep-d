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
      var data = await authAPI.me()
      setUser(data)
    };
    checkSession();
  }, []);

  return (
    <div>
      <Header />
      <div className="text-center px-4">
        <div className="relative inline-block mt-12 md:mt-20 items-center justify-center">
          <img src={crown} alt="Imagen de una corona" className='absolute rotate-25 w-12 h-12 md:w-15 md:h-15 -right-5 -top-6 md:-right-6 md:-top-7'/>
          <h1>PEP-<span className="text-[#0153ce]">D</span></h1>
        </div>
        <p className="text-lg md:text-[25px] m-0">Plataforma de Ejercicios de Programación de Deusto</p>
        <hr className="text-[#222222] border-2 w-24 md:w-100 my-5 mx-auto"/>
        <p className="max-w-xs md:max-w-200 text-base md:text-[18px] mx-auto text-white px-4">
          <strong>¡Bienvenid@ a PEP-D!</strong> En esta plataforma puedes practicar el contenido de las asignaturas de Programación realizando ejercicios completamente online.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-5 px-4">
          <Link to="/exercises"><button className="w-full sm:w-auto py-2 px-3 bg-green-500 hover:bg-green-600 transition-all duration-100 font-bold text-xl rounded-lg">Hacer ejercicios</button></Link>
          <Link to="/profile"><button className="w-full sm:w-auto py-2 px-3 bg-blue-500 hover:bg-blue-600 transition-all duration-100 font-bold text-xl rounded-lg">{user ? "Ver perfil" : "Iniciar sesión"}</button></Link>
        </div>
        <hr className="text-[#222222] border-2 w-20 md:w-50 my-5 mx-auto"/>
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-5 md:gap-10 mt-10 px-4">
        {[
          { to: "/exercises/?languages=python", icon: pythonIcon, label: "Python", color: "#306998" },
          { to: "/exercises/?languages=java", icon: javaIcon, label: "Java", color: "#F44336" },
          { to: "/exercises/?languages=c", icon: cIcon, label: "C", color: "#4C97E7" },
        ].map(({ to, icon, label, color }) => (
          <Link key={label} to={to} className="flex-1 sm:flex-none">
            <div className="border-3 border-[#202020] bg-[#202020] rounded-xl w-full sm:w-55 h-40 sm:h-55 flex flex-row sm:flex-col items-center justify-center sm:justify-center gap-4 sm:gap-0 px-4 sm:px-0 overflow-hidden hover:-translate-y-2 transition-transform duration-200">
              <img src={icon} className="w-16 h-16 sm:w-30 sm:h-30"/>
              <span className="font-bold text-lg sm:text-xl sm:mt-3">Ejercicios de <span style={{ color }}>{label}</span></span>
            </div>
          </Link>
        ))}
      </div>

      <div className="flex flex-col justify-center items-center max-w-xs sm:max-w-lg md:max-w-200 mx-auto px-4 mb-10 mt-10">
        <h3 className="text-center m-5 text-3xl md:text-5xl">Cómo funciona</h3>
        <div className="flex flex-col sm:flex-row gap-5 items-center border-[#171717] bg-[#171717] rounded-xl p-5">
          <img src={codeIcon} alt="Icono de programación" className="w-20 h-20 sm:w-40 sm:h-40 shrink-0"/>
          <p className="text-white text-[16px] m-0 text-center sm:text-left">
            Con PEP-D puedes mejorar tu programación realizando ejercicios creados por los y las docentes de las asignaturas de programación de los grados de Informática. Los ejercicios se pueden hacer de forma totalmente online mediante el editor ejecutable integrado en la página. Obtén puntos a medida que completas ejercicios y mejora tus habilidades de programación!
          </p>
        </div>
      </div>
    </div>
  );
}

export default Landing