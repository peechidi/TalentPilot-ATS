import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../store/authStore';
import { listCustomers } from '../services/atsService';

export default function CustomerSwitcher() {
  const profile = useAuthStore((state) => state.profile);
  const memberships = useAuthStore((state) => state.memberships);
  const activeCustomerId = useAuthStore((state) => state.activeCustomerId);
  const setActiveCustomerId = useAuthStore((state) => state.setActiveCustomerId);
  const { data: customers = [] } = useQuery({
    queryKey: ['customers'],
    queryFn: listCustomers,
    enabled: profile?.role === 'admin',
  });

  const options = profile?.role === 'admin'
    ? customers.map((customer) => ({ id: customer.id, company_name: customer.company_name }))
    : memberships.map((membership) => membership.customers).filter(Boolean);

  if (!options.length) return null;

  return (
    <select className="field max-w-56" value={activeCustomerId || ''} onChange={(event) => setActiveCustomerId(event.target.value)}>
      {options.map((customer) => (
        <option key={customer.id} value={customer.id}>{customer.company_name}</option>
      ))}
    </select>
  );
}
