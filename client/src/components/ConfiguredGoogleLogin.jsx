import { useState } from 'react';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';

export default function ConfiguredGoogleLogin(props) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
  const [loadFailed, setLoadFailed] = useState(false);

  if (!clientId || loadFailed) {
    return <p role="status">Google sign-in is currently unavailable.</p>;
  }

  return (
    <GoogleOAuthProvider clientId={clientId} onScriptLoadError={() => setLoadFailed(true)}>
      <GoogleLogin {...props} />
    </GoogleOAuthProvider>
  );
}
