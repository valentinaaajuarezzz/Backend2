import React from 'react'
import { Link } from 'react-router'
import useForm from '../../hooks/useForm'
import useRequest from '../../hooks/useRequest'
import { register } from '../../services/authService'
import TextField from '../../Components/Form/TextField'
import FormButton from '../../Components/Form/FormButton'
import Alert from '../../Components/Alert/Alert'
import BrandLogo from '../../Components/BrandLogo/BrandLogo'

function RegisterScreen() {
  const { formState, handleChangeInput } = useForm({
    username: '',
    email: '',
    password: ''
  })
  const { loading, response, error, sendRequest } = useRequest()

  async function handleSubmit(event) {
    event.preventDefault()
    await sendRequest(() => register(formState.username, formState.email, formState.password))
  }

  return (
    <div className='form-screen'>
      <div className='form-card'>
        <BrandLogo />
        <h1 className='form-title'>Crear cuenta</h1>
        <p className='form-subtitle'>Registrate y verificá tu email para comenzar</p>

        <form className='form-stack' onSubmit={handleSubmit}>
          <TextField
            name='username'
            label='Nombre de usuario:'
            type='text'
            value={formState.username}
            onChange={handleChangeInput}
            autoComplete='name'
            required
          />
          <TextField
            name='email'
            label='Email:'
            type='email'
            value={formState.email}
            onChange={handleChangeInput}
            autoComplete='email'
            required
          />
          <TextField
            name='password'
            label='Contraseña:'
            type='password'
            value={formState.password}
            onChange={handleChangeInput}
            autoComplete='new-password'
            minLength={6}
            required
          />

          {error && !loading && <Alert type='error'>{error}</Alert>}

          <FormButton loading={loading} loadingText='Creando cuenta…'>
            Registrarse
          </FormButton>

          {response && !loading && (
            <Alert type='success'>
              ¡Cuenta creada! Te enviamos un correo electrónico con el enlace de verificación para activar tu cuenta.
            </Alert>
          )}
        </form>

        <p className='form-footer'>
          ¿Ya tenés una cuenta? <Link to='/login'>Iniciá sesión</Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterScreen
