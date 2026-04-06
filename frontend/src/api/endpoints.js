const API_URL = "http://localhost:8000/" 

export const userAPI = {

  getUsers: async () => {
  	const url = API_URL + "users/"
    try {
    	const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`Failed to fetch users. Status code: ${response.status}`)
      }

      const result = await response.json()
      return result
    } catch (error) {
    	console.error(error.message)
      throw error
    }
  }
}

export const exerciseAPI = {

  getExercises: async () => {
  	const url = API_URL + `exercises/` 
    try {
    	const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`Failed to fetch exercise: Status code: ${response.status}`)
      }

      const result = await response.json()
      return result
    } catch (error) {
    	console.error(error.message)
      throw error
    }
  },

  getExercise: async (id) => {
  	const url = API_URL + `exercises/${id}` 
    try {
    	const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`Failed to fetch exercise: Status code: ${response.status}`)
      }

      const result = await response.json()
      return result
    } catch (error) {
    	console.error(error.message)
      throw error
    }
  }
}

export const executionAPI = {

  runCode: async (code, exercise_id) => {
  	const url = API_URL + `execute/runcode` 
    try {
    	const response = await fetch(url, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({code, exercise_id})
      })
      if (!response.ok) {
        throw new Error(`Failed to fetch exercise: Status code: ${response.status}`)
      }

      const result = await response.json()
      return result
    } catch (error) {
    	console.error(error.message)
      throw error
    }
  },

  checkExercise: async (code, exercise_id) => {
  	const url = API_URL + `execute/checkexercise` 
    try {
    	const response = await fetch(url, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({code, exercise_id})
      })
      if (!response.ok) {
        throw new Error(`Failed to fetch exercise: Status code: ${response.status}`)
      }

      const result = await response.json()
      return result
    } catch (error) {
    	console.error(error.message)
      throw error
    }
  }
}