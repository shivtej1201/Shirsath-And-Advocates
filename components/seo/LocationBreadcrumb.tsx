import { Breadcrumb } from '@/components/common/Breadcrumb';

interface LocationBreadcrumbItem {
  label: string;
  href?: string;
}

interface LocationBreadcrumbProps {
  ariaLabel: string;
  items: LocationBreadcrumbItem[];
}

export function LocationBreadcrumb({ ariaLabel, items }: LocationBreadcrumbProps) {
  return <Breadcrumb ariaLabel={ariaLabel} items={items} />;
}
