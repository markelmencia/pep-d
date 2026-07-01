const API_URL = "http://localhost:8000/users/"

const userAPI = {

  getUsers: async (language) => {
    var response = null
    if (language) {
      response = await fetch(API_URL + `?language=${language}`)
    } else {
      response = await fetch(API_URL)
    }

    if (!response.ok) {
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },

  getUser: async (id) => {
    const response = await fetch(API_URL + `${id}`)
    if (!response.ok) {
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },

  getUserByUsername: async (username) => {
    const response = await fetch(API_URL + `username/${username}`)
    if (!response.ok) {
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },

  changeUsername: async (username) => {
  	const url = API_URL 
    const response = await fetch(url, {
      method: "PUT",
      credentials: "include",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({username})
    })

    if (!response.ok) {
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },

  deleteUser: async (userId) => {
  	const url = API_URL + `${userId}`
    const response = await fetch(url, {
      method: "DELETE",
      credentials: "include",
    })

    return response.ok
  },

  getUserAttempts: async (username) => {
    const response = await fetch(API_URL + `username/${username}/attempts`, {
      credentials: "include"
    })
    if (!response.ok) {
      const data = await response.json();
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result.attempts
  }
}

export default userAPI