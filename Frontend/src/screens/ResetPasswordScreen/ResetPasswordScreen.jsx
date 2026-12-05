import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import useForm from '../../hooks/useForm'
import useRequest from '../../hooks/useRequest'
import { resetPassword } from '../../services/authService'
import TextField from '../../Components/Form/TextField'
import FormButton from '../../Components/Form/FormButton'
import Alert from '../../Components/Alert/Alert'
import BrandLogo from '../../Components/BrandLogo/BrandLogo'

function ResetPasswordScreen() {
  const [searchParams] = useSearchParams()
  const reset_token = searchParams.get('reset_token')
  const { formState, handleChangeInput } = useForm({ password: '', confirmPassword: '' })
  const [localError, setLocalError] = useState(null)
  const { loading, response, error, sendRequest } = useRequest()

  async function handleSubmit(event) {
    event.preventDefault()
    setLocalError(null)

    if (formState.password !== formState.confirmPassword) {
      setLocalError('Las contraseñas no coinciden')
      return
    }

    await sendRequest(() => resetPassword(reset_token, formState.password))
  }

  return (
    <div className='form-screen'>
      <div className='form-card'>
        <BrandLogo />
        <h1 className='form-title'>Nueva contraseña</h1>
        <p className='form-subtitle'>Elegí una nueva contraseña para tu cuenta</p>

        {!reset_token ? (
          <div className='form-stack'>
            <Alert type='error'>No encontramos el token de restablecimiento en el enlace.</Alert>
          </div>
        ) : (
          <form className='form-stack' onSubmit={handleSubmit}>
            <TextField
              name='password'
              label='Nueva contraseña:'
              type='password'
              value={formState.password}
              onChange={handleChangeInput}
              minLength={6}
              required
            />
            <TextField
              name='confirmPassword'
              label='Confirmar contraseña:'
              type='password'
              value={formState.confirmPassword}
              onChange={handleChangeInput}
              minLength={6}
              required
            />

            {(localError || (error && !loading)) && (
              <Alert type='error'>{localError || error}</Alert>
            )}

            <FormButton loading={loading} loadingText='Guardando…'>
              Restablecer contraseña
            </FormButton>

            {response && !loading && (
              <Alert type='success'>{response.message}</Alert>
            )}
          </form>
        )}

        <p className='form-footer'>
          <Link to='/login'>Ir a iniciar sesión</Link>
        </p>
      </div>
    </div>
  )
}

export default ResetPasswordScreen
