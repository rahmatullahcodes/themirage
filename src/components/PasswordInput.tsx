'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

export interface PasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  showLeftLock?: boolean;
  inputClassName?: string;
}

export default function PasswordInput({
  showLeftLock = false,
  inputClassName,
  className = '',
  ...rest
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  const defaultInputStyle = showLeftLock
    ? 'w-full pl-10 pr-11 py-2.5 bg-[#161620] border border-[#2b2b3a] rounded-xl text-sm text-white focus:outline-none focus:border-[#d4af37]'
    : 'w-full pl-3.5 pr-10 py-2.5 bg-[#161622] border border-[#29293a] rounded-xl text-white focus:outline-none focus:border-[#d4af37]';

  return (
    <div className={`relative ${className}`}>
      {showLeftLock && (
        <Lock className="w-4 h-4 text-[#606072] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      )}
      <input
        {...rest}
        type={visible ? 'text' : 'password'}
        className={inputClassName ? `${inputClassName} pr-10` : defaultInputStyle}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7c7c90] hover:text-[#f5d77f] transition-colors p-0.5"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}
