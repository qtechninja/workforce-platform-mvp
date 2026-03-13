const variants = {
  primary: 'badge-primary',
  success: 'badge-success',
  warning: 'badge-warning',
  danger: 'badge-danger',
  gray: 'badge bg-gray-100 text-gray-700',
};

const statusMap = {
  active: 'success',
  approved: 'success',
  confirmed: 'success',
  successful: 'success',
  completed: 'success',
  placed: 'success',
  qualified: 'primary',
  matched: 'primary',
  new: 'warning',
  pending: 'warning',
  reviewed: 'warning',
  closed: 'gray',
  withdrawn: 'danger',
  rejected: 'danger',
};

export default function Badge({ children, variant, status, className = '' }) {
  const resolvedVariant = variant || statusMap[status] || statusMap[children?.toLowerCase?.()] || 'gray';
  return (
    <span className={`${variants[resolvedVariant] || variants.gray} ${className}`}>
      {children}
    </span>
  );
}
