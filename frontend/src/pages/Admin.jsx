import authAPI from "../api/auth";
import userAPI from "../api/users"
import exerciseAPI from "../api/exercises";
import { useEffect, useState } from "react";
import Header from "../components/Header";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { DifficultyTag, ExerciseTag } from "../components/ExerciseComponents"
import adminAPI from "../api/admin";
import yaml from "js-yaml";
import pythonLogo from "../assets/python-light.svg"
import javaLogo from "../assets/java.svg"
import cLogo from "../assets/c.svg"
import bookmark from "../assets/bookmark.svg"
import bookmarkFill from "../assets/bookmark-fill.svg"
import ErrorComponent from "../components/ErrorComponent";
import LoadingComponent from "../components/LoadingComponent";

function Admin() {
  const [error, setError] = useState()
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState([])
  const [exercises, setExercises] = useState([])
  const [asignations, setAsignations] = useState([])
  const [usernameSearchValue, setUsernameSearchValue] = useState("")
  const [emailSearchValue, setEmailSearchValue] = useState("")
  const [attemptSearchValue, setAttemptSearchValue] = useState("");
  const [exerciseSearchValue, setExerciseSearchValue] = useState("")
  const [showOpenDeusto, setShowOpenDeusto] = useState(false);
  const [showSavedExercises, setShowSavedExercises] = useState(false);
  const [showCreateExercise, setShowCreateExercise] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [addEntryWindow, setAddEntryWindow] = useState(false);
  const [attempts, setAttempts] = useState([]);
  const [whitelist, setWhitelist] = useState([]);
  const [entryInput, setEntryInput] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const navigate = useNavigate();

  const intToDifficulty = {
    1: "easy",
    2: "medium",
    3: "hard",
  };

  const filteredUsers = users.filter((user) => {
    const searchedUsernames = usernameSearchValue === '' || user.username.toLowerCase().includes(usernameSearchValue.toLowerCase());
    const searchedEmails = emailSearchValue === '' || user.email.toLowerCase().includes(emailSearchValue.toLowerCase());
    const opendeustoUsers = !showOpenDeusto || user.is_opendeusto;
    return searchedUsernames && searchedEmails && opendeustoUsers;
  });

  const filteredExercises = exercises.filter((exercise) => {
    const searchedExercises = exerciseSearchValue === '' || exercise.name.toLowerCase().includes(exerciseSearchValue.toLowerCase());
    const savedExercises = !showSavedExercises || asignations.some(a => a.exercise_id === exercise.id);
    return searchedExercises && savedExercises;
  });

  const filteredAttempts = attempts.filter(attempt => {
    const attemptUser = users.find(u => u.id === attempt.user_id);
    return attemptSearchValue === '' || attemptUser?.username.toLowerCase().includes(attemptSearchValue.toLowerCase());
  });
  
  async function deleteUser(userId) {
    const result = await userAPI.deleteUser(userId)
    if (result) {
      setUsers(users.filter(user => user.id !== userId))
    } else {
      setError("Error al eliminar el usuario")
    }
  }

  async function deleteExercise(exerciseId) {
    const result = await exerciseAPI.deleteExercise(exerciseId)
    if (result) {
      setExercises(exercises.filter(exercise => exercise.id !== exerciseId))
    } else {
      setError("Error al eliminar el ejercicio")
    }
  }

  async function getAttemptsByUser(user) {
    setSelectedUser(user);
    try {
      const data = await userAPI.getUserAttempts(user.username);
    } catch (error) {
      setError(error)
    }
    setAttempts(data);
  }

  async function sendEntry() {
    try {
      const data = await adminAPI.addEntry(entryInput);
    } catch (error) {
      setError(error)
    }
    window.location.reload();
    setAddEntryWindow(false);
  }

  async function asignExercise(exerciseId) {
    try {
      const isAsigned = asignations.some(a => a.exercise_id === exerciseId);
      if (isAsigned) {
        await adminAPI.unasignExercise(exerciseId);
        setAsignations(asignations.filter(a => a.exercise_id !== exerciseId));
      } else {
        const data = await adminAPI.asignExercise(exerciseId);
        setAsignations([...asignations, data]);
      }
    } catch (error) {
      setError(error)
    }
  }

  async function deleteEntry(entry) {
    try {
      const data = await adminAPI.deleteEntry(entry);
    } catch (error) {
      setError(error)
    }
    window.location.reload();
  }

  // Descarga un .yml con los datos del ejercicio
  function exportExercise(exercise) {
    const data = {
      name: exercise.name,
      desc: exercise.desc,
      instructions: exercise.instructions,
      examples: exercise.examples,
      difficulty: Number(exercise.difficulty),
      language: exercise.language,
      tags: exercise.tags.map(tag => tag.name),
      tests: exercise.tests.map(test => ({
        code: test.code,
        expected_output: test.expected_output,
        hidden: test.hidden,
      })),
      code: exercise.code,
    };

    const yamlData = yaml.dump(data);

    const blob = new Blob([yamlData], {
      type: "text/yaml;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `${exercise.name}.yml`;

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function importExercise(event) {
    const file = event.target.files[0];

    if (!file) return;

    try {
      const text = await file.text();

      const data = yaml.load(text);

      // Convert YAML structure into your form structure
      const importedExercise = {
        name: data.name || "",
        desc: data.desc || "",
        instructions: data.instructions || "",
        examples: data.examples || "",
        difficulty: intToDifficulty[data.difficulty] || "easy",
        language: data.language || "python",
        tags: data.tags || [],
        code: data.code || "",
        tests: (data.tests || []).map(test => ({
          code: test.code,
          expected_output: test.expected_output,
          hidden: test.hidden ?? false,
        })),
      };

      navigate("/admin/create_exercise", {
        state: {
          defaultValues: importedExercise,
        },
      });
    } catch (error) {
      setError(`Error al importar fichero YAML: ${error.message}`);
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userData, usersData, exercisesData, whitelistData] = await Promise.all([
          authAPI.me(),
          userAPI.getUsers(),
          adminAPI.getExercises(),
          adminAPI.getWhitelist(),
        ]);
        if (userData.is_admin === false) {
          setError("No eres administrador")
          return
        }
        setUsers(usersData);
        setExercises(exercisesData)
        setWhitelist(whitelistData.entries)
        const asignationsData = await adminAPI.getAsignations(userData.id);
        setAsignations(asignationsData);

        } catch (err) {
          window.location.href = `http://localhost:8000/auth/google`
        } finally {
        setLoading(false);
      }
    };
    fetchData()

    const fetchExercise = async () => {
      try {
        const data = await adminAPI.getAsignations(adminId);
        setAsignations(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
  }, []);

  if (loading) {
    return <LoadingComponent />
  }

  if (error) {
    return <ErrorComponent error={error}/> 
  }

  return (
    <div className='min-h-screen flex flex-col'>
      <title>PEP-D - Administración</title>
      <Header />
      <h2 className="text-center my-10">Panel de administración</h2>
      <div className="flex flex-col lg:flex-row justify-center gap-5 items-stretch flex-1 p-5">
        <div className="flex-1 lg:w-120 border-3 rounded-lg p-5 border-[#383838]">
          <h3 className="text-center mb-3">Usuarios</h3>
          <input className="border-2 focus:outline-none mb-2 border-[#222222] bg-[#222222] rounded-2xl px-2 p-1 w-full text-[18px]" type="text" onChange={(e) => setUsernameSearchValue(e.target.value)} placeholder="Buscar por nombre de usuario..."/>
          <input className="border-2 focus:outline-none mb-2 border-[#222222] bg-[#222222] rounded-2xl px-2 p-1 w-full text-[18px]" type="text" onChange={(e) => setEmailSearchValue(e.target.value)} placeholder="Buscar por email..."/>
          <div className={`cursor-pointer my-2 border-3 py-1 border-[#0153ce] ${showOpenDeusto ? "bg-[#0153ce]" : ""} inline-block px-3 font-bold rounded-2xl`} onClick={() => setShowOpenDeusto(!showOpenDeusto)}>
            Solo opendeusto
          </div>
          <ul className="overflow-auto flex-1 p-2">
            {filteredUsers.map(user => (
              <div key={user.id}>
                <li className="flex justify-between">
                <div className="mb-1">
                  <div className="flex items-center gap-2">
                    {user.is_admin && <div className={`text-[14px] inline-block border-2 rounded-lg font-bold px-2 border-red-600 bg-red-600`}>
                      admin
                    </div>}
                    {user.is_opendeusto && <div className={`text-[14px] inline-block border-2 rounded-lg font-bold px-2 border-[#0153ce] bg-[#0153ce]`}>
                      opendeusto
                    </div>}
                    <Link to={`/profile/${user.username}`}>
                      <h4>{user.username}</h4>
                    </Link>
                  </div>
                  <span className="">{user.email}</span>
                  <p className="m-0">Usuario desde {new Date(user.join_date).toLocaleDateString()}</p>
                  <span>{user.points} puntos</span>
                </div>
                <div className="flex flex-col items-end gap-2 pb-2 justify-end">
                  <button className={`rounded-lg p-1 block px-2 font-bold bg-blue-400`} onClick={() => getAttemptsByUser(user)}>Intentos</button>
                  <button onClick={() => setConfirmation({type: "user", message: `Eliminar a ${user.username}? Esto borrará todo su progreso en la página.`, onConfirm: () => deleteUser(user.id)})} className={`rounded-lg p-1 block px-2 font-bold bg-red-600`}>Eliminar usuario</button>
                </div>
                </li>
                <hr className="text-[#383838] mb-3"/>
              </div>
            ))}
          </ul>
        </div>

        <div className="flex-1 lg:w-200 flex flex-col border-3 rounded-lg p-5 border-[#383838]">
          <h3 className="text-center mb-3">Ejercicios</h3>
          <input className="border-2 focus:outline-none mb-2 border-[#222222] bg-[#222222] rounded-2xl px-2 p-1 w-full text-[18px]" type="text" onChange={(e) => setExerciseSearchValue(e.target.value)} placeholder="Buscar ejercicio..."/>
          <div>
            <div className={`cursor-pointer my-2 border-3 py-1 border-[#222222] ${showSavedExercises ? "bg-[#222222]" : ""} inline-block px-3 font-bold rounded-2xl`} onClick={() => setShowSavedExercises(!showSavedExercises)}>
              Solo guardados
            </div>
          </div>
          <ul className="overflow-y-auto overflow-x-hidden flex-1 mb-5 p-2">
            {filteredExercises.map(exercise => (
              <div key={exercise.id}>
                <li className="flex items-start justify-between">
                  <div className="mb-1">
                    <div className="flex items-center gap-2">
                      <DifficultyTag difficulty={exercise.difficulty}/>
                      <Link to={`/exercises/${exercise.id}`}>
                        <h4 className="text-[15px] lg:text-2xl">{exercise.name}</h4>
                      </Link>
                      <span onClick={() => setConfirmation({type: "exercise", message: `Eliminar ejercico "${exercise.name}"?`, onConfirm: () => deleteExercise(exercise.id)})} className={`bg-red-600 rounded-lg cursor-pointer py-1 px-2 font-extrabold text-xs`}>X</span>
                      <div className="flex justify-center w-5 h-5">
                        <img src={exercise.language === "python" ? pythonLogo: exercise.language === "java" ? javaLogo : cLogo} className="opacity-30" alt="Logo del lenguaje de programación"/>
                      </div>
                      <div className="flex justify-center w-5 h-5 cursor-pointer" onClick={() => asignExercise(exercise.id)}>
                        <img src={asignations.some(a => a.exercise_id === exercise.id) ? bookmarkFill : bookmark} alt="Asignar ejercicio"/>
                      </div>
                    </div>
                    <ul className="flex flex-wrap mt-2 gap-1">
                      {exercise.tags.map(tag => (
                      <li className='mr-1'  key={tag.id}>
                        <ExerciseTag tag={tag} />
                      </li>
                    ))}
                    </ul>
                  </div>
                  <div className="flex flex-col items-end shrink-0 self-stretch gap-2 pb-2 justify-end">
                    <div className="flex gap-2">
                      <button onClick={() => exportExercise(exercise)} className={`rounded-lg p-1 block px-2 font-bold bg-yellow-500`}>Exportar</button>
                      <button className={`rounded-lg p-1 block px-2 font-bold bg-blue-400`} onClick={() => setSelectedExercise(exercise)}>Intentos</button>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => navigate("/admin/create_exercise", {state: {defaultValues: {name: exercise.name, desc: exercise.desc, instructions: exercise.instructions, examples: exercise.examples, difficulty: intToDifficulty[exercise.difficulty], language: exercise.language, tags: exercise.tags.map(tag => tag.name), tests: exercise.tests, hidden_tests: exercise.hidden_tests, code: exercise.code}}})} className={`rounded-lg p-1 block px-2 font-bold bg-green-500`}>Duplicar</button>
                      <button onClick={() => navigate("/admin/create_exercise", {state: {defaultValues: {name: exercise.name, desc: exercise.desc, instructions: exercise.instructions, examples: exercise.examples, difficulty: intToDifficulty[exercise.difficulty], language: exercise.language, tags: exercise.tags.map(tag => tag.name), tests: exercise.tests, hidden_tests: exercise.hidden_tests, code: exercise.code}, edit: {id: exercise.id}}})} className={`rounded-lg p-1 block px-2 font-bold bg-blue-600`}>Editar</button>
                    </div>
                  </div>
                </li>
                <hr className="text-[#383838] mb-3"/>
              </div>
            ))}
          </ul>
          <label className="rounded-lg p-1 block px-2 mb-2 font-bold bg-blue-400 text-center cursor-pointer">
            Importar ejercicio
            <input
              type="file"
              accept=".yml,.yaml"
              className="hidden"
              onChange={importExercise}
            />
          </label>
          <button onClick={() => navigate(`/admin/create_exercise`)} className="rounded-lg p-1 block px-2 font-bold bg-green-400">Crear ejercicio</button>
          {showCreateExercise && (
            <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
              <div className="border-3 bg-[#111113] border-[#383838] rounded-lg p-5 w-150 max-h-250 overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                  <h3>Crear ejercicio</h3>
                  <button onClick={() => setShowCreateExercise(false)}><h4>X</h4></button>
                </div>
                <CreateExerciseForm onClose={() => setShowCreateExercise(false)} onCreated={(exercise) => setExercises([...exercises, exercise])} />
              </div>
            </div>
          )}

          {selectedUser && (
            <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
              <div className="border-3 bg-[#111113] border-[#383838] rounded-lg p-5 w-200 max-h-[80vh] flex flex-col">
                <div className="flex justify-between items-center mb-4">
                  <h3>Intentos de {selectedUser.username}</h3>
                  <button onClick={() => setSelectedUser(null)}><h4>X</h4></button>
                </div>
                  <ul className="overflow-y-auto flex-1">
                    {filteredAttempts.map(attempt => (
                      <div key={attempt.id}>
                        <li className="py-2">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <DifficultyTag difficulty={attempt.exercise.difficulty} />
                              <Link to={`/exercises/${attempt.exercise.id}`}>
                                <h4>{attempt.exercise.name}</h4>
                              </Link>
                              <span className={`text-sm font-bold ${attempt.passes ? "text-green-400" : "text-red-400"}`}>
                                {attempt.passes ? "Correcto" : "Incorrecto"}
                              </span>
                            </div>
                            <p className="text-sm px-2 text-[#9a9a9a]">{new Date(attempt.date).toLocaleDateString()}</p>
                          </div>
                          <pre className="bg-[#222222] rounded-lg p-2 mt-2 text-sm font-mono overflow-x-auto">{attempt.code}</pre>
                        </li>
                        <hr className="text-[#383838] mb-2"/>
                      </div>
                    ))}
                  </ul>
              </div>
            </div>
          )}

          {selectedExercise && (
            <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
              <div className="border-3 bg-[#111113] border-[#383838] rounded-lg p-5 w-200 max-h-[80vh] flex flex-col">
                <div className="flex justify-between items-center mb-4">
                  <h3>Intentos de {selectedExercise.name}</h3>
                  <button onClick={() => setSelectedExercise(null)}><h4>X</h4></button>
                </div>
                <input className="border-2 focus:outline-none mb-5 border-[#222222] bg-[#222222] rounded-2xl px-2 p-1 w-full text-[18px]" type="text" onChange={(e) => setAttemptSearchValue(e.target.value)} placeholder="Buscar usuario..."/>
                  <ul className="overflow-y-auto flex-1">
                    {selectedExercise.attempts.map(attempt => {
                      const attemptUser = users.find(u => u.id === attempt.user_id);
                      
                      return (
                      <div key={attempt.id}>
                        <li className="py-2">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <span> Intento de 
                                <Link className="font-bold" to={`/profile/${attemptUser.username}`}>
                                  {" " + attemptUser.username}
                                </Link>
                              </span>
                              <span className={`text-sm font-bold ${attempt.passes ? "text-green-400" : "text-red-400"}`}>
                                {attempt.passes ? "Correcto" : "Incorrecto"}
                              </span>
                            </div>
                            <p className="text-sm px-2 text-[#9a9a9a]">{new Date(attempt.date).toLocaleDateString()}</p>
                          </div>
                          <pre className="bg-[#222222] rounded-lg p-2 mt-2 text-sm font-mono overflow-x-auto">{attempt.code}</pre>
                        </li>
                        <hr className="text-[#383838] mb-2"/>
                      </div>
                    )})}
                  </ul>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 lg:w-120 flex flex-col border-3 rounded-lg p-5 border-[#383838]">
          <h3 className="text-center mb-3">Whitelist</h3>
          <input className="border-2 focus:outline-none mb-5 border-[#222222] bg-[#222222] rounded-2xl px-2 p-1 w-full text-[18px]" type="text" onChange={(e) => setExerciseSearchValue(e.target.value)} placeholder="Buscar entrada..."/>
          <ul className="overflow-auto flex-1 p-2">
            {whitelist.map(entry => (
                <li key={entry} className="flex justify-between">
                  <div className="flex items-center justify-between w-full">
                    <p>{entry}</p>
                    <span className="bg-red-600 rounded-lg cursor-pointer py-1 px-2 font-extrabold text-xs" onClick={() => setConfirmation({type: "user", message: `Eliminar a ${entry} como administrador/a?`, onConfirm: () => deleteEntry(entry)})}>X</span>
                  </div>
                  
                  <hr className="text-[#383838] mb-3"/>
                </li>
            ))}
          </ul>
          <button onClick={() => setAddEntryWindow(true)} className="rounded-lg p-1 block px-2 font-bold bg-green-400">Añadir entrada</button>
          {addEntryWindow && (
            <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
              <div className="border-3 bg-[#111113] border-[#383838] rounded-lg p-5 w-100 max-h-[80vh] flex flex-col">
                <div className="flex items-center px-2 justify-between">
                  <h3>Añadir entrada</h3>
                  <h4 className="cursor-pointer" onClick={() => setAddEntryWindow(false)}>X</h4>
                </div>
                <input className="bg-[#222222]  my-5 rounded-lg p-2 focus:outline-none" placeholder="Introducir email" value={entryInput} onChange={(e) => setEntryInput(e.target.value)} />
                <button onClick={() => sendEntry()} className="rounded-lg p-1 block px-2 font-bold bg-green-400">Añadir entrada</button>
              </div>
            </div>
          )}
        </div>
      </div>
      {confirmation && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="border-3 bg-[#111113] border-[#383838] rounded-lg p-6 w-140 flex flex-col gap-4">
            <h3 className="m-0">{confirmation.type === "user" ? "Eliminar usuario" : confirmation.type === "exercise" ? "Eliminar ejercicio" : "Eliminar entrada de whitelist"}</h3>
            <p className="text-white">{confirmation.message}</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setConfirmation(null)} className="rounded-lg p-1 px-3 font-bold bg-red-500">Cancelar</button>
              <button onClick={() => { confirmation.onConfirm(); setConfirmation(null); }} className="rounded-lg p-1 px-3 font-bold bg-green-400">Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin
