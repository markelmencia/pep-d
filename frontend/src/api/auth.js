const API_URL = "http://localhost:8000/auth/"

export const authAPI = {

  register: async (username) => {
  	const url = API_URL + `register/` 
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
  },

  me: async () => {
  	const url = API_URL + `me`
    const response = await fetch(url, {
      credentials: "include"
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch user: Status code: ${response.status}`)
    }

    const result = await response.json()
    return result
  },

  check_pending: async () => {
    const url = API_URL + `register/pending` 
    const response = await fetch(url, {
      credentials: "include"
    })
    
    if (!response.ok) {
      return false
    }

    return true
  },

  logout: async () => {
    const url = API_URL + `logout`
    const response = await fetch(url, {
      credentials: "include"
    })
    if (!response.ok) {
      throw new Error(`Failed to logout: Status code: ${response.status}`)
    }
    return true
  }
}

export default authAPI