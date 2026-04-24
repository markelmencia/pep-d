import { useState, useEffect } from 'react';
import exerciseAPI from "../api/exercises"
import tagAPI from "../api/tags"
import { ExerciseCard, ExerciseSidebar } from "../components/ExerciseComponents"
import Header from "../components/Header"
import { useSearchParams } from "react-router-dom"

function Exercises() {

  const [searchParams, setSearchParams] = useSearchParams();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exercises, setExercises] = useState([]);
  const [tags, setTags] = useState([]);
  const [searchInput, setSearchInput] = useState("");

  let selectedDifficulties = []
  const queryDifficulties = searchParams.get('difficulty');
  if (queryDifficulties) {
    selectedDifficulties = queryDifficulties.split(',');
  }

  // Cuando en el sidebar se hace clic a una dificultad,
  // esta función cambia los query params
  function setDifficultyParams(difficulty) {
    // difficulty es la dificultad clicada
    setSearchParams(params => { // params contiene todos los url params en la URL
      if (selectedDifficulties.includes(difficulty)) { // Si la dificultad ya estaba seleccionada...
        // La eliminamos de la lista
        const updatedDifficulties = selectedDifficulties.filter(t => t !== difficulty);
        if (updatedDifficulties.length > 0) {
          // Actualizamos los params con la lista actualizada
          // (se ha quitado la dificultad que ya estaba)
          params.set('difficulty', updatedDifficulties.join(','))
        } else {
          // Si no quedan dificultades, eliminamos totalmente el query param
          params.delete('difficulty')
        }
      } else { // Si no estaba seleccionada...
        // Simplemente la añadimos a la lista de params
        params.set('difficulty', [...selectedDifficulties, difficulty].join(','));
      }
      return params;
    });
  }

  let selectedTags = []
  const queryTags = searchParams.get('tags');
  if (queryTags) {
    selectedTags = queryTags.split(',');
  }

  // Esta se encarga de los tags
  // El funcionamiento es el mismo que setDifficultyParams()
  function setTagParams(tag) {
    setSearchParams(params => {
      if (selectedTags.includes(tag)) {
        const updatedTags = selectedTags.filter(t => t !== tag);
        if (updatedTags.length > 0) {
          params.set('languages', updatedTags.join(','))
        } else {
          params.delete('languages')
        }
      } else {
        params.set('languages', [...selectedTags, tag].join(','));
      }
      return params;
    });
  }

  let selectedLanguages = []
  const queryLanguages = searchParams.get('languages');
  if (queryLanguages) {
    selectedLanguages = queryLanguages.split(',');
  }

  function setLanguageParams(language) {
    setSearchParams(params => {
      if (selectedLanguages.includes(language)) {
        const updatedLanguages = selectedLanguages.filter(t => t !== language);
        if (updatedLanguages.length > 0) {
          params.set('languages', updatedLanguages.join(','))
        } else {
          params.delete('languages')
        }
      } else {
        params.set('languages', [...selectedLanguages, language].join(','));
      }
      return params;
    });
  }

  const filteredExercises = exercises.filter((exercise) => {
    const searchedExercises = searchInput === '' || exercise.name.toLowerCase().includes(searchInput.toLowerCase());
    const difficultyExercises = selectedDifficulties.length === 0 || selectedDifficulties.includes(exercise.difficulty);
    const tagExercises = selectedTags.length === 0 || exercise.tags.some(tag => selectedTags.includes(tag.name));
    const languageExercises = selectedLanguages.length === 0 || selectedLanguages.includes(exercise.language);
    return searchedExercises && difficultyExercises && tagExercises && languageExercises;
  });
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [exercisesData, tagsData] = await Promise.all([
          exerciseAPI.getExercises(),
          tagAPI.getTags(),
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
      <ExerciseSidebar onSearch={setSearchInput} tags={tags} selectedDifficulties={selectedDifficulties} selectedTags={selectedTags} difficultyQueryParamHandler={setDifficultyParams} tagQueryParamHandler={setTagParams} languageQueryParamHandler={setLanguageParams} selectedLanguages={selectedLanguages}/>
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
