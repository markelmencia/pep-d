const API_URL = "http://localhost:8000/" 

// TODO: mover cada export a un fichero diferente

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
    	throw new Error(`Failed to fetch user: Error: ${error.message}`)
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
    	throw new Error(`Failed to fetch user: Error code: ${error.message}`)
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
    	throw new Error(`Failed to fetch user: Error: ${error.message}`)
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
        throw new Error(`Failed to fetch execution: Status code: ${response.status}`)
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
        throw new Error(`Failed to fetch execution: Status code: ${response.status}`)
      }

      const result = await response.json()
      return result
    } catch (error) {
    	throw new Error(`Failed to fetch user: Error: ${error.message}`)
    }
  }
}

export const authAPI = {

  register: async (username) => {
  	const url = API_URL + `auth/register/` 
    try {
    	const response = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({username})
      })

      const data = await response.json();

      if (!response.ok) {
        console.error(data.detail)
        throw new Error(`Failed to fetch register: Status code: ${response.status}`)
      }
      
      return true
    } catch (error) {
    	throw new Error(`Failed to fetch execution: Error: ${error.message}`)
    }
  },

  me: async () => {
  	const url = API_URL + `auth/me`

    try {
    	const response = await fetch(url, {
        credentials: "include"
      })
      if (!response.ok) {
        throw new Error(`Failed to fetch user: Status code: ${response.status}`)
      }

      const result = await response.json()
      return result
    } catch (error) {
    	throw new Error(`Failed to fetch user: Error: ${error.message}`)
    }
  },

  check_pending: async () => {
    const url = API_URL + `auth/register/pending` 
    try {
    	const response = await fetch(url, {
        credentials: "include"
      })
      if (!response.ok) {
        return false
      }
    } catch (error) {
    	throw new Error(`Failed to fetch user: Error: ${response.status}`)
    }

    return true
  },

  logout: async () => {
    const url = API_URL + `auth/logout`
    try {
      const response = await fetch(url, {
        method: "POST",
        credentials: "include"
      })
      if (!response.ok) {
        throw new Error(`Failed to logout: Status code: ${response.status}`)
      }
      return true
    } catch (error) {
      throw new Error(`Failed to logout: Error: ${error.message}`)
    }
  }
}