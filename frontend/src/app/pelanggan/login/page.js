import { redirect } from 'next/navigation';

export default function PelangganLoginRedirect() {
  redirect('/?login=true');
}
