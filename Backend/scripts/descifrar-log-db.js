import mongoose from 'mongoose'
import connectMongoDB from '../config/mongo.config.js'
import RequestLog from '../models/requestLog.model.js'
import { decryptLogBody } from '../utils/logger-crypto.util.js'

const log_id = process.argv[2]

if (!log_id) {
    console.error('Uso: npm run descifrar-log:db -- <id_del_log>')
    process.exit(1)
}

try {
    await connectMongoDB()
    const log = await RequestLog.findById(log_id)

    if (!log) {
        console.error('No se encontro un log con ese ID')
        process.exit(1)
    }

    if (!log.body_encriptado) {
        console.log('El log no tiene un body cifrado')
        process.exit(0)
    }

    const body_descifrado = decryptLogBody(log.body_encriptado)
    console.log('Body descifrado:', JSON.stringify(body_descifrado, null, 2))
} finally {
    await mongoose.disconnect()
}
