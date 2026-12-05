/*
Middleware centralizado de errores.
Todos los errores lanzados en rutas, middlewares, controllers o services terminan aca.
*/
function errorHandlerMiddleware(error, request, response, next) {
    if (error.status) {
        return response.status(error.status).send({
            ok: false,
            status: error.status,
            message: error.message
        })
    }

    if (error.name === 'CastError') {
        return response.status(400).send({
            ok: false,
            status: 400,
            message: 'Identificador invalido'
        })
    }

    if (error.name === 'ValidationError') {
        const firstMessage = Object.values(error.errors || {})[0]?.message || 'Datos de entrada invalidos'
        return response.status(400).send({
            ok: false,
            status: 400,
            message: firstMessage
        })
    }

    if (error.code === 11000) {
        return response.status(409).send({
            ok: false,
            status: 409,
            message: 'El registro ya existe'
        })
    }

    console.log('[Middleware de Error]:', error)
    return response.status(500).send({
        ok: false,
        status: 500,
        message: 'Internal server error'
    })
}

export default errorHandlerMiddleware
