import { redirect } from 'next/navigation';

// Consolidate the former mock portfolio into the actual account view.
export default function Page() {
  redirect('/dashboard');
}
