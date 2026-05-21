const API_URL = "http://localhost:8000/tags/"

const tagAPI = {

  getTags: async () => { 
    const response = await fetch(API_URL)
    if (!response.ok) {
      throw new Error("Se ha producido un error: " + data.detail + ".")
    }

    const result = await response.json()
    return result
  },
}

export default tagAPI