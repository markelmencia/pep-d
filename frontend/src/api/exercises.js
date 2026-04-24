const API_URL = "http://localhost:8000/exercises/"

const exerciseAPI = {

  getExercises: async () => { 
    const response = await fetch(API_URL)
    if (!response.ok) {
      throw new Error(`Failed to fetch exercise: Status code: ${response.status}`)
    }

    const result = await response.json()
    return result
  },

  getLanguageExercises: async (language) => { 
    const response = await fetch(API_URL + `?language=${language}`)
    if (!response.ok) {
      throw new Error(`Failed to fetch exercise: Status code: ${response.status}`)
    }

    const result = await response.json()
    return result
  },

  getExercise: async (id) => {
  	const url = API_URL + `${id}` 
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Failed to fetch exercise: Status code: ${response.status}`)
    }

    const result = await response.json()
    return result
  }
}

export default exerciseAPI