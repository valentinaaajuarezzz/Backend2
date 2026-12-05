import mongoose from 'mongoose'
import ENVIRONMENT from './environment.config.js'

let connectionPromise = null

function buildMongoUri() {
    if (!ENVIRONMENT.MONGO_DB_URI) {
        throw new Error('MONGO_DB_URI no esta definida en las variables de entorno')
    }

    const baseUri = ENVIRONMENT.MONGO_DB_URI.trim()
    const dbName = ENVIRONMENT.MONGO_DB_NAME

    if (!dbName) {
        return baseUri
    }

    // Si la URI tiene query string (ej. mongodb+srv://.../?retryWrites=true), insertamos la DB antes de '?'
    const [uriWithoutQuery, queryString] = baseUri.split('?')
    const cleanBase = uriWithoutQuery.replace(/\/+$/, '')

    const parsed = new URL(cleanBase)
    if (!parsed.pathname || parsed.pathname === '/') {
        const fullPath = `${cleanBase}/${dbName}`
        return queryString ? `${fullPath}?${queryString}` : fullPath
    }

    return baseUri
}

async function connectMongoDB() {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection
    }

    if (!connectionPromise) {
        const mongoUri = buildMongoUri()
        connectionPromise = mongoose
            .connect(mongoUri, {
                serverSelectionTimeoutMS: 10000
            })
            .catch(error => {
                connectionPromise = null
                throw error
            })
    }

    await connectionPromise
    return mongoose.connection
}

export default connectMongoDB
