import { useState, useEffect } from 'react';
import { exerciseAPI } from "../api/endpoints"
import { ExerciseCard, ExerciseSidebar } from "../components/ExerciseComponents"
import Header from "../components/Header"

function Exercises() {

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exercises, setExercises] = useState([]);

  useEffect(() => {
    const fetchExercises = async () => {
      try {
        const data = await exerciseAPI.getExercises();
          setExercises(data);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      fetchExercises();
    }, []);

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
      <Header />
      <ExerciseSidebar exercises={exercises}/>
      <main className="ml-110">
        <h2 className="my-6">Ejercicios</h2>
        <ul className="overflow-y-auto h-screen max-h-screen">
          {exercises.map(exercise => (
            {/* TODO: que se distingan los ejercicios completados por el usuario */},
            <li key={exercise.id} className="mb-3">
              <ExerciseCard exercise={exercise} />
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

export default Exercises

