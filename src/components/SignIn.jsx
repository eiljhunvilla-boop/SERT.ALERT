jsx
import React from 'react'
import { auth, provider } from '../firebase'
import { signInWithPopup } from 'firebase/auth'


export default function SignIn() {
async function handleGoogle() {
try {
await signInWithPopup(auth, provider)
} catch (err) {
alert('Sign in failed: ' + err.message)
}
}


return (
<div className="card">
<h2>Sign in</h2>
<p className="small muted">Sign in with Google (teacher accounts)</p>
<div style={{marginTop:12}}>
<button className="btn" onClick={handleGoogle}>Sign in with Google</button>
</div>
</div>
)
}