import React from 'react'
import { Link } from 'react-router'
import useForm from '../../hooks/useForm'
import useRequest from '../../hooks/useRequest'
import { resendEmailVerification } from '../../services/authService'
import TextField from '../../Components/Form/TextField'
import FormButton from '../../Components/Form/FormButton'
import Alert from '../../Components/Alert/Alert'
import BrandLogo from '../../Components/BrandLogo/BrandLogo'

function ResendEmailVerificationScreen() {
  const { formState, handleChangeInput } = useForm({ email: '' })
  const { loading, response, error, sendRequest } = useRequest()

  async function handleSubmit(event) {
    event.preventDefault()
    await sendRequest(() => resendEmailVerification(formState.email))
  }

  return (
    <div className='form-screen'>
      <div className='form-card'>
        <BrandLogo />
        <h1 className='form-title'>Reenviar verificación</h1>
        <p className='form-subtitle'>Ingresá tu email para enviarte un nuevo enlace de activación</p>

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
            Reenviar correo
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

export default ResendEmailVerificationScreen
