import type { StayType } from '../types';

interface StayBadgeProps {
  stayType: StayType;
  usesBus: boolean;
  paddingClass?: string;
}

export function StayBadge({
  stayType,
  usesBus,
  paddingClass = 'px-gutter-md py-0.5',
}: StayBadgeProps) {
  if (stayType === 'Hosteller') {
    return (
      <span
        role="status"
        className={`inline-flex items-center gap-1 ${paddingClass} rounded-full bg-light-primary-container text-light-on-primary-container whitespace-nowrap shrink-0`}
      >
        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
          apartment
        </span>
        <span className="font-label text-label-md">Hosteller</span>
      </span>
    );
  }

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1 ${paddingClass} rounded-full bg-light-secondary-container text-light-on-secondary-container whitespace-nowrap shrink-0`}
    >
      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
        {usesBus ? 'directions_bus' : 'home'}
      </span>
      <span className="font-label text-label-md">
        {usesBus ? 'Day scholar · Bus' : 'Day scholar'}
      </span>
    </span>
  );
}
