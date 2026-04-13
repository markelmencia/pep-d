import { useState, useEffect, useRef } from 'react';
import exerciseAPI from "../api/exercises"
import executionAPI from "../api/execute"
import { useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import Header from "../components/Header"
import { DifficultyTag, ExerciseTag } from '../components/ExerciseComponents';
import ShikiHighlighter from "react-shiki";
import pythonIcon from "../assets/python-light.svg"

{/*TODO: ventanas mejores de error*/}

function Landing() {

  const {id} = useParams()
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exercise, setExercise] = useState([]);
  const [codeOutput, setCodeOutput] = useState('');
  const [status, setStatus] = useState('');
  const [displayCode, setDisplayCode] = useState(false);
  const editorReference = useRef(null)

  // Obtiene una referencia del editor, para poder obtener el texto escrito
  function getReference(editor, monaco) {
    editorReference.current = editor;
  }

  function closeCodeWindow() {
    setDisplayCode(false)
  }

  async function executeCode() {
    const code = editorReference.current.getValue();
    const data = await executionAPI.runCode(code, exercise.id)
    const status = data.status;
    const message = data.message;
    const stdout = data.stdout;
    const stderr = data.stderr;
    setDisplayCode(true)

    if (status == 0) {
      console.log(stdout)
      setCodeOutput(stdout)
    } else {
      setCodeOutput(`${message}\n${stdout}\n${stderr}`)
    }

    setStatus(status)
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
    <div className='h-screen flex flex-col'>
      <Header />
      <div className="grid grid-cols-2 flex-1 overflow-hidden">
        <div className="flex relative flex-col p-6 border-3 border-[#383838] m-5 mr-3 overflow-x-hidden overflow-y-auto flex-1">
          <div className="flex justify-end absolute -right-10 w-50 h-50 -top-10">
            <img src={pythonIcon} className="opacity-30" alt="Logo de Python"/>
          </div>
          <div className="flex items-center gap-2">
            <DifficultyTag difficulty={exercise.difficulty}/>
            <h2>{exercise.name}</h2>
          </div>
          <div className="flex mb-4">
            {exercise.tags.map(tag => (
              <ExerciseTag key={tag.id} tag={tag} />
            ))}
          </div>
          <h3>Descripción</h3>
          <p>{exercise.desc}</p>
          <h3 className='my-2'>Ejemplos</h3>
          <ShikiHighlighter language="python" theme="ayu-dark">
            {exercise.examples}
          </ShikiHighlighter>
          <h3 className='my-2'>Instrucciones</h3>
          <p>{exercise.instructions}</p>
        </div>

        <div className="flex flex-col m-5 ml-3 overflow-hidden">
          <Editor className='border-3 py-5 bg-[#1E1E1E] border-[#383838]' height={displayCode ? "50%" : "100%"}
            loading={<p>Cargando editor...</p>}
            options={{
              fontSize: 17,
             }}
            defaultLanguage="python"
            theme="vs-dark"
            defaultValue={exercise.code} 
            onMount={getReference}
          />

          {displayCode && <div className='border-3 border-[#383838] h-[45%] mt-5 flex flex-col'>
            <div className='dark:bg-[#222222] border-b-3 border-[#383838] flex justify-between items-center'>
              <h4 className='m-2 ml-3'>
                Ejecución
              </h4>
              <div className="mr-3">
                <button onClick={closeCodeWindow}><h4>X</h4></button>
              </div>
            </div>
            <div className='m-3 overflow-auto'>
              <p className={`font-mono m-0 ${status != 0 ? "text-red-500" : ""}`}>
                {codeOutput}
              </p>
            </div>
            <div className='dark:bg-[#222222] flex px-2 mt-auto justify-end'>
             <p className='text-[13px]'>{`codigo de estado: ${status}`}</p>
            </div>
          </div>}

          <div className='flex items-center gap-2 my-2'>
            <button onClick={checkExercise} className='my-1 p-1 px-2 bg-green-400 border border-green-400 rounded-xl font-bold'>Comprobar ejercicio</button>
            <button onClick={executeCode} className='my-1 p-1 px-2 border-2 rounded-xl font-bold'>Ejecutar código</button>
          </div>
        </div>
      </div>
    </div>
    );
}

export default Landing
