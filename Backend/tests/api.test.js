import test from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'

process.env.NODE_ENV = 'test'
process.env.JWT_SECRET_KEY = 'test-secret-key-for-unit-tests'
process.env.JWT_EXPIRES_IN = '2h'
process.env.URL_FRONTEND = 'http://localhost:5173'

const { generateHash, compareHash } = await import('../src/utils/bcrypt.util.js')
const { default: authMiddleware } = await import('../src/middlewares/auth.middleware.js')
const { validateBody, validateObjectIdParam } = await import('../src/middlewares/validation.middleware.js')
const { default: errorHandlerMiddleware } = await import('../src/middlewares/error.middleware.js')
const { default: ServerError } = await import('../src/utils/error.util.js')
const { default: user_repository } = await import('../src/repositories/user.repository.js')
const { default: category_repository } = await import('../src/repositories/category.repository.js')
const { default: task_repository } = await import('../src/repositories/task.repository.js')
const auth_services = await import('../src/services/auth.services.js')
const category_services = await import('../src/services/category.services.js')
const task_services = await import('../src/services/task.services.js')

function createMockResponse() {
    const res = {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code
            return this
        },
        send(payload) {
            this.body = payload
            return this
        },
        json(payload) {
            this.body = payload
            return this
        }
    }
    return res
}

test('bcrypt util hashes and verifies passwords', async () => {
    const hash = await generateHash('ClaveSegura123')
    assert.notEqual(hash, 'ClaveSegura123')
    assert.equal(await compareHash('ClaveSegura123', hash), true)
    assert.equal(await compareHash('Incorrecta', hash), false)
})

test('authMiddleware validates missing, malformed, expired, and valid Bearer tokens', () => {
    const resMissing = createMockResponse()
    authMiddleware({ headers: {} }, resMissing, () => {})
    assert.equal(resMissing.statusCode, 401)
    assert.equal(resMissing.body.ok, false)

    const resMalformed = createMockResponse()
    authMiddleware({ headers: { authorization: 'Basic abc' } }, resMalformed, () => {})
    assert.equal(resMalformed.statusCode, 401)

    const expiredToken = jwt.sign(
        { id: '123', name: 'Maria', email: 'maria@mail.com' },
        process.env.JWT_SECRET_KEY,
        { expiresIn: -10 }
    )
    const resExpired = createMockResponse()
    authMiddleware({ headers: { authorization: `Bearer ${expiredToken}` } }, resExpired, () => {})
    assert.equal(resExpired.statusCode, 401)
    assert.equal(resExpired.body.message, 'Auth token is invalid or expired')

    const validToken = jwt.sign(
        { id: '123', name: 'Maria', email: 'maria@mail.com' },
        process.env.JWT_SECRET_KEY,
        { expiresIn: '1h' }
    )
    const reqValid = { headers: { authorization: `Bearer ${validToken}` } }
    let nextCalled = false
    authMiddleware(reqValid, createMockResponse(), () => {
        nextCalled = true
    })
    assert.equal(nextCalled, true)
    assert.deepEqual(reqValid.user, { id: '123', name: 'Maria', email: 'maria@mail.com' })
})

test('validationMiddleware checks ObjectId params and body rules', () => {
    const idValidator = validateObjectIdParam('task_id')
    let badErr = null
    idValidator({ params: { task_id: 'no-es-object-id' } }, {}, (err) => { badErr = err })
    assert.equal(badErr.status, 400)

    let goodErr = null
    const validId = new mongoose.Types.ObjectId().toString()
    idValidator({ params: { task_id: validId } }, {}, (err) => { goodErr = err })
    assert.equal(goodErr, undefined)

    const bodyValidator = validateBody({
        nombre: { required: true, type: 'string', minLength: 2 },
        color: { required: false, type: 'string', isHexColor: true }
    })

    let missingErr = null
    bodyValidator({ body: {} }, {}, (err) => { missingErr = err })
    assert.equal(missingErr.status, 400)

    let colorErr = null
    bodyValidator({ body: { nombre: 'Trabajo', color: 'azul' } }, {}, (err) => { colorErr = err })
    assert.equal(colorErr.status, 400)

    let okErr = null
    bodyValidator({ body: { nombre: 'Trabajo', color: '#481A54' } }, {}, (err) => { okErr = err })
    assert.equal(okErr, undefined)
})

