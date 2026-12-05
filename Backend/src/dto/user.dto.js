class UserDTO {
    constructor({ _id, id, nombre, email, activo, email_verificado, fecha_creacion }) {
        this.id = _id || id
        this.nombre = nombre
        this.email = email
        this.activo = activo
        this.email_verificado = email_verificado
        this.fecha_creacion = fecha_creacion
    }
}

export default UserDTO
