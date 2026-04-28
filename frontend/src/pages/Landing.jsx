import { Link } from 'react-router-dom'

const Landing = () => (
  <div style={{ maxWidth: 900, margin: '4rem auto', padding: '2rem', textAlign: 'center' }}>
    <h1>Welcome to Vehicle Parts</h1>
    <p style={{ fontSize: '1.1rem', color: '#444' }}>
      Manage inventory, invoices and vehicle service records with ease.
    </p>
    <div style={{ marginTop: '2rem' }}>
      <Link to="/login" style={{ marginRight: '1rem' }}>Login</Link>
      <Link to="/customer/register">Register</Link>
    </div>
  </div>
)

export default Landing
