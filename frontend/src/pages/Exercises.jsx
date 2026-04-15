import { useState, useEffect } from 'react';
import exerciseAPI from "../api/exercises"
import tagAPI from "../api/tags"
import { ExerciseCard, ExerciseSidebar } from "../components/ExerciseComponents"
import Header from "../components/Header"

function Exercises() {

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exercises, setExercises] = useState([]);
  const [tags, setTags] = useState([]);
  const [searchInput, setSearchInput] = useState("");

  const filteredExercises = exercises.filter((exercise) => {
    if (searchInput === '') {
      return true;
    }
    return exercise.name.toLowerCase().includes(searchInput.toLowerCase());
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [exercisesData, tagsData] = await Promise.all([
          exerciseAPI.getExercises(),
          tagAPI.getTags()
        ]);
        setExercises(exercisesData);
        setTags(tagsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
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
    <div className='h-screen overflow-hidden'>
      <Header />
      <ExerciseSidebar onSearch={setSearchInput} tags={tags}/>
      <main className="ml-100 overflow-y-auto h-[calc(100vh-60px)]">
        <h2 className="my-6 mx-15">Ejercicios</h2>
        <ul className="grid grid-cols-2 mx-10">
          {filteredExercises.map(exercise => (
            /* TODO: que se distingan los ejercicios completados por el usuario */
            <li key={exercise.id} className="">
              <ExerciseCard exercise={exercise} />
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

export default Exercises

