import { useState, useEffect } from 'react';
import { exerciseAPI } from "../api/endpoints"
import { useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';

function Landing() {

  const {id} = useParams()
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exercise, setExercise] = useState([]);

  useEffect(() => {
    const fetchExercise = async () => {
      try {
        const data = await exerciseAPI.getExercise(id);
          setExercise(data);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      fetchExercise();
    }, [id]);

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
      <h1>{exercise.name}</h1>
      <h3>{exercise.difficulty}</h3>
      <h4>{exercise.desc}</h4>
      <h4>{exercise.instructions}</h4>
      <Editor height="50vh"
        loading={<p>Cargando...</p>}
        options={{
        fontSize: 17,
      }}
      defaultLanguage="python"
      theme="vs-dark"
      defaultValue={exercise.code} />
    </div>
    );
}

export default Landing

