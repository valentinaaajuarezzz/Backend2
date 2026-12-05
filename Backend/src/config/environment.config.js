import dotenv from 'dotenv'

/*
Carga en process.env las variables de entorno definidas en el archivo .env
*/
dotenv.config()

const ENVIRONMENT = {
    PORT: process.env.PORT || 8080,
    MONGO_DB_URI: process.env.MONGO_DB_URI,
    MONGO_DB_NAME: process.env.MONGO_DB_NAME || 'taskflow_db',
    JWT_SECRET_KEY: process.env.JWT_SECRET_KEY,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
    GMAIL_USER: process.env.GMAIL_USER,
    GMAIL_PASSWORD: process.env.GMAIL_PASSWORD,
    URL_BACKEND: process.env.URL_BACKEND || 'http://localhost:8080',
    URL_FRONTEND: process.env.URL_FRONTEND || 'http://localhost:5173',
    LOGGER_PRIVATE_KEY: process.env.LOGGER_PRIVATE_KEY
}

export default ENVIRONMENT
