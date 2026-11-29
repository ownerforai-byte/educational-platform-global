/**
 * Usage Examples for ModalAnimated Component
 *
 * This file demonstrates various use cases for the ModalAnimated component.
 * All examples use proper TypeScript typing and follow the project's patterns.
 */

import { useState } from "react";
import { ModalAnimated, useModalAnimated } from "./modal-animated";

/**
 * Basic Example: Simple open/close modal
 */
export function BasicModalExample() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open Modal</button>

      <ModalAnimated
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Hello World"
      >
        <p>This is a simple modal with animated backdrop blur and content scale.</p>
        <button onClick={() => setIsOpen(false)} className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded">
          Close Modal
        </button>
      </ModalAnimated>
    </>
  );
}

/**
 * Example: Confirmation Dialog
 * Shows a confirmation modal that requires user action before closing.
 */
export function ConfirmationDialogExample() {
  const { isOpen, open, close } = useModalAnimated();
  const [confirmed, setConfirmed] = useState(false);

  const handleConfirm = () => {
    setConfirmed(true);
    close();
  };

  return (
    <>
      <button onClick={open}>Delete Item</button>

      <ModalAnimated
        isOpen={isOpen}
        onClose={close}
        title="Confirm Deletion"
        closeOnBackdropClick={false}
      >
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Are you sure you want to delete this item? This action cannot be undone.
          </p>

          <div className="flex gap-2 justify-end">
            <button
              onClick={close}
              className="px-4 py-2 rounded border border-border hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              className="px-4 py-2 rounded bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </button>
          </div>

          {confirmed && <p className="mt-4 text-green-600">Item deleted successfully!</p>}
        </div>
      </ModalAnimated>
    </>
  );
}

/**
 * Example: Form Modal
 * Modal containing a form with input fields.
 */
export function FormModalExample() {
  const { isOpen, open, close } = useModalAnimated();
  const [formData, setFormData] = useState({ name: "", email: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
    close();
  };

  return (
    <>
      <button onClick={open}>Open Settings</button>

      <ModalAnimated
        isOpen={isOpen}
        onClose={close}
        title="User Settings"
        className="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-input rounded-md"
              placeholder="Enter your name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-input rounded-md"
              placeholder="Enter your email"
            />
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <button
              type="button"
              onClick={close}
              className="px-4 py-2 rounded border border-border hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Save Changes
            </button>
          </div>
        </form>
      </ModalAnimated>
    </>
  );
}

/**
 * Example: Multiple Modals
 * Shows how to manage multiple modals independently.
 */
export function MultipleModalsExample() {
  const modal1 = useModalAnimated();
  const modal2 = useModalAnimated();

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button onClick={modal1.open} className="px-4 py-2 rounded bg-primary text-primary-foreground">
          Open Modal 1
        </button>
        <button onClick={modal2.open} className="px-4 py-2 rounded bg-secondary text-secondary-foreground">
          Open Modal 2
        </button>
      </div>

      <ModalAnimated
        isOpen={modal1.isOpen}
        onClose={modal1.close}
        title="Modal 1"
      >
        <p>This is the first modal.</p>
        <button
          onClick={modal2.open}
          className="mt-4 px-4 py-2 rounded bg-secondary text-secondary-foreground"
        >
          Open Modal 2 from here
        </button>
      </ModalAnimated>

      <ModalAnimated
        isOpen={modal2.isOpen}
        onClose={modal2.close}
        title="Modal 2"
        className="max-w-sm"
      >
        <p>This is the second modal.</p>
        <p className="text-sm text-muted-foreground mt-2">
          You can open multiple modals and control them independently.
        </p>
      </ModalAnimated>
    </div>
  );
}

/**
 * Example: Custom Styling
 * Shows how to customize the modal appearance with custom className and backdropBlur.
 */
export function CustomStyledModalExample() {
  const { isOpen, open, close } = useModalAnimated();

  return (
    <>
      <button onClick={open}>Open Styled Modal</button>

      <ModalAnimated
        isOpen={isOpen}
        onClose={close}
        title="Custom Styled Modal"
        backdropBlur={12}
        zIndex={100}
        className="max-w-2xl bg-gradient-to-br from-background to-muted/50"
      >
        <div className="space-y-4">
          <p className="text-lg">
            This modal has custom styling with:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            <li>Stronger blur effect (12px instead of 8px)</li>
            <li>Higher z-index (100)</li>
            <li>Gradient background</li>
            <li>Wider max-width (max-w-2xl)</li>
          </ul>

          <button
            onClick={close}
            className="mt-4 px-6 py-2 rounded bg-primary text-primary-foreground hover:bg-primary/90 w-full"
          >
            Close
          </button>
        </div>
      </ModalAnimated>
    </>
  );
}

/**
 * Example: No Close Button
 * Modal without the default close button.
 */
export function NoCloseButtonExample() {
  const { isOpen, open, close } = useModalAnimated();

  return (
    <>
      <button onClick={open}>Open No-Close Modal</button>

      <ModalAnimated
        isOpen={isOpen}
        onClose={close}
        title="Survey"
        showCloseButton={false}
        closeOnBackdropClick={false}
      >
        <div className="space-y-4">
          <p>Please complete this survey to continue:</p>

          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input type="radio" name="feedback" value="good" />
              <span>Good</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="feedback" value="ok" />
              <span>Okay</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="feedback" value="bad" />
              <span>Needs Improvement</span>
            </label>
          </div>

          <button
            onClick={close}
            className="w-full px-4 py-2 rounded bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Submit
          </button>
        </div>
      </ModalAnimated>
    </>
  );
}

/**
 * Example: Alert Modal
 * Simple alert-style modal that only displays information.
 */
export function AlertModalExample() {
  const { isOpen, open, close } = useModalAnimated();

  return (
    <>
      <button onClick={open}>Show Alert</button>

      <ModalAnimated
        isOpen={isOpen}
        onClose={close}
        title="Alert"
      >
        <div className="space-y-4">
          <p>
            Your changes have been saved successfully!
          </p>

          <button
            onClick={close}
            className="w-full px-4 py-2 rounded bg-primary text-primary-foreground hover:bg-primary/90"
          >
            OK
          </button>
        </div>
      </ModalAnimated>
    </>
  );
}

/**
 * Example: Staggered Animations in Modal Content
 * Shows list items with staggered animation inside modal.
 */
export function StaggeredContentExample() {
  const { isOpen, open, close } = useModalAnimated();
  const items = ["First item", "Second item", "Third item"];

  return (
    <>
      <button onClick={open}>Show List</button>

      <ModalAnimated
        isOpen={isOpen}
        onClose={close}
        title="Items List"
      >
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li
              key={index}
              className="p-3 bg-muted rounded animate-ornate-in"
              style={{
                animationDelay: `${index * 100}ms`,
              }}
            >
              {item}
            </li>
          ))}
        </ul>
      </ModalAnimated>
    </>
  );
}
