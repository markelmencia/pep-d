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
      throw new Error(`Error en el registro. Asegúrate de que tu nombre tiene entre 3 y 20 caracteres. Código de estado: ${response.status}`)
    }
      
    return true
  },

  me: async () => {
  	const url = API_URL + `me`
    const response = await fetch(url, {
      credentials: "include"
    })

    if (!response.ok) {
      return null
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
      throw new Error(`Error al cerrar sesión. Código de estado: ${response.status}`)
      return false
    }
    return true
  }
}

export default authAPI