// Preview identity override: in dev (the Bolt preview) the app pretends the
// user is signed in as the account in config.json > previewUser, so profile,
// leagues, and draft pages show that member's data without signing in.
// Production builds keep real Auth0 sign-in.
import { computed, ref } from 'vue';
import { useAuth0 } from '@auth0/auth0-vue';
import config from '../config.json';
import profileImg from '../assets/profile.png';

export function useCurrentUser() {
  const auth0 = useAuth0();
  const previewEmail = config.previewUser?.email;
  if (!import.meta.env.DEV || !previewEmail) return auth0;
  return {
    ...auth0,
    isLoading: ref(false),
    isAuthenticated: ref(true),
    user: computed(() => ({
      email: previewEmail,
      name: config.previewUser?.name || previewEmail,
      picture: profileImg,
    })),
  };
}
