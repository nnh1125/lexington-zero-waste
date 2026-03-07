'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export type SelectOption = { value: string | number; label: string };

type SelectProps = {
  value: string | number;
  onChange: (value: string | number) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  id?: string;
};

export default function Select({
  value,
  onChange,
  options,
  placeholder = 'Select',
  className = '',
  disabled = false,
  id,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find((o) => String(o.value) === String(value));
  const displayValue = selectedOption?.label ?? placeholder;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        id={id}
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((o) => !o)}
        className="select-trigger w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 h-full min-h-[40px] text-left font-sans text-base bg-white text-[var(--ink)] border-2 border-[#CCCECF] shadow-[0_2px_6px_0_rgba(30,30,30,0.1)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:border-[var(--ink-400)] transition-colors"
      >
        <span className="truncate">{displayValue}</span>
        <ChevronDown
          className={`w-5 h-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div
          className="select-dropdown absolute z-50 mt-1 w-full min-w-[120px] max-h-[240px] overflow-y-auto rounded-lg bg-white border-2 border-[#CCCECF] shadow-[0_4px_12px_rgba(0,0,0,0.15)] py-1"
          role="listbox"
        >
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value);
            return (
              <button
                key={String(opt.value)}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2.5 text-left font-sans text-base cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[var(--primary)] text-white'
                    : 'text-[var(--ink)] hover:bg-[var(--ink-100)]'
                }`}
              >
                {isSelected && <Check className="w-4 h-4 shrink-0" />}
                <span className="truncate">{opt.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
