import userIcon from "../assets/user-light.svg"
import {Link} from "react-router-dom";

export default function Header({}) {
  return (
  <header className="h-15 border-b-2 border-gray-800 flex items-center px-4">
      <nav className="flex justify-between items-center w-full">
        <ul>
          <li>
            El header
          </li>
        </ul>
        <div className="flex border-3 rounded-full">
          <Link to="/profile">
            <img src={userIcon} alt="Logo de usuario" className="w-9 h-9"/>
          </Link>
        </div>

        <a href="http://localhost:8000/auth/google">Login</a>
      </nav>
  </header>
  );
}