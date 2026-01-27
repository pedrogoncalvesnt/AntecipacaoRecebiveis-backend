import axios from "axios"
import type { ApiErrorResponse } from "@/types"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "https://localhost:8081",
  headers: {
    "Content-Type": "application/json",
  },
})

// Interceptor para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data) {
      const errorData = error.response.data as ApiErrorResponse
      
      // Criar mensagem de erro formatada
      const message = errorData.errors && errorData.errors.length > 0
        ? errorData.errors.join(", ")
        : errorData.message || "Erro desconhecido"
      
      // Rejeitar com mensagem formatada
      return Promise.reject(new Error(message))
    }
    
    return Promise.reject(error)
  }
)

export default api
