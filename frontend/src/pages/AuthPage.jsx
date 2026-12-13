import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Eye, EyeOff, Ticket } from 'lucide-react'
import Button from '../components/Button.jsx'
import FormInput from '../components/FormInput.jsx'
import { useAuth } from '../context/useAuth.js'

export default function AuthPage() {
  const location = useLocation()
  const isRegister = location.pathname === '/register'
  const navigate = useNavigate()
  const { login, register } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (isRegister && form.get('password') !== form.get('confirmPassword')) {
      setNotice('Those passwords don’t match. Give it another try.')
      return
    }

    setSubmitting(true)
    setNotice('')
    try {
      const credentials = { email: form.get('email'), password: form.get('password') }
      let authenticatedUser
      if (isRegister) {
        authenticatedUser = await register({ ...credentials, name: form.get('name') })
      } else {
        authenticatedUser = await login(credentials, form.get('remember') === 'on')
      }
      const defaultDestination = authenticatedUser.role === 'admin' ? '/admin' : '/bookings'
      const destination = location.state?.from?.pathname || defaultDestination
      navigate(destination, { replace: true })
    } catch (error) {
      setNotice(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-visual">
        <img src="https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1400&q=85" alt="" />
        <div className="auth-visual-shade" />
        <Link className="brand brand-light auth-brand" to="/"><span className="brand-mark"><Ticket size={19} /></span><span>evently<span className="brand-period">.</span></span></Link>
        <div className="auth-quote"><span className="eyebrow eyebrow-light">THE WORLD IS OUT THERE</span><h2>Some nights<br />just <em>stay with you.</em></h2><p>Find the people, places, and moments that make it all feel a little more alive.</p><span className="auth-quote-credit">— THE EVENTLY WAY</span></div>
        <div className="auth-visual-footer"><span>FIND YOUR PEOPLE.</span><span>FIND YOUR THING.</span></div>
      </div>
      <section className="auth-form-side">
        <Link to="/" className="auth-back"><ArrowLeft size={15} /> Back to Evently</Link>
        <div className="auth-form-wrap">
          <span className="eyebrow">{isRegister ? 'YOUR NEXT CHAPTER' : 'WELCOME BACK'}</span>
          <h1>{isRegister ? 'Make it a thing.' : 'Good to see you.'}</h1>
          <p className="auth-lede">{isRegister ? 'Create an account to keep all your good plans in one place.' : 'Sign in and pick up right where the fun starts.'}</p>
          <form onSubmit={handleSubmit}>
            {isRegister && <FormInput label="Full name" name="name" autoComplete="name" placeholder="How should we call you?" required />}
            <FormInput label="Email address" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
            <label className="form-field password-field"><span>Password</span><div className="password-input-wrap"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} placeholder="At least 8 characters" minLength={8} required /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            {isRegister ? <FormInput label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" placeholder="Type it one more time" minLength={8} required /> : <div className="auth-options"><label className="checkbox-field"><input type="checkbox" name="remember" /> Remember me</label><button type="button" className="text-button" onClick={() => setNotice('Password reset is not available yet.')}>Forgot password?</button></div>}
            {notice && <p className="form-notice" role="status">{notice}</p>}
            <Button className="auth-submit" disabled={submitting}>{submitting ? 'Please wait...' : isRegister ? 'Create my account' : 'Sign in'} {!submitting && <ArrowRight size={17} />}</Button>
          </form>
          <div className="auth-switch">{isRegister ? 'Already have a little Evently in your life?' : 'New around here?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></div>
          <p className="auth-demo-note">Your account is protected and managed securely.</p>
        </div>
      </section>
    </main>
  )
}
