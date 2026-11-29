'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Check, AlertCircle } from 'lucide-react';

export interface ValidationRule {
  validate: (value: string) => boolean;
  message: string;
}

export interface FormFieldAnimatedProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  validationRules?: ValidationRule[];
  onValidationChange?: (isValid: boolean, errors: string[]) => void;
}

const FormFieldAnimated = React.forwardRef<
  HTMLInputElement,
  FormFieldAnimatedProps
>(
  (
    {
      label,
      name,
      type = 'text',
      placeholder,
      validationRules = [],
      onValidationChange,
      className,
      onBlur,
      onFocus,
      onChange,
      value,
      disabled,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = React.useState(false);
    const [hasContent, setHasContent] = React.useState(!!value);
    const [errors, setErrors] = React.useState<string[]>([]);
    const [touched, setTouched] = React.useState(false);
    const [isValid, setIsValid] = React.useState(true);
    const containerRef = React.useRef<HTMLDivElement>(null);

    const shouldFloatLabel = isFocused || hasContent;

    // Handle validation
    const validateInput = React.useCallback(
      (inputValue: string) => {
        if (!inputValue.trim() && !touched) {
          setErrors([]);
          setIsValid(true);
          return;
        }

        const validationErrors: string[] = [];
        let valid = true;

        for (const rule of validationRules) {
          if (!rule.validate(inputValue)) {
            validationErrors.push(rule.message);
            valid = false;
          }
        }

        setErrors(validationErrors);
        setIsValid(valid);
        onValidationChange?.(valid, validationErrors);
      },
      [validationRules, touched, onValidationChange]
    );

    // Handle focus
    const handleFocus = React.useCallback(
      (e: React.FocusEvent<HTMLInputElement>) => {
        setIsFocused(true);
        onFocus?.(e);
      },
      [onFocus]
    );

    // Handle blur
    const handleBlur = React.useCallback(
      (e: React.FocusEvent<HTMLInputElement>) => {
        setIsFocused(false);
        setTouched(true);
        const inputValue = (e.target as HTMLInputElement).value;
        validateInput(inputValue);
        onBlur?.(e);
      },
      [validateInput, onBlur]
    );

    // Handle change
    const handleChange = React.useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value;
        setHasContent(!!inputValue);

        // Validate on change if already touched
        if (touched) {
          validateInput(inputValue);
        }

        onChange?.(e);
      },
      [validateInput, touched, onChange]
    );

    return (
      <div
        ref={containerRef}
        className={cn('relative w-full', className)}
      >
        {/* Animated container */}
        <div className="relative">
          {/* Label */}
          <label
            htmlFor={name}
            className={cn(
              'absolute left-3 origin-top-left transition-all duration-200 ease-in-out pointer-events-none',
              'text-sm font-medium text-foreground',
              shouldFloatLabel
                ? 'scale-75 -translate-y-6 text-primary'
                : 'translate-y-3.5 text-muted-foreground'
            )}
          >
            {label}
          </label>

          {/* Input field */}
          <input
            ref={ref}
            id={name}
            name={name}
            type={type}
            placeholder={placeholder}
            value={value}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            disabled={disabled}
            className={cn(
              'flex h-12 w-full rounded-md border bg-background px-3 py-2.5 text-sm transition-all duration-200 ease-in-out',
              'ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium',
              'placeholder:text-transparent',
              'focus-visible:outline-none',
              'disabled:cursor-not-allowed disabled:opacity-50',
              // Border color based on state
              isFocused && isValid
                ? 'border-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2'
                : touched && !isValid
                  ? 'border-destructive focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2'
                  : 'border-border hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2'
            )}
            {...props}
          />

          {/* Success checkmark */}
          {touched && isValid && hasContent && (
            <div
              className={cn(
                'absolute right-3 top-1/2 -translate-y-1/2',
                'transition-all duration-200 ease-in-out',
                'opacity-100 scale-100'
              )}
            >
              <Check className="h-5 w-5 text-green-500 stroke-[2.5]" />
            </div>
          )}

          {/* Error icon */}
          {touched && !isValid && errors.length > 0 && (
            <div
              className={cn(
                'absolute right-3 top-1/2 -translate-y-1/2',
                'transition-all duration-200 ease-in-out',
                'opacity-100 scale-100'
              )}
            >
              <AlertCircle className="h-5 w-5 text-destructive stroke-[2.5]" />
            </div>
          )}
        </div>

        {/* Error messages - animated slide in */}
        {touched && errors.length > 0 && (
          <div
            className={cn(
              'mt-2 space-y-1 transition-all duration-200 ease-in-out',
              'opacity-100 translate-y-0'
            )}
          >
            {errors.map((error, index) => (
              <div
                key={index}
                className={cn(
                  'text-xs font-medium text-destructive',
                  'transition-all duration-200 ease-in-out',
                  'opacity-100'
                )}
                style={{
                  transitionDelay: `${index * 50}ms`,
                }}
              >
                {error}
              </div>
            ))}
          </div>
        )}

        {/* Success message */}
        {touched && isValid && hasContent && errors.length === 0 && (
          <div
            className={cn(
              'mt-2 text-xs font-medium text-green-600 dark:text-green-500',
              'transition-all duration-200 ease-in-out',
              'opacity-100'
            )}
          >
            Looks good!
          </div>
        )}
      </div>
    );
  }
);

FormFieldAnimated.displayName = 'FormFieldAnimated';

export { FormFieldAnimated };
