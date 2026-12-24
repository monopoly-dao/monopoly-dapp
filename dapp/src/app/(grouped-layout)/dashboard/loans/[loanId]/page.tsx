import { redirect } from 'next/navigation';

// The previous loan-detail route was backed entirely by fictional loan data.
export default function Page() {
  redirect('/dashboard#vault');
}
