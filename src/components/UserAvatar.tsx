import React from 'react';

interface UserAvatarProps {
  name?: string;
  role?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export default function UserAvatar({ 
  name = 'Anonymous', 
  role = 'user', 
  size = 'md', 
  className = '' 
}: UserAvatarProps) {
  // Extract initials
  const getInitials = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const initials = getInitials(name);
  const normalizedRole = role.toLowerCase();

  // Size Tailwind classes
  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-16 h-16 text-lg',
    xl: 'w-24 h-24 text-2xl'
  }[size];

  // Role gradient colors & animations
  let bgGradient = '';
  let ringStyle = '';
  let badgeStyle = '';
  let pulseBorder = '';

  if (normalizedRole === 'admin') {
    // Admin: Vibrant Crimson Rose to Gold
    bgGradient = 'bg-gradient-to-tr from-rose-600 via-orange-500 to-amber-400 text-white shadow-rose-500/30';
    ringStyle = 'border-2 border-rose-500 animate-pulse';
    pulseBorder = 'absolute inset-0 rounded-full border border-rose-400/50 animate-ping opacity-75';
    badgeStyle = '⭐';
  } else if (normalizedRole === 'manager') {
    // Manager: Royal Indigo to Violet Blue
    bgGradient = 'bg-gradient-to-tr from-indigo-600 via-purple-600 to-blue-500 text-white shadow-indigo-500/30';
    ringStyle = 'border border-indigo-400';
    pulseBorder = 'absolute -inset-0.5 rounded-full border border-indigo-500/30 animate-[spin_8s_linear_infinite] border-dashed';
    badgeStyle = '⚡';
  } else {
    // Standard user / developer: Teal to Emerald
    bgGradient = 'bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-400 text-white shadow-emerald-500/20';
    ringStyle = 'border border-emerald-400';
    pulseBorder = 'absolute inset-0 rounded-full bg-emerald-400/10 scale-105 animate-[pulse_3s_ease-in-out_infinite]';
    badgeStyle = '💻';
  }

  return (
    <div className={`relative shrink-0 select-none group ${className}`} id={`avatar-${name.replace(/\s+/g, '-').toLowerCase()}`}>
      {/* Animated outer ring effect */}
      <div className={pulseBorder} />

      {/* Main Avatar Bubble */}
      <div className={`
        ${sizeClasses} 
        ${bgGradient}
        ${ringStyle}
        rounded-full 
        flex 
        items-center 
        justify-center 
        font-bold 
        font-mono 
        tracking-wider 
        shadow-md 
        transition-all 
        duration-300 
        group-hover:scale-105 
        group-hover:rotate-3 
        relative 
        z-10
      `}>
        {initials}

        {/* Small active badge on corner for visual polish */}
        <span className={`
          absolute 
          -bottom-1 
          -right-1 
          bg-slate-900 
          rounded-full 
          flex 
          items-center 
          justify-center 
          border 
          border-white/20
          text-[9px] 
          ${size === 'xs' ? 'hidden' : 'w-4 h-4 p-0.5'}
        `}>
          {badgeStyle}
        </span>
      </div>
    </div>
  );
}
