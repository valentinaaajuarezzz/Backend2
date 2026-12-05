import React, { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import useForm from '../../hooks/useForm'
import useRequest from '../../hooks/useRequest'
import { login } from '../../services/authService'
import TextField from '../../Components/Form/TextField'
import FormButton from '../../Components/Form/FormButton'
import Alert from '../../Components/Alert/Alert'
import BrandLogo from '../../Components/BrandLogo/BrandLogo'

function LoginScreen() {
  const { formState, handleChangeInput } = useForm({ email: '', password: '' })
  const { loading, response, error, sendRequest } = useRequest()
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()
    await sendRequest(() => login(formState.email, formState.password))
  }

  useEffect(() => {
    if (response && response.data) {
      localStorage.setItem('auth_token', response.data.auth_token)
      if (response.data.user) {
        localStorage.setItem('auth_user', JSON.stringify(response.data.user))
      }
      navigate('/tasks')
    }
  }, [response, navigate])

  return (
    <div className='form-screen'>
      <div className='form-card'>
        <BrandLogo />
        <h1 className='form-title'>Iniciar sesión</h1>
        <p className='form-subtitle'>Ingresá con tu cuenta para organizar tus tareas y categorías</p>

        <form className='form-stack' onSubmit={handleSubmit}>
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
            autoComplete='current-password'
            required
          />

          {error && !loading && <Alert type='error'>{error}</Alert>}

          <FormButton loading={loading} loadingText='Iniciando sesión…'>
            Iniciar sesión
          </FormButton>

          {response && !loading && (
            <Alert type='success'>Inicio de sesión exitoso</Alert>
          )}
        </form>

        <p className='form-footer'>
          ¿Olvidaste tu contraseña? <Link to='/forgot-password'>Recuperala acá</Link>
          <br />
          ¿No recibiste el mail de verificación? <Link to='/resend-email-verification'>Reenviar verificación</Link>
          <br />
          ¿No tenés cuenta? <Link to='/register'>Registrate</Link>
        </p>
      </div>
    </div>
  )
}

export default LoginScreen
