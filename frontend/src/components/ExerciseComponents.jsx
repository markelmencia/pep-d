import pythonIcon from "../assets/python-light.svg"

export function ExerciseCard({exercise}) {
  return (
    <div className="inline-block relative border-3 border-dark-gray rounded-xl py-2 px-5 max-w-150 overflow-hidden">
      {/* Este div hace que el logo salga arriba. 
      overflow-hidden hace que la parte que sale del div no se vea */}
      <div className="flex justify-end absolute -right-5 w-25 h-25 -top-5">
        <img src={pythonIcon} className="opacity-30" alt="Logo de Python"/>
      </div>
      <DifficultyTag difficulty={exercise.difficulty}/>
      <h3>{exercise.name}</h3>
      <p className="mt-3">{exercise.desc}</p>
      <div className="flex justify-end mb-1">
        {exercise.tags.map(tag => (
          <ExerciseTag key={tag.id} tag={tag} />
        ))}
    </div>
        
    </div>
  );
}

export function DifficultyTag({difficulty}) {

  const difficultyName = {
    1: "Fácil",
    2: "Medio",
    3: "Difícil",
  }
  return (
    <div className={`text-sm 
      inline-block 
      border-2 
      rounded-lg
      my-2
      px-2
      ${difficulty === "1" ? "border-green-600 bg-green-600" : 
        difficulty === "2" ? "border-orange-600 bg-orange-600" : "border-red-600 bg-red-600"
      }`}>
      {difficultyName[difficulty]}
    </div>
  );
}

export function ExerciseTag({tag}) {
  return (
    <div className={`text-xs 
      inline-block 
      border
      border-light-gray
      rounded-full
      text-lighter-gray
      p-1
      px-2
      mr-1
      mt-3
      `}>
      {tag.name}
    </div>
  );
}

export function ExerciseSidebar({exercises}) {
  return (
  <aside class="fixed left-0 mt-15 top-0 h-screen w-100 border-r-2 border-gray-800">
    <ul>
      <li>
        Sidebar
      </li>
    </ul>
  </aside>
  );
}