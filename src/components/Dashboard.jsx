import { auth } from '../firebase'
import DistressForm from './DistressForm'
import AlertsList from './AlertsList'
import SertDashboard from './SertDashboard'

export default function Dashboard() {
  const email = auth.currentUser.email
  const isSert = email.endsWith('@sert.org') // example role check

  return (
    <div style={{maxWidth:600, margin:'20px auto'}}>
      <button onClick={() => auth.signOut()}>Sign Out</button>
      <h2>Welcome, {email}</h2>

      {isSert ? (
        <SertDashboard />
      ) : (
        <>
          <DistressForm />
          <AlertsList />
        </>
      )}
    </div>
  )
}
