'use client';

import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { createContext, PropsWithChildren, useContext, useEffect, useRef, useState } from 'react';

import {
  analyticsAvailable,
  captureProductEvent,
  captureGA4Page,
  chooseConsent,
  CONSENT_CHANGED,
  CONSENT_KEY,
  Consent,
  discoveryEvent,
  ProductEvent,
  readConsent,
} from '@/lib/product-analytics';

const AnalyticsContext = createContext<{ enabled: boolean; accepted: boolean; open: () => void }>({ enabled: false, accepted: false, open: () => undefined });

export function AnalyticsPreferences({ className = '' }: { className?: string }) {
  const { enabled, open } = useContext(AnalyticsContext);
  if (!enabled) return null;
  return <button type='button' className={className} onClick={open}>Cookie Settings</button>;
}

// Render only after a real relevant screen is available, not on a CTA click/loading state.
export function ProductView({ event, ready = true }: { event: ProductEvent; ready?: boolean }) {
  const { accepted } = useContext(AnalyticsContext);
  const seen = useRef('');
  const eventKey = JSON.stringify(event);
  useEffect(() => {
    if (!accepted) { seen.current = ''; return; }
    if (!ready || seen.current === eventKey) return;
    if (captureProductEvent(event)) seen.current = eventKey;
  }, [accepted, ready, eventKey, event]);
  return null;
}

export default function ProductAnalytics({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [enabled, setEnabled] = useState(false);
  const [consent, setConsent] = useState<Consent | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const seenPath = useRef('');
  const seenSession = useRef(false);
  const accepted = enabled && consent?.choice === 'accepted';

  useEffect(() => {
    const update = () => {
      const available = analyticsAvailable();
      setEnabled(available);
      setConsent(available ? readConsent() : null);
    };
    const onStorage = (e: StorageEvent) => { if (e.key === CONSENT_KEY || e.key === null) update(); };
    update();
    window.addEventListener(CONSENT_CHANGED, update);
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', update);
    return () => {
      window.removeEventListener(CONSENT_CHANGED, update);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', update);
    };
  }, []);

  useEffect(() => {
    if (!accepted) { seenPath.current = ''; seenSession.current = false; return; }
    if (seenPath.current !== pathname) {
      seenPath.current = pathname;
      captureGA4Page(pathname);
      const event = discoveryEvent(pathname);
      if (event) captureProductEvent(event);
    }
    // A valid session, not a fabricated signup conversion. Existing users may be counted.
    const authenticated = status === 'authenticated' && !!session?.userFirebaseId && !!session?.token;
    if (authenticated && !seenSession.current) {
      seenSession.current = true;
      captureProductEvent({ name: 'account_session_seen' });
    } else if (status === 'unauthenticated') {
      seenSession.current = false;
    }
  }, [accepted, pathname, session, status]);

  const pick = (choice: Consent['choice']) => {
    setConsent(chooseConsent(choice) ?? { choice: 'declined', expiresAt: Date.now() });
    setSettingsOpen(false);
  };
  // Footer covers public routes. Account/auth/special layouts get a small settings control
  // after a decision, so consent is as easy to withdraw as to give.
  const withoutFooter = pathname.startsWith('/dashboard') || pathname.startsWith('/portfolio') ||
    ['/login', '/login2', '/signup', '/reset-password'].includes(pathname) || pathname.startsWith('/deed/');
  const show = enabled && (!consent || settingsOpen);
  return (
    <AnalyticsContext.Provider value={{ enabled, accepted, open: () => { setSettingsOpen(true); } }}>
      {children}
      {show && (
        <section role='region' aria-label='Optional product analytics' className='fixed bottom-4 left-4 right-4 z-[1000] max-w-xl rounded-xl border border-medium-grey bg-white p-4 text-navy shadow-xl sm:left-auto sm:p-5'>
          <h2 className='text-base font-semibold'>Help improve Settley?</h2>
          <p className='mt-2 text-sm'>Optional analytics help us improve Settley. PostHog EU receives limited product events and processes the network IP to deliver requests. Google Analytics receives only public page categories and broad acquisition channels. Each uses a separate random browser identifier stored for up to 90 days, never account details or financial inputs. Rejecting stops future collection; past events remain subject to provider retention. Change your choice in Cookie Settings.</p>
          <div className='mt-4 flex flex-wrap gap-3'>
            <button type='button' onClick={() => pick('declined')} className='min-h-[44px] flex-1 rounded-md border border-navy px-3 text-sm font-medium'>Reject optional</button>
            <button type='button' onClick={() => pick('accepted')} className='min-h-[44px] flex-1 rounded-md border border-navy px-3 text-sm font-medium'>Allow analytics</button>
          </div>
        </section>
      )}
      {enabled && consent && !show && withoutFooter && (
        <AnalyticsPreferences className='fixed bottom-2 right-2 z-[100] rounded border border-medium-grey bg-white px-2 py-1 text-xs text-navy underline' />
      )}
    </AnalyticsContext.Provider>
  );
}
