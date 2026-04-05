import { useState, useEffect } from 'react';
import { exerciseAPI } from "../api/endpoints"

function Landing() {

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
      <h1>Holaa!</h1>
      {exercises.map(exercise => (
      <div key={exercise.id}>{exercise.id} {exercise.name}</div>
      ))}
    </div>
    );
}

export default Landing

