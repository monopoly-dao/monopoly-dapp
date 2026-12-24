'use client';

import { Session } from 'next-auth';
import { SessionProvider, useSession } from 'next-auth/react';
import posthog from 'posthog-js';
import { useEffect } from 'react';

type Props = {
  children?: React.ReactNode;
  session: Session | null;
};

// Keeps the PostHog identity in step with the next-auth session, covering every
// sign-in method, restored sessions, every signOut() call and session expiry.
const PostHogIdentity = () => {
  const { data: session, status } = useSession();
  const userId = session?.userFirebaseId;
  const email = session?.email;
  const name = session?.user?.name;

  useEffect(() => {
    if (status === 'loading') return;

    // Persisted by posthog-js, so it survives the full reload signOut() does.
    const wasIdentified =
      posthog.get_property('$user_state') === 'identified';

    // Reset only when leaving an identified user, never an anonymous visitor.
    if (wasIdentified && posthog.get_distinct_id() !== userId) {
      posthog.reset();
    }

    if (userId) {
      posthog.identify(userId, {
        ...(email ? { email } : {}),
        ...(name ? { name } : {}),
      });
    }
  }, [status, userId, email, name]);

  return null;
};

export const NextAuthProvider = ({ children, session }: Props) => {
  return (
    <SessionProvider session={session}>
      <PostHogIdentity />
      {children}
    </SessionProvider>
  );
};
