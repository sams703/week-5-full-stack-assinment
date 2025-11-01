import React, { useState } from 'react'
import Chat from './pages/Chat'

export default function App(){
  const [username, setUsername] = useState('');
  const [token, setToken] = useState(null);

  const login = async () => {
    const res = await fetch((import.meta.env.VITE_SERVER_URL || 'http://localhost:5000') + '/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username })
    });
    const data = await res.json();
    setToken(data.token);
  }

  if (!token) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Login (username)</h2>
        <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="username" />
        <button onClick={login}>Enter Chat</button>
      </div>
    );
  }

  return <Chat token={token} username={username} />
}