test('errorHandlerMiddleware formats ServerError, Mongoose errors, and 500 errors uniformly', () => {
    const resServer = createMockResponse()
    errorHandlerMiddleware(new ServerError('No encontrado', 404), {}, resServer, () => {})
    assert.equal(resServer.statusCode, 404)
    assert.deepEqual(resServer.body, { ok: false, status: 404, message: 'No encontrado' })

    const resDup = createMockResponse()
    errorHandlerMiddleware({ code: 11000 }, {}, resDup, () => {})
    assert.equal(resDup.statusCode, 409)

    const resGeneric = createMockResponse()
    errorHandlerMiddleware(new Error('Boom'), {}, resGeneric, () => {})
    assert.equal(resGeneric.statusCode, 500)
    assert.equal(resGeneric.body.message, 'Internal server error')
})

test('auth.services handles registration, email verification, and login with expiring JWT', async (t) => {
    const userId = new mongoose.Types.ObjectId()
    const passwordHash = await generateHash('secreto123')
    let isVerified = false

    t.mock.method(user_repository, 'getByEmail', async (email) => {
        if (email === 'nuevo@mail.com') return null
        if (email === 'maria@mail.com') {
            return {
                _id: userId,
                nombre: 'Maria',
                email: 'maria@mail.com',
                password: passwordHash,
                activo: true,
                email_verificado: isVerified,
                fecha_creacion: new Date()
            }
        }
        return null
    })

    t.mock.method(user_repository, 'create', async (nombre, email) => ({
        _id: userId,
        nombre,
        email,
        activo: true,
        email_verificado: false,
        fecha_creacion: new Date()
    }))

    t.mock.method(user_repository, 'updateById', async (_id, data) => {
        if (typeof data.email_verificado === 'boolean') {
            isVerified = data.email_verificado
        }
    })

    const registered = await auth_services.registerUser('Nuevo', 'nuevo@mail.com', 'secreto123')
    assert.equal(registered.email, 'nuevo@mail.com')
    assert.equal('password' in registered, false)

    await assert.rejects(
        () => auth_services.loginUser('maria@mail.com', 'secreto123'),
        (err) => err.status === 403 && err.message === 'Email no verificado'
    )

    const verificationToken = jwt.sign(
        { email: 'maria@mail.com', purpose: 'email_verification' },
        process.env.JWT_SECRET_KEY,
        { expiresIn: '7d' }
    )
    await auth_services.verifyUserEmail(verificationToken)
    assert.equal(isVerified, true)

    // Un token de verificacion NO debe servir para resetear password
    await assert.rejects(
        () => auth_services.resetPassword(verificationToken, 'otraClave123'),
        (err) => err.status === 400
    )

    const loginResult = await auth_services.loginUser('maria@mail.com', 'secreto123')
    assert.ok(loginResult.auth_token)
    const decoded = jwt.verify(loginResult.auth_token, process.env.JWT_SECRET_KEY)
    assert.ok(decoded.exp, 'JWT must include expiration claim (exp)')
    assert.equal(decoded.email, 'maria@mail.com')
})

test('category and task services enforce ownership and relational integrity', async (t) => {
    const userId = new mongoose.Types.ObjectId()
    const categoryId = new mongoose.Types.ObjectId()
    const taskId = new mongoose.Types.ObjectId()

    t.mock.method(category_repository, 'getByIdAndUserId', async (id, uid) => {
        if (String(id) === String(categoryId) && String(uid) === String(userId)) {
            return { _id: categoryId, nombre: 'Trabajo', fk_id_usuario: userId }
        }
        return null
    })

    t.mock.method(task_repository, 'countByCategoryId', async () => 2)

    await assert.rejects(
        () => category_services.deleteCategory(categoryId, userId),
        (err) => err.status === 409
    )

    const fakeCategoryId = new mongoose.Types.ObjectId()
    await assert.rejects(
        () => task_services.createTask({
            titulo: 'Test',
            fk_id_categoria: fakeCategoryId,
            user_id: userId
        }),
        (err) => err.status === 404
    )

    t.mock.method(task_repository, 'create', async (data) => ({
        _id: taskId,
        ...data,
        fk_id_categoria: { _id: categoryId, nombre: 'Trabajo', color: '#481A54' }
    }))

    const createdTask = await task_services.createTask({
        titulo: 'Revisar entrega',
        estado: 'pendiente',
        prioridad: 'alta',
        fk_id_categoria: categoryId,
        user_id: userId
    })

    assert.equal(createdTask.titulo, 'Revisar entrega')
    assert.equal(createdTask.fk_id_categoria.nombre, 'Trabajo')
})
