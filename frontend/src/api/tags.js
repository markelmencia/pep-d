const API_URL = "http://localhost:8000/tags/"

const tagAPI = {

  getTags: async () => { 
    const response = await fetch(API_URL)
    if (!response.ok) {
      throw new Error(`Failed to fetch exercise: Status code: ${response.status}`)
    }

    const result = await response.json()
    return result
  },
}

export default tagAPI