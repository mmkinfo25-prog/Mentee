import { useEffect, useState } from 'react';

interface StudentAvatarProps {
  src: string;
  name: string;
  sizeClass: string;
  borderClass?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function StudentAvatar({
  src,
  name,
  sizeClass,
  borderClass = 'border border-light-outline-variant',
}: StudentAvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={name}
        className={`${sizeClass} rounded-full ${borderClass} bg-light-surface-container-high text-light-primary font-headline font-semibold text-body-md flex items-center justify-center shrink-0 select-none`}
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-full object-cover ${borderClass} shrink-0`}
    />
  );
}
