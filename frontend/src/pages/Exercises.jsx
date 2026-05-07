import { useState, useEffect } from 'react';
import exerciseAPI from "../api/exercises"
import tagAPI from "../api/tags"
import { ExerciseCard, ExerciseSidebar } from "../components/ExerciseComponents"
import Header from "../components/Header"
import { useSearchParams } from "react-router-dom"
import authAPI from '../api/auth';

function Exercises() {

  const [searchParams, setSearchParams] = useSearchParams();
  const [error, setError] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [exercises, setExercises] = useState([]);
  const [tags, setTags] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [user, setUser] = useState("");
  var isLogged = false

  if (user) {
    isLogged = true
  }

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
          params.set('tags', updatedTags.join(','))
        } else {
          params.delete('tags')
        }
      } else {
        params.set('tags', [...selectedTags, tag].join(','));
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

  function setCompletedParam() {
    console.log("e")
    setSearchParams(params => {
      if (params.has("not_completed")) {
        params.delete("not_completed")
      }

      if (params.has("completed")) {
        params.delete("completed")
      } else {
        params.set("completed", "1")
      }
      return params
    })
  }

  function setNotCompletedParam() {
    setSearchParams(params => {
      if (params.has("completed")) {
        params.delete("completed")
      }

      if (params.has("not_completed")) {
        params.delete("not_completed")
      } else {
        params.set("not_completed", "1")
      }
      return params
    })
  }

  const filteredExercises = exercises.filter((exercise) => {
    const searchedExercises = searchInput === '' || exercise.name.toLowerCase().includes(searchInput.toLowerCase());
    const difficultyExercises = selectedDifficulties.length === 0 || selectedDifficulties.includes(exercise.difficulty);
    const tagExercises = selectedTags.length === 0 || exercise.tags.some(tag => selectedTags.includes(tag.name));
    const languageExercises = selectedLanguages.length === 0 || selectedLanguages.includes(exercise.language);
    const completedExercises = !searchParams.has("completed") || user?.completions?.some(completion => completion.exercise.id === exercise.id);
    const notCompletedExercises = !searchParams.has("not_completed") || !user?.completions?.some(completion => completion.exercise.id === exercise.id);
    return searchedExercises && difficultyExercises && tagExercises && languageExercises && completedExercises && notCompletedExercises;
  });
  
  useEffect(() => {
  const checkSession = async () => {
    try {
      const data = await authAPI.me();
      setUser(data)
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  };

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
      setDataLoading(false);
    }
  };

  checkSession();
  fetchData();
  }, []);
  const loading = authLoading || dataLoading;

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
      <ExerciseSidebar isLogged={isLogged} onSearch={setSearchInput} tags={tags} selectedDifficulties={selectedDifficulties} selectedTags={selectedTags} difficultyQueryParamHandler={setDifficultyParams} tagQueryParamHandler={setTagParams} languageQueryParamHandler={setLanguageParams} selectedLanguages={selectedLanguages} completedParamHandler={setCompletedParam} notCompletedParamHandler={setNotCompletedParam} completed={searchParams.has("completed")} notCompleted={searchParams.has("not_completed")} />
      <main className="ml-100 overflow-y-auto h-[calc(100vh-60px)]">
        <h2 className="my-6 mx-15">Ejercicios</h2>
        <ul className="grid grid-cols-2 items-stretch gap-5 mr-5 ml-5">
          {filteredExercises.map(exercise => (
            /* TODO: que se distingan los ejercicios completados por el usuario */
            <li key={exercise.id} className="h-full">
              <ExerciseCard exercise={exercise} user={user} />
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

export default Exercises
