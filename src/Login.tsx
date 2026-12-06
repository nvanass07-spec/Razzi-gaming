import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub, FaFacebook } from 'react-icons/fa';
import { supabase } from './supabase';

const providers = [
  { id: 'google', name: 'Google', icon: <FcGoogle />, bg: '#fff', color: '#000' },
  { id: 'github', name: 'GitHub', icon: <FaGithub />, bg: '#222', color: '#fff' },
  { id: 'facebook', name: 'Facebook', icon: <FaFacebook />, bg: '#1A77F2', color: '#fff' },
] as const;

export default function Login() {
  const [email, setEmail] = useState('');

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? '');
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function login(provider: 'google' | 'github' | 'facebook') {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
            options: { redirectTo: window.location.origin },
    });
    if (error) alert(error.message);
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, background: '#0a0a0a', color: '#fff' }}>
      <h1>LOGIN</h1>

      {email ? (
        <>
          <p>Connected: {email}</p>
          <button className="btn-secondary" onClick={() => supabase.auth.signOut()}>LOGOUT</button>
        </>
      ) : (
        providers.map(p => (
          <button key={p.id} type="button" onClick={() => login(p.id)}
            style={{ width: 280, padding: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, border: '1px solid #333', cursor: 'pointer', fontWeight: 700, background: p.bg, color: p.color }}>
            {p.icon} Login with {p.name}
          </button>
        ))
      )}

      <Link to="/" style={{ color: '#aaa' }}>← Back</Link>
    </div>
  );
}