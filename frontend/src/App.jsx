import { Routes, Route, Link } from "react-router-dom";
import Exercises from "./pages/Exercises"
import Exercise from "./pages/Exercise"
import Register from "./pages/Register"
import Ranking from "./pages/Ranking"
import Profile from "./pages/Profile"
import Index from "./pages/Index"
import Admin from "./pages/Admin"
import "../index.css"
import CreateExercise from "./pages/CreateExercise";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/exercises" element={<Exercises />} />
      <Route path="/exercises/:id" element={<Exercise />} />
      <Route path="/register" element={<Register />} />
      <Route path="/profile" element={<Profile includeOptions={true}/>} />
      <Route path="/profile/:username" element={<Profile includeOptions={false}/>} />
      <Route path="/ranking" element={<Ranking />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/admin/create_exercise" element={<CreateExercise />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

function NotFound() {
  return (
    <div className='text-center mt-100'>
      <h2>404 - Página no encontrada</h2>
      <p>La página que estás buscando no existe.</p>
      <Link to='/'>Volver al inicio</Link>
    </div>
  )
}


export default App
