import { useState, useEffect } from "react";
import userIcon from "../assets/user-light.svg"
import {Link} from "react-router-dom";
import authAPI from "../api/auth";

export default function Header({}) {
  const [isAdmin, setIsAdmin] = useState(false)

    useEffect(() => {
    const getIsAdmin = async () => {
      try {
        const data = await authAPI.me()
        if (data.is_admin) {
          setIsAdmin(true)
        }
      } catch (error) {
        setIsAdmin(false)
      }
    };
    getIsAdmin();
  }, []);

  return (
  <header className=" h-12 sm:h-15 relative border-b-2 flex items-center px-4">
      <nav className="flex justify-between items-center w-full h-full">
        <ul className="flex items-stretch h-full">
          <li>
            <Link to={"/"} className="flex items-center h-full">
              <h3 className="text-xl sm:text-4xl">PEP-<span className="text-[#0153ce]">D</span> <span className="ml-3 mr-2 sm:mx-4 h-6 border-l-2"></span></h3>
            </Link>
          </li>
          <li className="1 hover:bg-white hover:text-black transition-all duration-200 px-2 flex items-center h-full">
            <Link to={"/exercises"} className="h-full flex items-center">
              <h4 className="font-normal text-xl sm:text-2xl">Ejercicios</h4>
            </Link>
          </li>

          <li className=" hover:bg-white hover:text-black transition-all duration-200 px-2 flex items-center h-full">
            <Link to={"/ranking"} className="h-full flex items-center">
              <h4 className="font-normal text-xl sm:text-2xl">Ranking</h4>
            </Link>
          </li>

          {isAdmin && <li className=" hover:bg-white hover:text-black transition-all duration-200 px-2 flex items-center h-full">
            <Link to={"/admin"} className="h-full flex items-center">
              <h4 className="font-normal text-xl sm:text-2xl">Administración</h4>
            </Link>
          </li>}
        </ul>
        <div className="flex border-2 sm:border-3 rounded-full">
          <Link to="/profile">
            <img src={userIcon} alt="Logo de usuario" className="w-7 h-7 sm:w-9 sm:h-9"/>
          </Link>
        </div>
      </nav>
  </header>
  );
}