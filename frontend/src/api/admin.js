const API_URL = "http://localhost:8000/admin/"

const adminAPI = {

  getWhitelist: async (language) => {
    const response = await fetch(API_URL + `whitelist`, {
      credentials: "include"
    })
    
    if (!response.ok) {
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },

  addEntry: async (entry) => {
  	const url = API_URL 
    const response = await fetch(url + `whitelist`, {
      method: "POST",
      credentials: "include",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({email: entry})
    })

    if (!response.ok) {
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },

  asignExercise: async (exercise_id) => {
  	const url = API_URL 
    const response = await fetch(url + `asignations/${exercise_id}`, {
      method: "POST",
      credentials: "include",
      headers: {"Content-Type": "application/json"},
    })

    if (!response.ok) {
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },

  unasignExercise: async (exercise_id) => {
  	const url = API_URL 
    const response = await fetch(url + `asignations/${exercise_id}`, {
      method: "DELETE",
      credentials: "include",
      headers: {"Content-Type": "application/json"},
    })

    if (!response.ok) {
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },

  getAsignations: async (admin_id) => {
  	const url = API_URL 
    const response = await fetch(url + `asignations/?admin_id=${admin_id}`, {
      method: "GET",
      credentials: "include",
      headers: {"Content-Type": "application/json"},
    })

    if (!response.ok) {
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },

  deleteEntry: async (entry) => {
  	const url = API_URL 
    const response = await fetch(url + `whitelist/${entry}`, {
      method: "DELETE",
      credentials: "include",
      headers: {"Content-Type": "application/json"},
    })

    if (!response.ok) {
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },

  getExercises: async () => { 
    const response = await fetch(API_URL + "exercises", {
      method: "GET",
      credentials: "include",
      headers: {"Content-Type": "application/json"},
    })
    if (!response.ok) {
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },

}

export default adminAPI