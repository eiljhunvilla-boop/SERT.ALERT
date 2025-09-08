const handleSubmit = async (e) => {
  e.preventDefault()
  const user = auth.currentUser

  try {
    await addDoc(collection(db, "alerts"), {
      description,
      createdBy: user.uid,
      reporterEmail: user.email,
      role: "Teacher",
      status: "pending",       // <--- here
      responderEmail: null,    // <--- here
      createdAt: serverTimestamp()
    })

    setDescription("")
    alert("Alert sent!")
  } catch (err) {
    alert("Failed to send alert: " + err.message)
  }
}