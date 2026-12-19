import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/client.js';

// Same rules as the backend, so the rider gets instant feedback.
const STUDENT_EMAIL = /^[a-z0-9-]+\.[a-z0-9-]+@student\.giu-uni\.de$/i;
const STAFF_EMAIL = /^[a-z0-9-]+\.[a-z0-9-]+@giu-uni\.de$/i;

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: '',
    phone_number: '',
    giu_email: '',
    password: '',
    confirm: '',
    member_type: 'student',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // update: change one field of the form.
  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  // validate: return an error message, or '' if the form is fine.
  function validate() {
    if (!form.full_name.trim() || !form.phone_number.trim() || !form.giu_email.trim()) {
      return 'Fill in your name, phone number and GIU email.';
    }
    const emailRule = form.member_type === 'student' ? STUDENT_EMAIL : STAFF_EMAIL;
    if (!emailRule.test(form.giu_email.trim())) {
      return form.member_type === 'student'
        ? 'Student email must look like firstname.lastname@student.giu-uni.de'
        : 'Staff email must look like firstname.lastname@giu-uni.de';
    }
    if (form.password.length < 8) return 'Password must be at least 8 characters.';
    if (form.password !== form.confirm) return 'Passwords do not match.';
    return '';
  }

  // handleSubmit: validate, register, then go to the verification page.
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    if (!navigator.onLine) {
      setError('You are offline. Registration needs an internet connection.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        full_name: form.full_name.trim(),
        phone_number: form.phone_number.trim(),
        giu_email: form.giu_email.trim(),
        password: form.password,
        member_type: form.member_type,
      });
           navigate('/verify-email', {
        state: {
          email: form.giu_email.trim(),
          devCode: data.verification_code,
          message: data.message,
        },
      });
    } catch (err) {
      if (!err.response) {
        setError('Cannot reach the server. Check your internet connection.');
      } else {
        setError(err.response.data?.error || 'Something went wrong. Try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card auth-card">
      <div className="auth-logo" aria-hidden="true">SB</div>
      <h1>Create account</h1>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          Full name
          <input type="text" value={form.full_name} onChange={update('full_name')} autoComplete="name" />
        </label>
        <label>
          Phone number
          <input type="tel" value={form.phone_number} onChange={update('phone_number')} autoComplete="tel" />
        </label>
        <label>
          I am a
          <select value={form.member_type} onChange={update('member_type')}>
            <option value="student">Student</option>
            <option value="staff">Staff</option>
          </select>
        </label>
        <label>
          GIU email
          <input type="email" value={form.giu_email} onChange={update('giu_email')} autoComplete="email" />
        </label>
        <label>
          Password (at least 8 characters)
          <input type="password" value={form.password} onChange={update('password')} autoComplete="new-password" />
        </label>
        <label>
          Confirm password
          <input type="password" value={form.confirm} onChange={update('confirm')} autoComplete="new-password" />
        </label>
        {error && <p className="auth-error">{error}</p>}
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Create account'}
        </button>
      </form>
      <p className="auth-links">
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
}

export default Register;