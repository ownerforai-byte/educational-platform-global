/**
 * Example usage of FormFieldAnimated component
 * Shows various use cases and validation patterns
 */

import { useState } from 'react';
import { FormFieldAnimated, type ValidationRule } from './form-field-animated';

// Example 1: Basic email validation
const emailValidationRules: ValidationRule[] = [
  {
    validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    message: 'Please enter a valid email address',
  },
];

// Example 2: Password validation with multiple rules
const passwordValidationRules: ValidationRule[] = [
  {
    validate: (value) => value.length >= 8,
    message: 'Password must be at least 8 characters long',
  },
  {
    validate: (value) => /[A-Z]/.test(value),
    message: 'Password must contain at least one uppercase letter',
  },
  {
    validate: (value) => /[a-z]/.test(value),
    message: 'Password must contain at least one lowercase letter',
  },
  {
    validate: (value) => /[0-9]/.test(value),
    message: 'Password must contain at least one number',
  },
  {
    validate: (value) => /[!@#$%^&*]/.test(value),
    message: 'Password must contain at least one special character (!@#$%^&*)',
  },
];

// Example 3: Username validation
const usernameValidationRules: ValidationRule[] = [
  {
    validate: (value) => value.length >= 3,
    message: 'Username must be at least 3 characters',
  },
  {
    validate: (value) => /^[a-zA-Z0-9_-]+$/.test(value),
    message: 'Username can only contain letters, numbers, underscores, and hyphens',
  },
];

// Example 4: Phone number validation
const phoneValidationRules: ValidationRule[] = [
  {
    validate: (value) => /^(\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/.test(value),
    message: 'Please enter a valid phone number',
  },
];

export function FormFieldAnimatedExample() {
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    password: '',
    phone: '',
  });

  const [validationStatus, setValidationStatus] = useState<
    Record<string, { isValid: boolean; errors: string[] }>
  >({
    email: { isValid: false, errors: [] },
    username: { isValid: false, errors: [] },
    password: { isValid: false, errors: [] },
    phone: { isValid: false, errors: [] },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleValidationChange = (
    field: string,
    isValid: boolean,
    errors: string[]
  ) => {
    setValidationStatus((prev) => ({
      ...prev,
      [field]: { isValid, errors },
    }));
  };

  const isFormValid = Object.values(validationStatus).every(
    (status) => status.isValid
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted with data:', formData);
  };

  return (
    <div className="max-w-md mx-auto space-y-6 p-6">
      <h1 className="text-2xl font-bold">Animated Form Field Examples</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email field */}
        <FormFieldAnimated
          label="Email Address"
          name="email"
          type="email"
          placeholder="user@example.com"
          value={formData.email}
          onChange={handleInputChange}
          validationRules={emailValidationRules}
          onValidationChange={(isValid, errors) =>
            handleValidationChange('email', isValid, errors)
          }
        />

        {/* Username field */}
        <FormFieldAnimated
          label="Username"
          name="username"
          type="text"
          placeholder="johndoe"
          value={formData.username}
          onChange={handleInputChange}
          validationRules={usernameValidationRules}
          onValidationChange={(isValid, errors) =>
            handleValidationChange('username', isValid, errors)
          }
        />

        {/* Password field */}
        <FormFieldAnimated
          label="Password"
          name="password"
          type="password"
          placeholder="Enter a strong password"
          value={formData.password}
          onChange={handleInputChange}
          validationRules={passwordValidationRules}
          onValidationChange={(isValid, errors) =>
            handleValidationChange('password', isValid, errors)
          }
        />

        {/* Phone field */}
        <FormFieldAnimated
          label="Phone Number"
          name="phone"
          type="tel"
          placeholder="(555) 123-4567"
          value={formData.phone}
          onChange={handleInputChange}
          validationRules={phoneValidationRules}
          onValidationChange={(isValid, errors) =>
            handleValidationChange('phone', isValid, errors)
          }
        />

        {/* Submit button */}
        <button
          type="submit"
          disabled={!isFormValid}
          className="w-full px-4 py-2 mt-4 bg-primary text-primary-foreground rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors"
        >
          Submit
        </button>
      </form>

      {/* Validation status display */}
      <div className="mt-6 p-4 bg-muted rounded-md">
        <h2 className="font-semibold mb-2">Validation Status:</h2>
        <div className="space-y-1 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-20">Email:</span>
            <span
              className={
                validationStatus.email.isValid
                  ? 'text-green-600'
                  : 'text-muted-foreground'
              }
            >
              {validationStatus.email.isValid ? '✓ Valid' : '○ Pending'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-20">Username:</span>
            <span
              className={
                validationStatus.username.isValid
                  ? 'text-green-600'
                  : 'text-muted-foreground'
              }
            >
              {validationStatus.username.isValid ? '✓ Valid' : '○ Pending'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-20">Password:</span>
            <span
              className={
                validationStatus.password.isValid
                  ? 'text-green-600'
                  : 'text-muted-foreground'
              }
            >
              {validationStatus.password.isValid ? '✓ Valid' : '○ Pending'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-20">Phone:</span>
            <span
              className={
                validationStatus.phone.isValid
                  ? 'text-green-600'
                  : 'text-muted-foreground'
              }
            >
              {validationStatus.phone.isValid ? '✓ Valid' : '○ Pending'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
