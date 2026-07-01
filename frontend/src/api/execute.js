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
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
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
      const data = await response.json();
      console.log(data)
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  }
}

export default executionAPI