const API_URL = "http://localhost:8000/admin/"

const adminAPI = {

  getWhitelist: async (language) => {
    const response = await fetch(API_URL + `whitelist`, {
      credentials: "include"
    })
    
    if (!response.ok) {
      throw new Error(`Failed to fetch whitelist. Status code: ${response.status}`)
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
      throw new Error(`Failed to send entry: Status code: ${response.status}`)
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
      throw new Error(`Failed to send entry: Status code: ${response.status}`)
    }

    const result = await response.json()
    return result
  },
}

export default adminAPI