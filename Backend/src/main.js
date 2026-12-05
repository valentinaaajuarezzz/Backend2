import express from 'express'
import cors from 'cors'
import swaggerUi from 'swagger-ui-express'

import ENVIRONMENT from './config/environment.config.js'
import connectMongoDB from './config/mongo.config.js'
import openapiSpec from './docs/openapi.config.js'
import loggerMiddleware from './middlewares/logger.middleware.js'
import errorHandlerMiddleware from './middlewares/error.middleware.js'
import auth_router from './routes/auth.router.js'
import user_router from './routes/user.router.js'
import category_router from './routes/category.router.js'
import task_router from './routes/task.router.js'

const PORT = ENVIRONMENT.PORT
const app = express()

app.use(cors())
app.use(express.json())

app.get('/', (request, response) => {
    return response.status(200).json({
        ok: true,
        status: 200,
        message: 'TaskFlow API funcionando correctamente'
    })
})

/*
Documentacion con Swagger UI:
- UI interactiva: GET /api/docs
- Spec JSON:      GET /api/docs/openapi.json
*/
app.get('/api/docs/openapi.json', (request, response) => {
    response.json(openapiSpec)
})
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapiSpec))

app.use(async (req, res, next) => {
    try {
        await connectMongoDB()
        next()
    } catch (error) {
        console.error('Error conectando MongoDB:', error)
        res.status(503).json({
            ok: false,
            status: 503,
            message: 'No se pudo conectar a la base de datos'
        })
    }
})

app.use(loggerMiddleware)

app.use('/api/auth', auth_router)
app.use('/api/users', user_router)
app.use('/api/categories', category_router)
app.use('/api/tasks', task_router)

app.use(errorHandlerMiddleware)

if (!process.env.VERCEL && process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`El servidor se esta escuchando correctamente en http://localhost:${PORT}`)
    })
}

export default app
