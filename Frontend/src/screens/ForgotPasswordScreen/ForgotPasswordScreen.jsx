import React from 'react'
import { Link } from 'react-router'
import useForm from '../../hooks/useForm'
import useRequest from '../../hooks/useRequest'
import { forgotPassword } from '../../services/authService'
import TextField from '../../Components/Form/TextField'
import FormButton from '../../Components/Form/FormButton'
import Alert from '../../Components/Alert/Alert'
import BrandLogo from '../../Components/BrandLogo/BrandLogo'

function ForgotPasswordScreen() {
  const { formState, handleChangeInput } = useForm({ email: '' })
  const { loading, response, error, sendRequest } = useRequest()

  async function handleSubmit(event) {
    event.preventDefault()
    await sendRequest(() => forgotPassword(formState.email))
  }

  return (
    <div className='form-screen'>
      <div className='form-card'>
        <BrandLogo />
        <h1 className='form-title'>Recuperar contraseña</h1>
        <p className='form-subtitle'>Te enviaremos un enlace por correo para elegir una nueva contraseña</p>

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

          {error && !loading && <Alert type='error'>{error}</Alert>}

          <FormButton loading={loading} loadingText='Enviando…'>
            Enviar enlace de recuperación
          </FormButton>

          {response && !loading && (
            <Alert type='success'>{response.message}</Alert>
          )}
        </form>

        <p className='form-footer'>
          <Link to='/login'>Volver a iniciar sesión</Link>
        </p>
      </div>
    </div>
  )
}

export default ForgotPasswordScreen
