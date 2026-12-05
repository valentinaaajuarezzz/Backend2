import user_repository from '../repositories/user.repository.js'
import UserDTO from '../dto/user.dto.js'
import ServerError from '../utils/error.util.js'

export async function getUserProfile(user_id) {
    const user = await user_repository.getById(user_id)
    if (!user) {
        throw new ServerError('Usuario no encontrado', 404)
    }
    return new UserDTO(user)
}
