const API_URL = "http://localhost:8000/execute/"

const executionAPI = {

  runCode: async (code, exercise_id) => {
  	const url = API_URL + `runcode` 
    const response = await fetch(url, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({code, exercise_id})
    })

    if (!response.ok) {
      throw new Error(`Error al obtener la salida de ejecución. Código de estado: ${response.status}`)
    }

    const result = await response.json()
    return result
  },

  checkExercise: async (code, exercise_id) => {
  	const url = API_URL + `checkexercise` 
    const response = await fetch(url, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      credentials: "include",
      body: JSON.stringify({code, exercise_id})
    })

    if (!response.ok) {
      throw new Error(`Error al obtener resultados del ejercicio. Código de estado: ${response.status}`)
    }

    const result = await response.json()
    return result
  }
}

export default executionAPI