
import { redirect } from 'next/navigation';

/**
 * Legacy redirect to the new protected dashboard.
 */
export default function AdminPage() {
  redirect('/dashboard');
}
