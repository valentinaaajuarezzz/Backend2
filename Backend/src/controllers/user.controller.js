import * as user_services from '../services/user.services.js'

export async function getMe(request, response) {
    const user = await user_services.getUserProfile(request.user.id)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Perfil de usuario obtenido correctamente',
        data: {
            user
        }
    })
}
