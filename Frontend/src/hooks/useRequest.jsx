import { useCallback, useState } from 'react'

/*
Hook reutilizable para manejar loading, response y error de llamadas a la API.
*/
function useRequest() {
    const [loading, setLoading] = useState(false)
    const [response, setResponse] = useState(null)
    const [error, setError] = useState(null)

    const sendRequest = useCallback(async function (requestFn) {
        try {
            setLoading(true)
            setError(null)
            const response_data = await requestFn()
            setResponse(response_data)
            return response_data
        } catch (err) {
            setResponse(null)
            setError(err.message || 'Ocurrio un error inesperado')
            return null
        } finally {
            setLoading(false)
        }
    }, [])

    return {
        loading,
        response,
        error,
        sendRequest
    }
}

export default useRequest
