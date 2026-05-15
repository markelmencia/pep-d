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
  },

  createExercise: async (exercise) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: "include",
        body: JSON.stringify(exercise)
      });
      if (!response.ok) {
        throw new Error(`Failed to create exercise: Status code: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(error.message);
      throw error
    }
  },

  updateExercise: async (exercise, id) => {
    try {
      const response = await fetch(API_URL + `${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: "include",
        body: JSON.stringify(exercise)
      });
      if (!response.ok) {
        throw new Error(`Failed to update exercise: Status code: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(error.message);
      throw error
    }
  },

  deleteExercise: async (exerciseId) => {
  	const url = API_URL + `${exerciseId}`
    const response = await fetch(url, {
      method: "DELETE",
      credentials: "include",
    })

    return response.ok
  },
}

export default exerciseAPI