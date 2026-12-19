import React from 'react';
import { render, screen } from '@testing-library/react';
import { ProgressBar, ProgressBarSegmented } from '@/components/common/feedback/progress-bar';

describe('ProgressBar', () => {
  it('renders a progress bar with correct role', () => {
    render(<ProgressBar progress={50} />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toBeInTheDocument();
  });

  it('sets correct aria-valuenow attribute', () => {
    render(<ProgressBar progress={75} />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '75');
  });

  it('clamps progress between 0 and 100', () => {
    const { rerender } = render(<ProgressBar progress={150} />);
    let progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '100');

    rerender(<ProgressBar progress={-50} />);
    progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '0');
  });

  it('sets aria-valuemin and aria-valuemax', () => {
    render(<ProgressBar progress={50} />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuemin', '0');
    expect(progressBar).toHaveAttribute('aria-valuemax', '100');
  });

  it('renders with default aria label', () => {
    render(<ProgressBar progress={50} />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-label', 'Progress indicator');
  });

  it('renders with custom aria label', () => {
    render(<ProgressBar progress={50} ariaLabel="Upload progress" />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-label', 'Upload progress');
  });

  it('shows percentage label when showLabel is true', () => {
    render(<ProgressBar progress={50} showLabel={true} />);
    expect(screen.getByText('50%')).toBeInTheDocument();
  });

  it('rounds percentage label correctly', () => {
    render(<ProgressBar progress={33.7} showLabel={true} />);
    expect(screen.getByText('34%')).toBeInTheDocument();
  });

  it('shows custom label when provided', () => {
    render(<ProgressBar progress={50} showLabel={true} label="Uploading..." />);
    expect(screen.getByText('Uploading...')).toBeInTheDocument();
  });

  it('applies correct color class', () => {
    const { container } = render(<ProgressBar progress={50} color="success" />);
    const fill = container.querySelector('.bg-emerald-500');
    expect(fill).toBeInTheDocument();
  });

  it('applies primary color by default', () => {
    const { container } = render(<ProgressBar progress={50} />);
    const fill = container.querySelector('.bg-primary');
    expect(fill).toBeInTheDocument();
  });

  it('renders with custom height', () => {
    const { container } = render(<ProgressBar progress={50} height="2rem" />);
    const fill = container.querySelector('.bg-primary') as HTMLElement;
    expect(fill.style.height).toBe('2rem');
  });

  it('renders with custom border radius', () => {
    const { container } = render(<ProgressBar progress={50} borderRadius="1rem" />);
    const bar = container.querySelector('[role="progressbar"]') as HTMLElement;
    expect(bar.style.borderRadius).toBe('1rem');
  });

  it('applies custom className to container', () => {
    const { container } = render(
      <ProgressBar progress={50} className="custom-progress-class" />
    );
    const wrapper = container.firstChild;
    expect(wrapper).toHaveClass('custom-progress-class');
  });

  it('sets correct width based on progress', () => {
    const { container } = render(<ProgressBar progress={75} />);
    const fill = container.querySelector('.bg-primary');
    expect(fill).toHaveStyle('width: 75%');
  });

  it('animates with correct transition duration', () => {
    const { container } = render(<ProgressBar progress={50} transitionDuration={300} />);
    const fill = container.querySelector('.bg-primary') as HTMLElement;
    expect(fill.style.transition).toBe('width 300ms cubic-bezier(0.4, 0, 0.2, 1)');
  });

  it('handles different color options', () => {
    const colors = ['primary', 'secondary', 'success', 'warning', 'destructive', 'accent'] as const;
    
    colors.forEach(color => {
      const { container, unmount } = render(<ProgressBar progress={50} color={color} />);
      const bar = container.querySelector('[role="progressbar"]');
      expect(bar).toBeInTheDocument();
      unmount();
    });
  });

  it('renders label inside by default when labelPosition is not specified', () => {
    const { container } = render(
      <ProgressBar progress={50} showLabel={true} label="50%" />
    );
    const label = screen.getByText('50%');
    expect(label).toHaveStyle('position: absolute');
  });

  it('renders label outside when labelPosition is set to outside', () => {
    const { container } = render(
      <ProgressBar progress={50} showLabel={true} labelPosition="outside" ariaLabel="Test" />
    );
    const labels = screen.getAllByText(/Test|50%/);
    expect(labels.length).toBeGreaterThan(0);
  });

  it('renders with 0% progress', () => {
    render(<ProgressBar progress={0} showLabel={true} />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('renders with 100% progress', () => {
    render(<ProgressBar progress={100} showLabel={true} />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByText('100%')).toBeInTheDocument();
  });
});

describe('ProgressBarSegmented', () => {
  it('renders a segmented progress bar', () => {
    render(
      <ProgressBarSegmented
        segments={[
          { value: 30, label: 'Complete' },
          { value: 50, label: 'In Progress' },
          { value: 20, label: 'Not Started' },
        ]}
      />
    );
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toBeInTheDocument();
  });

  it('calculates total progress correctly', () => {
    render(
      <ProgressBarSegmented
        segments={[
          { value: 30 },
          { value: 50 },
          { value: 20 },
        ]}
      />
    );
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '100');
  });

  it('clamps total progress to 100', () => {
    render(
      <ProgressBarSegmented
        segments={[
          { value: 60 },
          { value: 60 },
        ]}
      />
    );
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '100');
  });

  it('renders with correct number of segments', () => {
    const { container } = render(
      <ProgressBarSegmented
        segments={[
          { value: 25 },
          { value: 25 },
          { value: 25 },
          { value: 25 },
        ]}
      />
    );
    const segments = container.querySelectorAll('[role="progressbar"] > div');
    expect(segments).toHaveLength(4);
  });

  it('applies correct color to each segment', () => {
    const { container } = render(
      <ProgressBarSegmented
        segments={[
          { value: 30, color: 'primary' },
          { value: 40, color: 'success' },
          { value: 30, color: 'warning' },
        ]}
      />
    );
    const segments = container.querySelectorAll('[role="progressbar"] > div');
    expect(segments[0]).toHaveClass('bg-primary');
    expect(segments[1]).toHaveClass('bg-emerald-500');
    expect(segments[2]).toHaveClass('bg-amber-500');
  });

  it('shows label when showLabel is true', () => {
    render(
      <ProgressBarSegmented
        segments={[
          { value: 50 },
          { value: 50 },
        ]}
        showLabel={true}
        ariaLabel="Tasks completed"
      />
    );
    expect(screen.getByText('Tasks completed')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('renders with custom height', () => {
    const { container } = render(
      <ProgressBarSegmented
        segments={[
          { value: 50 },
          { value: 50 },
        ]}
        height="1.5rem"
      />
    );
    const segments = container.querySelectorAll('[role="progressbar"] > div');
    segments.forEach(segment => {
      expect((segment as HTMLElement).style.height).toBe('1.5rem');
    });
  });

  it('applies custom className', () => {
    const { container } = render(
      <ProgressBarSegmented
        segments={[
          { value: 50 },
          { value: 50 },
        ]}
        className="custom-segmented-class"
      />
    );
    const wrapper = container.firstChild;
    expect(wrapper).toHaveClass('custom-segmented-class');
  });

  it('applies correct border radius to end segments', () => {
    const { container } = render(
      <ProgressBarSegmented
        segments={[
          { value: 30 },
          { value: 40 },
          { value: 30 },
        ]}
        borderRadius="0.5rem"
      />
    );
    const segments = container.querySelectorAll('[role="progressbar"] > div');
    // First segment should have left border radius
    expect((segments[0] as HTMLElement).style.borderRadius).toBe('0.5rem 0px 0px 0.5rem');
    // Last segment should have right border radius
    expect((segments[2] as HTMLElement).style.borderRadius).toBe('0px 0.5rem 0.5rem 0px');
    // Middle segment should have no border radius
    expect((segments[1] as HTMLElement).style.borderRadius).toBe('0px');
  });

  it('shows label outside when labelPosition is outside', () => {
    const { container } = render(
      <ProgressBarSegmented
        segments={[
          { value: 50 },
          { value: 50 },
        ]}
        showLabel={true}
        labelPosition="outside"
        ariaLabel="Completion"
      />
    );
    expect(screen.getByText('Completion')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('renders empty segments array', () => {
    render(
      <ProgressBarSegmented segments={[]} />
    );
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '0');
  });

  it('applies label title to segments', () => {
    const { container } = render(
      <ProgressBarSegmented
        segments={[
          { value: 30, label: 'Complete' },
          { value: 70, label: 'In Progress' },
        ]}
      />
    );
    const segments = container.querySelectorAll('[role="progressbar"] > div');
    expect(segments[0]).toHaveAttribute('title', 'Complete');
    expect(segments[1]).toHaveAttribute('title', 'In Progress');
  });

  it('defaults to primary color for segments without color', () => {
    const { container } = render(
      <ProgressBarSegmented
        segments={[
          { value: 50 },
          { value: 50, color: 'success' },
        ]}
      />
    );
    const segments = container.querySelectorAll('[role="progressbar"] > div');
    expect(segments[0]).toHaveClass('bg-primary');
    expect(segments[1]).toHaveClass('bg-emerald-500');
  });
});
