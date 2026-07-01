import { useState, useEffect, useRef } from 'react';
import exerciseAPI from "../api/exercises"
import executionAPI from "../api/execute"
import { Link, useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import Header from "../components/Header"
import { DifficultyTag, ExerciseTag } from '../components/ExerciseComponents';
import ShikiHighlighter from "react-shiki";
import pythonLogo from "../assets/python-light.svg"
import javaLogo from "../assets/java.svg"
import cLogo from "../assets/c.svg"
import authAPI from '../api/auth';
import upArrow from "../assets/up-arrow.svg"
import ErrorComponent from '../components/ErrorComponent';
import LoadingComponent from '../components/LoadingComponent';

function Exercise() {

  const {id} = useParams()
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exercise, setExercise] = useState([]);
  const [codeOutput, setCodeOutput] = useState('');
  const [status, setStatus] = useState('');
  const [completed, setCompleted] = useState(false);
  const [tests, setTests] = useState([])
  const [completedTests, setCompletedTests] = useState(0)
  const [displayCode, setDisplayCode] = useState(false);
  const [displayResult, setDisplayResult] = useState(false);
  const [displayRanking, setDisplayRanking] = useState(false);
  const [meUsername, setMeUsername] = useState("")
  const editorReference = useRef(null)

  // Obtiene una referencia del editor, para poder obtener el texto escrito
  function getReference(editor, monaco) {
    editorReference.current = editor;
  }

  function closeCodeWindow() {
    setDisplayCode(false)
    setDisplayResult(false)
  }

  function switchRankingWindow() {
    setDisplayRanking(!displayRanking)
  }

  async function executeCode() {
    try {
      const code = editorReference.current.getValue();
      const data = await executionAPI.runCode(code, exercise.id)
      const status = data.status;
      const message = data.message;
      const stdout = data.stdout;
      const stderr = data.stderr;
      setDisplayResult(false)
      setDisplayCode(true)

      if (status == 0) {
        setCodeOutput(stdout)
      } else {
        setCodeOutput(`${message}\n${stdout}\n${stderr}`)
      }

      setStatus(status)
      } catch (error) {
        setError(error)
    }
  }

  async function checkExercise() {
    try {
      const code = editorReference.current.getValue();
      const data = await executionAPI.checkExercise(code, exercise.id)
      setCompleted(data.completed == true)
      setDisplayResult(true)
      setDisplayCode(false)
      setTests(data.tests)

      var completedCount = 0
      for (var test of data.tests) {
        if (test.passed) {
          completedCount++
        }
      }
      setCompletedTests(completedCount + data.hidden_tests_passed)
    } catch (error) {
      setError(error)
    }
  }

  function downloadCode(text) {
    const code = editorReference.current.getValue();
    var element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(code));
    element.setAttribute('download', `${exercise.name}.${exercise.language === "python" ? "py" : exercise.language === "java" ? "java" : "c"}`);

    element.style.display = 'none';
    document.body.appendChild(element);

    element.click();

    document.body.removeChild(element);
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [exerciseData, userData] = await Promise.all([
          exerciseAPI.getExercise(id),
          authAPI.me()
        ]);
          (exerciseData.completions || []).sort(
            (a, b) => new Date(a.date) - new Date(b.date)
          )
          setExercise(exerciseData);
          if (userData) {
            setMeUsername(userData.username)
          }
        } catch (err) {
          setError(err);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
  }, [id]);

  if (loading) {
    return <LoadingComponent />
  }

  if (error) {
    return <ErrorComponent error={error}/>
  }

  return (
  <div className='h-screen flex flex-col'>
    <title>{`PEP-D - ${exercise.name}`}</title>
    <Header />
    <div className="mx-2 mt-2 grid grid-cols-1 lg:grid-cols-2 flex-1 gap-2 min-h-0">
      <div className='flex flex-col h-full min-h-0'>
        <div className={`flex relative flex-col ${displayRanking ? "p-0 lg:p-6" : "p-6"} border-3 border-[#383838] overflow-x-hidden overflow-y-auto flex-1`}>
          <div className="flex justify-end absolute -right-10 w-50 h-50 -top-10">
            <img src={exercise.language === "python" ? pythonLogo: exercise.language === "java" ? javaLogo : cLogo} className="opacity-30" alt="Logo de Python"/>
          </div>
          <div className="flex items-center gap-2">
            <DifficultyTag difficulty={exercise.difficulty}/>
            <h2 className='text-3xl lg:text-6xl'>{exercise.name}</h2>
          </div>
          <ul className="flex my-3">
            {exercise.tags.map(tag => (
              <li className='mx-1'  key={tag.id}>
                <ExerciseTag tag={tag} />
              </li>
            ))}
          </ul>
          <h3>Descripción</h3>
          <p>{exercise.desc}</p>
          <h3 className='my-2'>Ejemplos</h3>
          <ShikiHighlighter language={exercise.language} theme="ayu-dark">
            {exercise.examples}
          </ShikiHighlighter>
          <h3 className='my-2'>Instrucciones</h3>
          <p>{exercise.instructions}</p>
        </div>
        <div className={`border-b-3 border-x-3 border-[#383838] ${displayRanking ? "h-full  lg:h-[calc(50%-6px)]" : ""} flex flex-col min-h-0 ${displayRanking ? "h-[50%]" : ""}`}>
          <div onClick={switchRankingWindow} className={`cursor-pointer justify-between px-2 border-[#383838] ${displayRanking ? "border-b-3" : ""} dark:bg-[#222222] flex items-center`}>
            <h4 className='m-2 ml-3'>
              Ranking
            </h4>
            <h3>
              <img className={`w-10 h-10 ${displayRanking ? "rotate-180" : ""}`} src={upArrow} alt="Expandir"/>
            </h3>
          </div>
           {displayRanking &&
            <div className='flex flex-1 flex-col min-h-0'>
              <div className='border-b-3 border-[#383838] flex-1 min-h-0 overflow-auto'>
                <ul>
                  {exercise.completions.map((completion, i) => (
                  <div key={i} className='m-2'>
                    <li className='p-2 flex justify-between items-center'>
                      <Link to={completion.user?.username ?`/profile/${completion.user.username}`: "#"}>
                        <span className={`${i == 0 ? "text-amber-400" : i == 1 ? "text-gray-400" : i == 2 ? "text-amber-700" : ""} font-bold text-xl mr-2`}>{i + 1}.</span> <span className={`font-bold ${meUsername === completion.user.username ? "text-blue-300" : ""}`}>{completion.user.username}</span>
                      </Link>
                       <span className='text-[14px] text-[#9a9a9a]'>
                        {new Date(completion.date).toLocaleDateString()}
                      </span>
                    </li>
                    <hr className='text-[#383838]'/>
                  </div>
                   ))}
                </ul>
              </div>
               <div className='dark:bg-[#222222] flex px-2 shrink-0 justify-end'>
                <p className='text-[13px]'>{`Soluciones totales: ${exercise.completions.length}`}</p>
              </div>
            </div> 
          }
        </div>
      </div>
       <div className="flex flex-col h-full min-h-0 gap-2">
        <div className={`bg-[#1E1E1E] border-3 border-[#383838] ${displayCode || displayResult ? "h-0 lg:h-[50%] invisible lg:visible" : "h-full"}`}>
          <Editor className='py-5' height="100%"
            loading={<p>Cargando editor...</p>}
            options={{
              fontSize: 17,
            }}
            defaultLanguage={exercise.language}
            theme="vs-dark"
            defaultValue={exercise.code} 
            onMount={getReference}
          />
        </div>

        {displayCode && <div className={`min-h-0 border-3 ${displayCode || displayResult ? "h-[calc(50%-6px)]" : "h-full"} border-[#383838] flex-1 flex flex-col overflow-hidden`}>
          <div className='dark:bg-[#222222] border-b-3 border-[#383838] flex justify-between items-center shrink-0'>
            <h4 className='m-2 ml-3'>Ejecución</h4>
            <div className="mr-3">
              <button onClick={closeCodeWindow}><h4>X</h4></button>
            </div>
          </div>
          <div className='m-3 overflow-auto flex-1 min-h-0'>
            <p className={`font-mono m-0 ${status != 0 ? "text-red-500" : ""}`}>
              {codeOutput}
            </p>
          </div>
          <div className='dark:bg-[#222222] flex px-2 shrink-0 justify-end'>
            <p className='text-[13px]'>{`Código de estado: ${status}`}</p>
          </div>
        </div>}

        {displayResult && <div className={`border-3 gap-3 ${completed ? "border-green-300" : "border-red-500"} flex-1 flex flex-col overflow-hidden`}>
          <div className={`${completed ? "border-green-300" : "border-red-500"} dark:bg-[#222222] border-b-3 flex justify-between items-center`}>
            <h4 className='m-2 ml-3'>
              Resultados
            </h4>
            <div className="mr-3">
              <button onClick={closeCodeWindow}><h4>X</h4></button>
            </div>
          </div>
          <div className={``}>
            <p className={`text-xl font-bold m-2 ml-3 ${completed ? "text-green-300" : "text-red-500"}`}>{completed ? "Ejercicio completado!" : "Ejercicio incorrecto"}</p>
          </div>
          <div className='p-3 overflow-auto flex-1 min-h-0'>
            {tests.map((test, i) => (
              <div key={i}>
                <h4>{`Test ${i + 1}`}</h4>
                <ShikiHighlighter language={exercise.language} theme="ayu-dark">
                  {`# Código ejecutado:\n${test.test_code === "" ? "<Tu propio código>" : test.test_code}`}
                </ShikiHighlighter>
                <div className='flex'>
                  <div className='inline-block'>
                    <p className='mx-3 font-bold text-white'>Salida esperada</p>
                    <p className='mx-3 text-white'>{`${test.expected_output}`}</p>
                  </div>
                  <div className='inline-block'>
                    <p className={`mx-3 font-bold ${test.expected_output == test.actual_output ? "text-green-300" : "text-red-500"}`}>Salida obtenida</p>
                    <p className={`mx-3 ${test.expected_output == test.actual_output ? "text-green-300" : "text-red-500"}`}>{`${test.actual_output}`}</p>
                  </div>
                </div>
                <hr className='my-2 text-[#383838]'/>
              </div>
            ))}
            <p className='text-[17px]'>+ {exercise.hidden_test_count} tests ocultos...</p>
          </div>
          <div className='dark:bg-[#222222] flex px-2 mt-auto justify-end'>
           <p className='text-[13px]'>{`Tests completados: ${completedTests}/${tests.length + exercise.hidden_test_count}`}</p>
          </div>
        </div>}
      </div>
    </div>
    <div className='flex items-center justify-end gap-2 m-2'>
      <button onClick={downloadCode} className='my-1 p-1 px-2 border-2  border-gray-300 text-gray-300 rounded-xl font-bold'>Descargar código</button>
      <button onClick={executeCode} className='my-1 p-1 px-2 border-2 rounded-xl font-bold'>Ejecutar código</button>
      <button onClick={checkExercise} className='my-1 p-1 px-2 bg-green-400 border border-green-400 rounded-xl font-bold'>Comprobar ejercicio</button>
    </div>
  </div>
  );
}

export default Exercise
