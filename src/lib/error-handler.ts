/**
 * Utilitário para extrair mensagens de erro do servidor
 */

export interface ErrorResponse {
  detail?: string
  message?: string
  error?: string
  errors?: Array<{ message?: string }>
}

/**
 * Extrai a mensagem de erro de uma resposta do servidor
 * @param response - Resposta HTTP
 * @param fallbackMessage - Mensagem padrão caso não consiga extrair
 * @returns Promise<string> - Mensagem de erro extraída
 */
export async function extractErrorMessage(
  response: Response,
  fallbackMessage: string = "Erro na requisição"
): Promise<string> {
  try {
    const text = await response.text()
    
    if (!text) {
      return fallbackMessage
    }

    try {
      const json: ErrorResponse = JSON.parse(text)
      
      // Prioridade: detail > message > error > errors[0].message
      if (json.detail) {
        return json.detail
      }
      
      if (json.message) {
        return json.message
      }
      
      if (json.error) {
        return json.error
      }
      
      if (json.errors && Array.isArray(json.errors) && json.errors.length > 0) {
        const firstError = json.errors[0]
        if (firstError.message) {
          return firstError.message
        }
      }
      
      // Se não encontrou nenhuma mensagem específica, retorna o texto bruto
      return text
    } catch {
      // Se não conseguiu fazer parse do JSON, retorna o texto bruto
      return text
    }
  } catch {
    // Se não conseguiu ler a resposta, retorna a mensagem padrão
    return fallbackMessage
  }
}

/**
 * Verifica se uma resposta é de erro e extrai a mensagem
 * @param response - Resposta HTTP
 * @param fallbackMessage - Mensagem padrão caso não consiga extrair
 * @returns Promise<string | null> - Mensagem de erro ou null se não for erro
 */
export async function getErrorFromResponse(
  response: Response,
  fallbackMessage: string = "Erro na requisição"
): Promise<string | null> {
  if (response.ok) {
    return null
  }
  
  return await extractErrorMessage(response, fallbackMessage)
}
