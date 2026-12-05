import nodemailer from 'nodemailer'
import ENVIRONMENT from './environment.config.js'

const hasGmailCredentials = Boolean(
    ENVIRONMENT.GMAIL_USER
    && ENVIRONMENT.GMAIL_PASSWORD
    && ENVIRONMENT.GMAIL_USER !== 'tumail@gmail.com'
)

const mailer_transporter = hasGmailCredentials
    ? nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: ENVIRONMENT.GMAIL_USER,
            pass: ENVIRONMENT.GMAIL_PASSWORD
        }
    })
    : nodemailer.createTransport({
        jsonTransport: true
    })

export { hasGmailCredentials }
export default mailer_transporter
