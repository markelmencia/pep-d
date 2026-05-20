import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import Header from "../components/Header"
import ShikiHighlighter from "react-shiki";
import exerciseAPI from "../api/exercises";
import pythonLogo from "../assets/python-light.svg"
import javaLogo from "../assets/java.svg"
import cLogo from "../assets/c.svg"
import authAPI from '../api/auth';
import tagAPI from '../api/tags';
import LoadingComponent from '../components/LoadingComponent';

function CreateExercise() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const editorReference = useRef(null)
  const location = useLocation();

  const defaultValues = {
    name: '',
    desc: '',
    instructions: '',
    examples: '',
    difficulty: 'easy',
    language: 'python',
    tags: [],
    tests: [],
    hidden_tests: [],
    code: '',
    ...(location.state?.defaultValues || {})
  };

  const defaultEdit = location.state?.edit || false;
  const defaultExerciseId = location.state?.edit?.id || -1;

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const data = await authAPI.me();
        if (data.is_admin === false) {
          window.location.href = `/`
          return
        }
      } catch (err) {
        window.location.href = `http://localhost:8000/auth/google`
      }
    };

    const fetchTags = async () => {
      try {
        const data = await tagAPI.getTags();
          setAllTags(data)
        } catch (err) {
          throw err
        }
    };

    const fetchData = async () => {
      try {
        await fetchSession();
        await fetchTags();
      } catch (err) {
        setError(err)
      } finally {
        setLoading(false)
      }
    };

    fetchData();
  }, []);

  const [exercise, setExercise] = useState(defaultValues);
  const [edit, setEdit] = useState(defaultEdit);
  const [exerciseId, setExerciseId] = useState(defaultExerciseId);
  const [allTags, setAllTags] = useState([]);

  function getReference(editor) {
    editorReference.current = editor;
  }

  function addTest() {
    setExercise({...exercise, tests: [...exercise.tests, {code: '', expected_output: '', hidden: false}], hidden_tests: [...exercise.hidden_tests, {code: '', expected_output: '', hidden: true}]});
  }

  function removeTest(index) {
    setExercise({...exercise, tests: exercise.tests.filter((_, i) => i !== index)});
  }

  function updateTest(index, field, value) {
    const updatedTests = exercise.tests.map((test, i) =>
      i === index ? {...test, [field]: value} : test
    );
    setExercise({...exercise, tests: updatedTests});
  }

  function addTag(e) {
    if (e.key === 'Enter' && e.target.value.trim() !== '') {
      setExercise({...exercise, tags: [...exercise.tags, e.target.value.trim()]});
      e.target.value = '';
    }
  }

  function removeTag(index) {
    setExercise({...exercise, tags: exercise.tags.filter((_, i) => i !== index)});
  }

  async function submitExercise() {
    const code = editorReference.current.getValue();
    try {
      const result = await exerciseAPI.createExercise({...exercise, code});
      if (result) {
        navigate(`/admin`);
      } 
    } catch (error) {
      setError(error)
    }
  }

  async function updateExercise() {
    const code = editorReference.current.getValue();
    try {
      const result = await exerciseAPI.updateExercise({...exercise, code}, exerciseId);
      if (result) {
        navigate(`/admin`);
      }
    } catch (error) {
      setError(error)
    }
  }

  const allTests = [
  ...exercise.tests.map(test => ({
    ...test,
    hidden: false
  })),

  ...exercise.hidden_tests.map(test => ({
    ...test,
    hidden: true
  }))
];

  const languageLogo = exercise.language === "python" ? pythonLogo : exercise.language === "java" ? javaLogo : cLogo;

  if (loading) {
    return <LoadingComponent />
  }
  
  if (error) {
    return <ErrorComponent error={error}/>
  }

  return (
    <div className='h-screen flex flex-col'>
      <title>PEP-D - Crear ejercicio</title>
      <Header />
      <div className="mx-2 mt-2 grid grid-cols-2 flex-1 gap-2 min-h-0">
        <div className='flex flex-col h-full min-h-0'>
          <div className="flex relative flex-col p-6 border-3 border-[#383838] overflow-x-hidden overflow-y-auto flex-1 gap-4">
            <div className="flex justify-end absolute -right-10 w-50 h-50 -top-10">
              <img src={languageLogo} className="opacity-30" alt="Logo del lenguaje"/>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <select className="bg-[#222222] rounded-lg p-1 focus:outline-none text-sm border border-[#383838]" value={exercise.difficulty} onChange={(e) => setExercise({...exercise, difficulty: e.target.value})}>
                <option value="easy">Fácil</option>
                <option value="medium">Medio</option>
                <option value="hard">Difícil</option>
              </select>
              <input className="bg-transparent focus:outline-none text-2xl font-bold flex-1" placeholder="Introducir nombre" value={exercise.name} onChange={(e) => setExercise({...exercise, name: e.target.value})}/>
            </div>

            <div>
              <h3 className="mb-2">Lenguaje</h3>
              <select className="bg-[#222222] rounded-lg p-2 focus:outline-none border border-[#383838]" value={exercise.language} onChange={(e) => setExercise({...exercise, language: e.target.value})}>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="c">C</option>
              </select>
            </div>

            <div>
              <h3 className="mb-3">Tags</h3>
              <div className="flex flex-wrap gap-2 mb-3">
                {allTags.map(tag => {
                  const isSelected = exercise.tags.includes(tag.name);
                  return (
                    <div
                      key={tag.id}
                      onClick={() => {
                        if (isSelected) {
                          setExercise({...exercise, tags: exercise.tags.filter(t => t !== tag.name)});
                        } else {
                          setExercise({...exercise, tags: [...exercise.tags, tag.name]});
                        }
                      }}
                      className={`cursor-pointer text-sm rounded-full px-2 py-1 border-2 transition-colors ${isSelected ? "bg-[#383838] border-white" : "border-[#383838] hover:border-[#9a9a9a]"}`}
                    >
                      {tag.name}
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-2 mb-2">
                {exercise.tags.map((tag, i) => (
                  <div key={i} onClick={() => removeTag(i)} className="cursor-pointer flex items-center gap-1 bg-[#222222] rounded-full px-2 py-1 text-sm">
                    <span>{tag}</span>
                    <span className="text-red-400 font-bold">×</span>
                  </div>
                ))}
              </div>
              <input
                className="bg-[#222222] rounded-lg p-2 focus:outline-none w-full text-sm"
                placeholder="Añadir tag (pulsa Enter)"
                onKeyDown={addTag}
              />
            </div>

            <div>
              <h3 className="mb-2">Descripción</h3>
              <textarea className="bg-[#222222] rounded-lg p-2 focus:outline-none w-full" rows={3} placeholder="Descripción del ejercicio" value={exercise.desc} onChange={(e) => setExercise({...exercise, desc: e.target.value})}/>
            </div>

            <div>
              <h3 className="mb-2">Ejemplos</h3>
              <textarea className="bg-[#222222] rounded-lg p-2 focus:outline-none w-full font-mono text-sm" rows={4} placeholder="Código con ejemplos" value={exercise.examples} onChange={(e) => setExercise({...exercise, examples: e.target.value})}/>
            </div>

            <div>
              <h3 className="mb-2">Instrucciones</h3>
              <textarea className="bg-[#222222] rounded-lg p-2 focus:outline-none w-full" rows={3} placeholder="Instrucciones del ejercicio" value={exercise.instructions} onChange={(e) => setExercise({...exercise, instructions: e.target.value})}/>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <h3>Tests</h3>
                <button onClick={addTest} className="rounded-lg p-1 px-2 text-sm font-bold bg-blue-400">Añadir test</button>
              </div>
              {allTests.map((test, i) => (
                <div key={i} className="border border-[#383838] rounded-lg p-3 mb-2">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-sm">Test {i + 1}</span>
                    <button onClick={() => removeTest(i)} className="text-red-500 text-sm font-bold">Eliminar</button>
                  </div>
                  <label className="flex items-center gap-1 mb-2 cursor-pointer">
                  <input type="checkbox" checked={test.hidden} onChange={(e) => updateTest(i, 'hidden', e.target.checked)}/>
                    Oculto
                  </label>
                  <textarea
                    className="bg-[#222222] rounded-lg p-2 focus:outline-none font-mono w-full mb-2 text-sm"
                    placeholder="Código del test"
                    value={test.code}
                    onChange={(e) => updateTest(i, 'code', e.target.value)}
                  />
                  <input
                    className="bg-[#222222] rounded-lg p-2 focus:outline-none w-full text-sm"
                    placeholder="Salida esperada"
                    value={test.expected_output}
                    onChange={(e) => updateTest(i, 'expected_output', e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col h-full min-h-0 gap-2">
          <div className="bg-[#1E1E1E] border-3 border-[#383838] h-full">
            <Editor
              height="100%"
              loading={<p>Cargando editor...</p>}
              options={{ fontSize: 17 }}
              defaultLanguage={exercise.language}
              defaultValue={exercise.code || "# Introduce aquí el código inicial del ejercicio"}
              language={exercise.language}
              theme="vs-dark"
              onMount={getReference}
            />
          </div>
        </div>
      </div>

      <div className='flex items-center justify-end gap-2 m-2'>
        <button onClick={() => navigate('/admin')} className='my-1 p-1 px-2 border-2 rounded-xl font-bold'>Cancelar</button>
        {!edit ? <button onClick={submitExercise} className='my-1 p-1 px-2 bg-green-400 border border-green-400 rounded-xl font-bold'>Crear ejercicio</button> : <button onClick={updateExercise} className='my-1 p-1 px-2 bg-blue-400 border border-blue-400 rounded-xl font-bold'>Actualizar ejercicio</button>}
      </div>
    </div>
  );
}

export default CreateExercise