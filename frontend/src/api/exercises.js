const API_URL = "http://localhost:8000/exercises/"

const exerciseAPI = {

  getExercises: async () => { 
    const response = await fetch(API_URL)
    if (!response.ok) {
      throw new Error(`Error al recibir ejercicios. Código de estado: ${response.status}`)
    }

    const result = await response.json()
    return result
  },

  getLanguageExercises: async (language) => { 
    const response = await fetch(API_URL + `?language=${language}`)
    if (!response.ok) {
      throw new Error(`Error al recibir ejercicios. Código de estado: ${response.status}`)
    }

    const result = await response.json()
    return result
  },

  getExercise: async (id) => {
  	const url = API_URL + `${id}` 
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Ejercicio no encontrado. Código de estado: ${response.status}`)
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
        throw new Error(`Error al crear ejercicio. Código de estado: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      throw new Error(`Error al crear ejercicio. Código de estado: ${response.status}`)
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
        throw new Error(`Error al actualizar ejercicio. Código de estado: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      throw new Error(`Error al actualizar ejercicio. Código de estado: ${response.status}`);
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