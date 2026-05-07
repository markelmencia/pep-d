import authAPI from "../api/auth";
import userAPI from "../api/users"
import exerciseAPI from "../api/exercises";
import { useEffect, useState } from "react";
import Header from "../components/Header";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { DifficultyTag, ExerciseTag } from "../components/ExerciseComponents"

function CreateExerciseForm({ onClose, onCreated }) {
  const [exercise, setExercise] = useState({
    name: '',
    desc: '',
    instructions: '',
    examples: '',
    difficulty: "easy",
    code: '',
    language: 'python',
    tags: [],
    tests: []
  });

  function addTest() {
    setExercise({...exercise, tests: [...exercise.tests, {code: '', expected_output: ''}]});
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
    const result = await exerciseAPI.createExercise(exercise);
    if (result) {
      onCreated(result);
      onClose();
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <input className="bg-[#222222] rounded-lg p-2 focus:outline-none" placeholder="Nombre" value={exercise.name} onChange={(e) => setExercise({...exercise, name: e.target.value})} />
      <textarea className="bg-[#222222] rounded-lg p-2 focus:outline-none" placeholder="Descripción" value={exercise.desc} onChange={(e) => setExercise({...exercise, desc: e.target.value})} />
      <textarea className="bg-[#222222] rounded-lg p-2 focus:outline-none" placeholder="Instrucciones" value={exercise.instructions} onChange={(e) => setExercise({...exercise, instructions: e.target.value})} />
      <textarea className="bg-[#222222] rounded-lg font-mono p-2 focus:outline-none" placeholder="Ejemplos" value={exercise.examples} onChange={(e) => setExercise({...exercise, examples: e.target.value})} />
      <textarea className="bg-[#222222] rounded-lg p-2 focus:outline-none font-mono" placeholder="Código inicial" value={exercise.code} onChange={(e) => setExercise({...exercise, code: e.target.value})} />
      <h4>Dificultad</h4>
      <select className="bg-[#222222] rounded-lg p-2 focus:outline-none" value={exercise.difficulty} onChange={(e) => setExercise({...exercise, difficulty: e.target.value})}>
        <option value="easy">Fácil</option>
        <option value="medium">Medio</option>
        <option value="hard">Difícil</option>
      </select>
      <h4>Lenguaje</h4>
      <select className="bg-[#222222] rounded-lg p-2 focus:outline-none" value={exercise.language} onChange={(e) => setExercise({...exercise, language: e.target.value})}>
        <option value="python">Python</option>
        <option value="java">Java</option>
        <option value="c">C</option>
      </select>
      <h4>Tags</h4>
      <div>
        <div className="flex flex-wrap gap-2 mb-2">
          {exercise.tags.map((tag, i) => (
            <div key={i} onClick={() => removeTag(i)} className="cursor-pointer flex items-center gap-1 bg-[#222222] rounded-full px-2 py-1 text-sm">
              <span>{tag}</span>
              <span className="text-red-400 font-bold">x</span>
            </div>
          ))}
        </div>
        <input 
          className="bg-[#222222] rounded-lg p-2 focus:outline-none w-full" 
          placeholder="Tag (pulsa Enter por cada tag)" 
          onKeyDown={addTag}
        />
      </div>
      
      <div>
        <div className="flex justify-between items-center mb-2">
          <h4>Tests</h4>
          <button onClick={addTest} className="rounded-lg p-1 px-2 font-bold bg-blue-400 text-sm">Añadir test</button>
        </div>
        {exercise.tests.map((test, i) => (
          <div key={i} className="border border-[#383838] rounded-lg p-3 mb-2">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-sm">Test {i + 1}</span>
              <button onClick={() => removeTest(i)} className="text-red-500 text-sm font-bold">Eliminar</button>
            </div>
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
      <hr className="text-[#383838]"/>
      <div className="flex gap-2 justify-end mt-1">
        <button onClick={onClose} className="rounded-lg p-1 px-2 font-bold bg-[#383838]">Cancelar</button>
        <button onClick={submitExercise} className="rounded-lg p-1 px-2 font-bold bg-green-400">Crear</button>
      </div>
    </div>
  );
}

export default CreateExerciseForm