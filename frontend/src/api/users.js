const API_URL = "http://localhost:8000/users/"

const userAPI = {

  getUsers: async (language) => {
    var response = null
    console.log(language)
    if (language) {
      response = await fetch(API_URL + `?language=${language}`)
    } else {
      response = await fetch(API_URL)
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch users. Status code: ${response.status}`)
    }

    const result = await response.json()
    return result
  },

  getUser: async (id) => {
    const response = await fetch(API_URL + `${id}`)
    if (!response.ok) {
      throw new Error(`Failed to fetch user. Status code: ${response.status}`)
    }

    const result = await response.json()
    return result
  },

  getUserByUsername: async (username) => {
    const response = await fetch(API_URL + `username/${username}`)
    if (!response.ok) {
      throw new Error(`Failed to fetch user. Status code: ${response.status}`)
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
      throw new Error(`Failed to update username: Status code: ${response.status}`)
    }

    const result = await response.json()
    return result
  },
}

export default userAPI