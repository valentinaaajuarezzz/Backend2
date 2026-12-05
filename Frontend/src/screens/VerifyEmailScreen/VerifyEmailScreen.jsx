import React, { useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import useRequest from '../../hooks/useRequest'
import { verifyEmail } from '../../services/authService'
import Alert from '../../Components/Alert/Alert'
import BrandLogo from '../../Components/BrandLogo/BrandLogo'

function VerifyEmailScreen() {
  const [searchParams] = useSearchParams()
  const verification_token = searchParams.get('verification_token')
  const { loading, response, error, sendRequest } = useRequest()
  const navigate = useNavigate()

  useEffect(() => {
    if (verification_token) {
      sendRequest(() => verifyEmail(verification_token))
    }
  }, [verification_token, sendRequest])

  useEffect(() => {
    if (response) {
      const timeout = setTimeout(() => navigate('/login'), 3000)
      return () => clearTimeout(timeout)
    }
  }, [response, navigate])

  return (
    <div className='form-screen'>
      <div className='form-card'>
        <BrandLogo />
        <h1 className='form-title'>Verificación de email</h1>
        <p className='form-subtitle'>Estamos validando tu cuenta, esperá un momento</p>

        <div className='form-stack'>
          {!verification_token && (
            <Alert type='error'>
              No encontramos el token de verificación en el enlace.
            </Alert>
          )}
          {loading && (
            <Alert type='info'>Verificando tu correo electrónico…</Alert>
          )}
          {error && !loading && (
            <Alert type='error'>
              {error}. Podés solicitar un nuevo correo de verificación.
            </Alert>
          )}
          {response && !loading && (
            <Alert type='success'>
              ¡Email verificado con éxito! Te redirigimos al inicio de sesión en unos segundos…
            </Alert>
          )}
        </div>

        <p className='form-footer'>
          <Link to='/login'>Ir a iniciar sesión</Link> ·{' '}
          <Link to='/resend-email-verification'>Reenviar verificación</Link>
        </p>
      </div>
    </div>
  )
}

export default VerifyEmailScreen
