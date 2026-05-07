import pythonLogo from "../assets/python-light.svg"
import javaLogo from "../assets/java.svg"
import cLogo from "../assets/c.svg"

export function ExerciseCard({exercise, user}) {
  const isCompleted = user?.completions?.some(completion => completion.exercise.id === exercise.id);
  return (
    <a className="block h-full" href={`/exercises/${exercise.id}`}>
      <div className="flex flex-col h-full relative border-3 border-[#383838] rounded-xl py-2 px-5 my-3 overflow-hidden hover:-translate-y-1 transition-transform duration-200">
        {/* Este div hace que el logo salga arriba. 
        overflow-hidden hace que la parte que sale del div no se vea */}
        <div className="flex justify-end absolute -right-5 w-25 h-25 -top-5">
          <img src={exercise.language === "python" ? pythonLogo: exercise.language === "java" ? javaLogo : cLogo} className="opacity-30" alt="Logo de Python"/>
        </div>
        <div className="my-2">
          <DifficultyTag difficulty={exercise.difficulty}/>
        </div>
        <h3 className={`${isCompleted ? "text-[#9a9a9a]": ""}`}>{exercise.name}</h3>
        <p className="mt-3 h-full">{exercise.desc}</p>
        <ul className="flex justify-end mb-1">
          {exercise.tags.map(tag => (
            <li className="mx-1"  key={tag.id}>
              <ExerciseTag tag={tag} />
            </li>
          ))}
        </ul>
      </div>
    </a>
  );
}

{/* TODO: considerar la idea de tests ocultos */}

const difficultyName = {
  "1": "Fácil",
  "2": "Medio",
  "3": "Difícil",
}

export function DifficultyTag({difficulty}) {
  // TODO: hay un problema con los exercise tag cuando hace las ventana menos ancha
  return (
    <div className={`text-[14px] 
      inline-block 
      border-2 
      rounded-lg
      font-bold
      px-2
      ${difficulty === "1" ? "border-green-600 bg-green-600" : 
        difficulty === "2" ? "border-orange-500 bg-orange-500" : "border-red-600 bg-red-600"
      }`}>
      {difficultyName[difficulty]}
    </div>
  );
}

const tagColors = [
  "border-blue-300 text-blue-200",
  "border-green-300 text-green-200",
  "border-orange-300 text-orange-200",
  "border-blue-400 text-blue-300",
  "border-green-400 text-green-300",
  "border-orange-400 text-orange-300",
  "border-purple-400 text-purple-300",
  "border-blue-500 text-blue-400",
  "border-purple-500 text-purple-400",
  "border-yellow-500 text-yellow-400",
  "border-green-500 text-green-400",
  "border-orange-500 text-orange-400",
]

export function ExerciseTag({tag}) {
  // Esto escoge un color de la lista en función de su ID
  const color = tagColors[tag.id % tagColors.length];
  return (
    
    <div className={`text-xs 
      inline-block 
      border-2
      font-bold
      rounded-full
      ${color}
      p-1
      px-2
      `}>
      {tag.name}
    </div>
  );
}

export function ExerciseSidebar({isLogged, onSearch, tags, selectedDifficulties, selectedTags, difficultyQueryParamHandler, tagQueryParamHandler, languageQueryParamHandler, selectedLanguages, completedParamHandler, notCompletedParamHandler, completed, notCompleted}) {
  // TODO: filtrar por completados no debería salir en un usuario no logueado
  return (
  <aside className="fixed left-0 mt-15 top-0 h-screen w-100 border-r-2 border-[#383838]">
    <ul className="p-7">
      <li className="flex justify-center">
        <input className="border-2 focus:outline-none mb-5 border-[#222222] bg-[#222222] rounded-2xl px-2 p-1 w-full text-[18px]" type="text" onChange={(e) => onSearch(e.target.value)} placeholder="Buscar ejercicio..."/>
      </li>

      <li>
        <h4 className="mb-3">Filtrar por...</h4>
      </li>

      {isLogged &&
        <li className="mb-5 flex gap-2">
          <div className={` cursor-pointer inline-block ${completed ? "border-2 border-white bg-white text-black" : "border-2"}  px-3 font-bold rounded-2xl`} onClick={() => completedParamHandler()}>
            Completados
          </div>

          <div className={`cursor-pointer inline-block ${notCompleted ? "border-2 border-white bg-white text-black" : "border-2"} px-3 font-bold rounded-2xl`} onClick={() => notCompletedParamHandler()}>
            No completados
          </div>
        </li>
      }

      <li className="mb-3">
        <h5 className="mb-2">Lenguaje</h5>
        <ul>
          <li onClick={() => languageQueryParamHandler("python")} className={`${selectedLanguages.includes("python") ? "outline-2" : ""} cursor-pointer inline-block mr-2 border border-[#005791] bg-[#005791] rounded-2xl text-[13px] font-bold px-2`}>
              <div>
                Python
              </div>
          </li>

          <li onClick={() => languageQueryParamHandler("java")} className={`${selectedLanguages.includes("java") ? "outline-2" : ""} cursor-pointer inline-block mr-2 border border-[#F44336] bg-[#F44336] rounded-2xl text-[13px] font-bold px-2`}>
              <div>
                Java
              </div>
          </li>

          <li onClick={() => languageQueryParamHandler("c")} className={`${selectedLanguages.includes("c") ? "outline-2" : ""} cursor-pointer inline-block mr-2 border border-[#0082d8] bg-[#0082d8] rounded-2xl text-[13px] font-bold px-2`}>
              <div>
                C
              </div>
          </li>
        </ul>
      </li>

      <li className="mb-3">
        <h5 className="mb-2">Dificultad</h5>
        <ul>
          {Object.keys(difficultyName).map(num => (
            <li key={num} className="inline-block mr-2 cursor-pointer" onClick={() => difficultyQueryParamHandler(num)}>
              <div className={`inline-block rounded-lg ${selectedDifficulties.includes(num) ? "outline-2" : ""}`}>
                <DifficultyTag difficulty={num} />
              </div>
            </li>
          ))}
        </ul>
      </li>

      <li className="mb-5">
        <h5>Tags</h5>
        <ul>
          {tags.map(tag => (
            <li className=" mr-2 my-1 m inline-block cursor-pointer" key={tag.id} onClick={() => tagQueryParamHandler(tag.name)}>
              <div className={`inline-block rounded-2xl ${selectedTags.includes(tag.name) ? "outline-2" : ""}`}>
                <ExerciseTag tag={tag} />
              </div>
            </li>
          ))}
        </ul>
      </li>
    </ul>
  </aside>
  );
}