import { Routes, Route, Link } from "react-router-dom";
import Exercises from "./pages/Exercises"
import Exercise from "./pages/Exercise"
import Register from "./pages/Register"
import Profile from "./pages/Profile"
import Index from "./pages/Index"
import "../index.css"

function App() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/exercises" element={<Exercises />} />
      <Route path="/exercises/:id" element={<Exercise />} />
      <Route path="/register" element={<Register />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

function NotFound() {
  return (
    <div className='not-found'>
      <h1>404 - Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <Link to='/'>Go back home</Link>
    </div>
  )
}


export default App
