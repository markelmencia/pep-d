const API_URL = "http://localhost:8000/tags/"

const tagAPI = {

  getTags: async () => { 
    const response = await fetch(API_URL)
    if (!response.ok) {
      throw new Error(`Error al obtener los tags. Código de estado: ${response.status}`)
    }

    const result = await response.json()
    return result
  },
}

export default tagAPI