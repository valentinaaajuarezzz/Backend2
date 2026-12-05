/*
Errores controlados del servidor.
Los diferenciamos de los errores inesperados porque incluyen un codigo HTTP (`status`).
*/
class ServerError extends Error {
    constructor(message, status) {
        super(message)
        this.status = status
    }
}

export default ServerError
