const API_URL = "http://localhost:8000/users/"

const userAPI = {

  getUsers: async () => {
    const response = await fetch(API_URL)
    if (!response.ok) {
      throw new Error(`Failed to fetch users. Status code: ${response.status}`)
    }

    const result = await response.json()
    return result
  }
}

export default userAPI