import { useEffect, useState } from 'react'
import { db, auth } from '../firebase'
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore'

export default function SertDashboard() {
  const [alerts, setAlerts] = useState([])

  useEffect(() => {
    const q = collection(db, 'alerts')
    const unsub = onSnapshot(q, (snapshot) => {
      setAlerts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
    })
    return () => unsub()
  }, [])

  const handleRespond = async (id) => {
    const ref = doc(db, 'alerts', id)
    await updateDoc(ref, {
      status: 'responding',
      responderEmail: auth.currentUser.email
    })
  }

  const handleNotRespond = async (id) => {
    const ref = doc(db, 'alerts', id)
    await updateDoc(ref, {
      status: 'not_responding'
    })
  }

  return (
    <div>
      <h2>Incoming Reports</h2>
      {alerts.map(alert => (
        <div key={alert.id} style={{border:'1px solid #ccc', padding:10, margin:10, borderRadius:6}}>
          <p><b>From:</b> {alert.reporterEmail}</p>
          <p><b>Emergency:</b> {alert.description}</p>
          <p><b>Status:</b> {alert.status}</p>
          
          {alert.status === 'pending' && (
            <div style={{display:'flex', gap:10}}>
              <button style={{background:'green'}} onClick={() => handleRespond(alert.id)}>Respond</button>
              <button style={{background:'red'}} onClick={() => handleNotRespond(alert.id)}>Not Respond</button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
