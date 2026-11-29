import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FormFieldAnimated, ValidationRule } from '@/components/common/forms';

describe('FormFieldAnimated', () => {
  describe('Floating Label Animation', () => {
    it('should render label in initial position', () => {
      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          placeholder="Enter your email"
        />
      );

      const label = screen.getByText('Email');
      expect(label).toBeInTheDocument();
      expect(label).toHaveClass('translate-y-3.5');
    });

    it('should float label up on focus', async () => {
      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          placeholder="Enter your email"
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;
      const label = screen.getByText('Email');

      fireEvent.focus(input);

      expect(label).toHaveClass('-translate-y-6');
      expect(label).toHaveClass('scale-75');
      expect(label).toHaveClass('text-primary');
    });

    it('should float label up when input has content', async () => {
      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          placeholder="Enter your email"
          defaultValue=""
          onChange={() => {}}
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;
      const label = screen.getByText('Email');

      // Start without content - label should not float
      expect(label).toHaveClass('translate-y-3.5');

      // Simulate typing
      fireEvent.change(input, { target: { value: 'test@example.com' } });

      // After typing, label should float
      await waitFor(() => {
        expect(label).toHaveClass('-translate-y-6');
      });
    });

    it('should keep label floating when blurred with content', async () => {
      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          placeholder="Enter your email"
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;
      const label = screen.getByText('Email');

      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: 'test@example.com' } });
      fireEvent.blur(input);

      expect(label).toHaveClass('-translate-y-6');
      expect(label).toHaveClass('scale-75');
    });

    it('should return label to original position on blur without content', async () => {
      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          placeholder="Enter your email"
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;
      const label = screen.getByText('Email');

      fireEvent.focus(input);
      fireEvent.blur(input);

      await waitFor(() => {
        expect(label).toHaveClass('translate-y-3.5');
      });
    });
  });

  describe('Real-time Validation', () => {
    it('should validate on blur with validation rules', async () => {
      const emailRule: ValidationRule = {
        validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: 'Please enter a valid email',
      };

      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          validationRules={[emailRule]}
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;

      // Type invalid email
      fireEvent.change(input, { target: { value: 'invalid' } });
      fireEvent.blur(input);

      // Error should appear
      await waitFor(() => {
        expect(screen.getByText('Please enter a valid email')).toBeInTheDocument();
      });
    });

    it('should not show validation error before blur (untouched state)', async () => {
      const emailRule: ValidationRule = {
        validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: 'Please enter a valid email',
      };

      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          validationRules={[emailRule]}
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;

      // Type invalid email but don't blur
      fireEvent.change(input, { target: { value: 'invalid' } });

      // Error should NOT appear
      expect(screen.queryByText('Please enter a valid email')).not.toBeInTheDocument();
    });

    it('should validate on change after field has been touched', async () => {
      const emailRule: ValidationRule = {
        validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: 'Please enter a valid email',
      };

      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          validationRules={[emailRule]}
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;

      // Blur to mark as touched
      fireEvent.blur(input);

      // Now type invalid email
      fireEvent.change(input, { target: { value: 'invalid' } });

      // Error should appear immediately (after touch)
      await waitFor(() => {
        expect(screen.getByText('Please enter a valid email')).toBeInTheDocument();
      });
    });

    it('should display multiple validation errors', async () => {
      const rules: ValidationRule[] = [
        {
          validate: (value) => value.length >= 8,
          message: 'Password must be at least 8 characters',
        },
        {
          validate: (value) => /[A-Z]/.test(value),
          message: 'Password must contain an uppercase letter',
        },
      ];

      render(
        <FormFieldAnimated
          label="Password"
          name="password"
          type="password"
          validationRules={rules}
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;

      fireEvent.change(input, { target: { value: 'short' } });
      fireEvent.blur(input);

      await waitFor(() => {
        expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument();
        expect(screen.getByText('Password must contain an uppercase letter')).toBeInTheDocument();
      });
    });

    it('should call onValidationChange callback with correct state', async () => {
      const onValidationChange = vi.fn();
      const emailRule: ValidationRule = {
        validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: 'Please enter a valid email',
      };

      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          validationRules={[emailRule]}
          onValidationChange={onValidationChange}
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;

      // Invalid email
      fireEvent.change(input, { target: { value: 'invalid' } });
      fireEvent.blur(input);

      await waitFor(() => {
        expect(onValidationChange).toHaveBeenCalledWith(false, ['Please enter a valid email']);
      });

      // Valid email
      fireEvent.change(input, { target: { value: 'test@example.com' } });
      fireEvent.blur(input);

      await waitFor(() => {
        expect(onValidationChange).toHaveBeenCalledWith(true, []);
      });
    });
  });

  describe('Success State', () => {
    it('should show green checkmark on valid input after blur', async () => {
      const emailRule: ValidationRule = {
        validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: 'Please enter a valid email',
      };

      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          validationRules={[emailRule]}
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;

      fireEvent.change(input, { target: { value: 'test@example.com' } });
      fireEvent.blur(input);

      await waitFor(() => {
        const checkmark = document.querySelector('.lucide-check');
        expect(checkmark).toHaveClass('text-green-500');
      });
    });

    it('should display success message on valid input', async () => {
      const emailRule: ValidationRule = {
        validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: 'Please enter a valid email',
      };

      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          validationRules={[emailRule]}
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;

      fireEvent.change(input, { target: { value: 'test@example.com' } });
      fireEvent.blur(input);

      await waitFor(() => {
        expect(screen.getByText('Looks good!')).toBeInTheDocument();
      });
    });

    it('should not show success state without content', async () => {
      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;

      fireEvent.blur(input);

      await waitFor(() => {
        expect(screen.queryByText('Looks good!')).not.toBeInTheDocument();
      });
    });
  });

  describe('Border Color Transitions', () => {
    it('should have primary border on focus', async () => {
      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;

      fireEvent.focus(input);

      expect(input).toHaveClass('border-primary');
    });

    it('should have destructive border on invalid input after blur', async () => {
      const emailRule: ValidationRule = {
        validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: 'Please enter a valid email',
      };

      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          validationRules={[emailRule]}
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;

      fireEvent.change(input, { target: { value: 'invalid' } });
      fireEvent.blur(input);

      await waitFor(() => {
        expect(input).toHaveClass('border-destructive');
      });
    });

    it('should revert to primary border when fixed after invalid', async () => {
      const emailRule: ValidationRule = {
        validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: 'Please enter a valid email',
      };

      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          validationRules={[emailRule]}
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;

      // Make invalid
      fireEvent.change(input, { target: { value: 'invalid' } });
      fireEvent.blur(input);

      await waitFor(() => {
        expect(input).toHaveClass('border-destructive');
      });

      // Fix it
      fireEvent.change(input, { target: { value: 'test@example.com' } });

      await waitFor(() => {
        expect(input).not.toHaveClass('border-destructive');
      });
    });
  });

  describe('Responsive and Accessibility', () => {
    it('should have proper id and label association', () => {
      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
        />
      );

      const label = screen.getByText('Email');
      expect(label).toHaveAttribute('for', 'email');

      const input = screen.getByDisplayValue('') as HTMLInputElement;
      expect(input).toHaveAttribute('id', 'email');
    });

    it('should respect disabled state', () => {
      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          disabled
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;
      expect(input).toBeDisabled();
      expect(input).toHaveClass('disabled:opacity-50');
    });

    it('should support all input types', () => {
      const { rerender } = render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
        />
      );

      let input = screen.getByDisplayValue('') as HTMLInputElement;
      expect(input.type).toBe('email');

      rerender(
        <FormFieldAnimated
          label="Password"
          name="password"
          type="password"
        />
      );

      input = screen.getByDisplayValue('') as HTMLInputElement;
      expect(input.type).toBe('password');
    });

    it('should handle placeholder correctly', () => {
      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          placeholder="user@example.com"
        />
      );

      const input = screen.getByPlaceholderText('user@example.com');
      expect(input).toBeInTheDocument();
    });
  });

  describe('Smooth Transitions', () => {
    it('should have transition classes for smooth animations', () => {
      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
        />
      );

      const label = screen.getByText('Email');
      expect(label).toHaveClass('transition-all', 'duration-200', 'ease-in-out');

      const input = screen.getByDisplayValue('') as HTMLInputElement;
      expect(input).toHaveClass('transition-all', 'duration-200', 'ease-in-out');
    });
  });

  describe('Integration with forms', () => {
    it('should work in a form context', () => {
      const handleSubmit = vi.fn((e) => e.preventDefault());

      render(
        <form onSubmit={handleSubmit}>
          <FormFieldAnimated
            label="Email"
            name="email"
            type="email"
            placeholder="Enter your email"
          />
          <button type="submit">Submit</button>
        </form>
      );

      const submitButton = screen.getByText('Submit');
      expect(submitButton).toBeInTheDocument();

      fireEvent.click(submitButton);
      expect(handleSubmit).toHaveBeenCalled();
    });

    it('should pass through standard HTML input attributes', () => {
      render(
        <FormFieldAnimated
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-describedby="email-help"
        />
      );

      const input = screen.getByDisplayValue('') as HTMLInputElement;
      expect(input).toHaveAttribute('autoComplete', 'email');
      expect(input).toHaveAttribute('required');
      expect(input).toHaveAttribute('aria-describedby', 'email-help');
    });
  });
});
