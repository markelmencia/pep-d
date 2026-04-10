import { useState, useEffect, useRef } from 'react';
import exerciseAPI from "../api/exercises"
import executionAPI from "../api/execute"
import { useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';

{/*TODO: ventanas mejores de error*/}

function Landing() {

  const {id} = useParams()
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exercise, setExercise] = useState([]);
  const editorReference = useRef(null)

  // Obtiene una referencia del editor, para poder obtener el texto escrito
  function getReference(editor, monaco) {
    editorReference.current = editor;
  }

  async function executeCode() {
    const code = editorReference.current.getValue();
    const data = await executionAPI.runCode(code, exercise.id)
    console.log(data)
  }

  async function checkExercise() {
    const code = editorReference.current.getValue();
    const data = await executionAPI.checkExercise(code, exercise.id)
    console.log(data)
  }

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
      defaultValue={exercise.code} 
      onMount={getReference}
      />
      <button onClick={executeCode}>Ejecutar código</button>
      <button onClick={checkExercise}>Probar ejercicio</button>
    </div>
    );
}

export default Landing
