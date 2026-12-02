'use client';

import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

export type CustomDropdownOption = {
  value: string;
  label: string;
};

type CustomDropdownSelectProps = {
  ariaLabel: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  onOpen?: () => void;
  options: CustomDropdownOption[];
  placeholder: string;
  value: string;
};

export default function CustomDropdownSelect({
  ariaLabel,
  disabled = false,
  onChange,
  onOpen,
  options,
  placeholder,
  value,
}: CustomDropdownSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const listboxId = `dropdown-${useId()}`;
  const selectedOption = options.find((option) => option.value === value);

  useEffect(() => {
    if (isOpen && menuRef.current) {
      menuRef.current.scrollTop = 0;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !dropdownRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen]);

  const toggleDropdown = () => {
    if (disabled) return;

    if (!isOpen) {
      onOpen?.();
    }

    setIsOpen((open) => !open);
  };

  const focusOption = (index: number) => {
    optionRefs.current[index]?.focus();
  };

  return (
    <div
      className="custom-select-wrap"
      ref={dropdownRef}
      onBlur={(event) => {
        const nextTarget = event.relatedTarget;
        if (!(nextTarget instanceof Node) || !dropdownRef.current?.contains(nextTarget)) {
          setIsOpen(false);
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="custom-select-btn nominate-input-field"
        aria-label={`${ariaLabel}: ${selectedOption?.label ?? placeholder}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen && !disabled}
        aria-controls={listboxId}
        disabled={disabled}
        onClick={toggleDropdown}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setIsOpen(false);
          } else if (event.key === 'ArrowDown' && !isOpen && !disabled) {
            event.preventDefault();
            onOpen?.();
            setIsOpen(true);
            window.requestAnimationFrame(() => focusOption(0));
          } else if (event.key === 'ArrowDown' && isOpen) {
            event.preventDefault();
            focusOption(0);
          } else if (event.key === 'ArrowUp' && isOpen) {
            event.preventDefault();
            focusOption(options.length - 1);
          }
        }}
      >
        <span>{selectedOption?.label ?? placeholder}</span>
        <span className="custom-select-arrow" aria-hidden="true">
          <ChevronDown size={16} />
        </span>
      </button>

      {isOpen && !disabled && (
        <div
          ref={menuRef}
          className="custom-select-menu"
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
        >
          {options.length ? (
            options.map((option, index) => (
              <button
                key={option.value}
                ref={(element) => {
                  optionRefs.current[index] = element;
                }}
                type="button"
                className="custom-select-option"
                role="option"
                aria-selected={option.value === value}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    focusOption(Math.min(index + 1, options.length - 1));
                  } else if (event.key === 'ArrowUp') {
                    event.preventDefault();
                    focusOption(Math.max(index - 1, 0));
                  } else if (event.key === 'Home') {
                    event.preventDefault();
                    focusOption(0);
                  } else if (event.key === 'End') {
                    event.preventDefault();
                    focusOption(options.length - 1);
                  } else if (event.key === 'Escape') {
                    event.stopPropagation();
                    setIsOpen(false);
                    buttonRef.current?.focus();
                  }
                }}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                  buttonRef.current?.focus();
                }}
              >
                {option.label}
              </button>
            ))
          ) : (
            <div className="custom-select-empty" role="status">
              {placeholder}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
