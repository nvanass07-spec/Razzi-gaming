import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';
import { FaCamera } from 'react-icons/fa';
import { supabase } from './supabase';

function useUser() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return user;
}

const getPhoto = (user: User): string =>
  user.user_metadata.custom_avatar || user.user_metadata.avatar_url || 'https://placehold.co/100';

const round = { borderRadius: '50%', objectFit: 'cover' } as const;
const input = { width: 300, padding: 12, borderRadius: 8, border: '1px solid #333', background: '#151515', color: '#fff' };

// Bouton f navbar
export function UserButton() {
  const user = useUser();
  if (!user) return <Link className="admin-trigger" to="/login">LOGIN ↗</Link>;
  return (
    <Link to="/profile">
      <img src={getPhoto(user)} alt="Profile" width="44" height="44" style={round} />
    </Link>
  );
}

function Settings({ user }: { user: User }) {
  const navigate = useNavigate();
  const meta = user.user_metadata;
  const [name, setName] = useState<string>(meta.display_name || meta.full_name || meta.user_name || '');
  const [bio, setBio] = useState<string>(meta.bio || '');
  const [uploading, setUploading] = useState(false);

  async function changePhoto(e: ChangeEvent<HTMLInputElement>) {
    const field = e.target;
    const file = field.files?.[0];
    if (!file) return;
    field.value = '';

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      alert('Khtar tswira JPG, PNG wla WEBP');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert('Tswira kbira bzzaf (max 2 MB)');
      return;
    }

    setUploading(true);
    const path = `${user.id}/${Date.now()}.${file.type.split('/')[1]}`;
    const { error: uploadError } = await supabase.storage.from('avatars').upload(path, file);

    if (uploadError) {
      alert(uploadError.message);
    } else {
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      const { error } = await supabase.auth.updateUser({
        data: { custom_avatar: data.publicUrl },
      });
      if (error) alert(error.message);
    }
    setUploading(false);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({
      data: { display_name: name, bio },
    });
    alert(error ? error.message : 'Profile tsajjel ✅');
  }

  async function logout() {
    await supabase.auth.signOut();
    navigate('/');
  }

  return (
    <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <label style={{ position: 'relative', cursor: 'pointer' }} title="Bddel tswira">
        <img src={getPhoto(user)} alt="Profile" width="110" height="110" style={{ ...round, display: 'block', opacity: uploading ? 0.4 : 1 }} />
        <span style={{ position: 'absolute', right: 0, bottom: 0, width: 34, height: 34, borderRadius: '50%', background: '#e63946', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FaCamera />
        </span>
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={changePhoto} disabled={uploading} hidden />
      </label>
      {uploading && <p>Kat-uploada...</p>}
      <p>{user.email}</p>
      <input style={input} value={name} onChange={e => setName(e.target.value)} placeholder="Smiya" />
      <textarea style={input} value={bio} onChange={e => setBio(e.target.value)} placeholder="Bio" />
      <button className="btn-primary" type="submit">SAVE</button>
      <button className="btn-secondary" type="button" onClick={logout}>LOGOUT</button>
    </form>
  );
}

export default function ProfilePage() {
  const user = useUser();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, background: '#0a0a0a', color: '#fff' }}>
      <h1>SETTINGS</h1>
      {user === undefined && <p>Loading...</p>}
      {user === null && <Link to="/login" style={{ color: '#fff' }}>Khassek tdir login</Link>}
      {user && <Settings key={user.id} user={user} />}
      <Link to="/" style={{ color: '#aaa' }}>← Back</Link>
    </div>
  );
}
