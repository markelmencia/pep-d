const API_URL = "http://localhost:8000/exercises/"

const exerciseAPI = {

  getExercises: async () => { 
    const response = await fetch(API_URL)
    if (!response.ok) {
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },

  getLanguageExercises: async (language) => { 
    const response = await fetch(API_URL + `?language=${language}`)
    if (!response.ok) {
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },

  getExercise: async (id) => {
  	const url = API_URL + `${id}` 
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error("Se ha producido un error: " + data.detail + ".")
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
        const data = await response.json();
        console.log(data);
        throw new Error("Se ha producido un error: " + data.detail + ".")
      }
      return await response.json();
    } catch (error) {
      const data = await response.json();
      console.log(data);
      throw new Error("Se ha producido un error: " + data.detail + ".")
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
        const data = await response.json();
        throw new Error("Se ha producido un error: " + data.detail + ".")
      }
      return await response.json();
    } catch (error) {
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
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