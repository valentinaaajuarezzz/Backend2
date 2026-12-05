const API_URL = import.meta.env.VITE_APP_URL_BACKEND || 'http://localhost:8080'

export async function apiRequest(endpoint, { method = 'GET', body, auth = false } = {}) {
    const headers = {}

    if (body !== undefined) {
        headers['Content-Type'] = 'application/json'
    }

    if (auth) {
        const auth_token = localStorage.getItem('auth_token')
        headers['Authorization'] = `bearer ${auth_token}`
    }

    const response_http = await fetch(API_URL + endpoint, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined
    })

    const response_body = await response_http.json()

    if (response_http.status === 401 && auth) {
        localStorage.removeItem('auth_token')
        localStorage.removeItem('auth_user')
        window.location.href = '/login'
        throw new Error(response_body.message || 'Tu sesion expiro')
    }

    if (!response_body.ok) {
        throw new Error(response_body.message || 'Error al procesar la solicitud')
    }

    return response_body
}
