import { useEffect, useState } from 'react';

function App() {
  const [status, setStatus] = useState<string>('Checking connection...');

  useEffect(() => {
    // 👇 Notice: No "http://localhost:3000". Just "/health"
    fetch('/health')
      .then((res) => res.json())
      .then((data) => {
        console.log('Data from Server:', data);
        setStatus('✅ Connected: ' + JSON.stringify(data));
      })
      .catch((err) => {
        console.error('Connection Failed:', err);
        setStatus('❌ Connection Failed. Is the backend running?');
      });
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Client-Server Bridge Test React</h1>
      <h3>Status: {status}</h3>
    </div>
  );
}

export default App;
