'use client';

import React, { useState, useEffect } from 'react';
import { SkeletonScreen, SkeletonLoader } from './skeleton-screen';
import { ProgressBar, ProgressBarSegmented } from './progress-bar';

/**
 * Demo component showing how to use skeleton screens and progress bars
 * This demonstrates real-world usage patterns
 */
export function FeedbackComponentsDemo() {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [taskProgress, setTaskProgress] = useState({
    completed: 0,
    inProgress: 0,
    pending: 100,
  });

  // Simulate file upload progress
  useEffect(() => {
    if (uploadProgress >= 100) return;
    const timer = setInterval(() => {
      setUploadProgress(prev => Math.min(prev + Math.random() * 15, 100));
    }, 500);
    return () => clearInterval(timer);
  }, [uploadProgress]);

  // Simulate task progress
  useEffect(() => {
    const timer = setInterval(() => {
      setTaskProgress(prev => ({
        completed: Math.min(prev.completed + 5, 100),
        inProgress: Math.max(prev.inProgress - 2, 0),
        pending: Math.max(prev.pending - 3, 0),
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-12 p-8">
      <section>
        <h2 className="text-2xl font-bold mb-6">Skeleton Screens</h2>
        
        <div className="space-y-8">
          {/* Individual Skeleton Examples */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Individual Shapes</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Line Skeleton:</p>
                <SkeletonScreen shape="line" width="100%" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Circle Skeleton:</p>
                <SkeletonScreen shape="circle" width="40px" height="40px" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Rectangle Skeleton:</p>
                <SkeletonScreen shape="rect" width="100%" height="80px" />
              </div>
            </div>
          </div>

          {/* Skeleton Loader Examples */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Skeleton Loaders (Staggered)</h3>
            
            <div className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Vertical Stack:</p>
                <SkeletonLoader
                  count={3}
                  layout="vertical"
                  height="60px"
                  gap="1rem"
                />
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Grid Layout (3 columns):</p>
                <SkeletonLoader
                  count={6}
                  layout="grid"
                  gridCols={3}
                  shape="rect"
                  height="150px"
                  gap="1rem"
                />
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Avatar List:</p>
                <SkeletonLoader
                  count={4}
                  layout="horizontal"
                  shape="circle"
                  width="48px"
                  height="48px"
                  gap="1rem"
                  className="flex"
                />
              </div>
            </div>
          </div>

          {/* Real-world Example: Data Loading */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Real-world: Data Loading State</h3>
            <button
              onClick={() => {
                setIsLoading(true);
                setTimeout(() => setIsLoading(false), 2000);
              }}
              className="px-4 py-2 bg-primary text-primary-foreground rounded mb-4"
            >
              Simulate Loading
            </button>

            {isLoading ? (
              <div className="space-y-4">
                <SkeletonScreen shape="circle" width="40px" height="40px" />
                <div className="space-y-2">
                  <SkeletonScreen height="1rem" />
                  <SkeletonScreen height="1rem" width="80%" />
                </div>
              </div>
            ) : (
              <div className="space-y-4 p-4 bg-card rounded border">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary rounded-full" />
                  <div>
                    <p className="font-semibold">Content Loaded</p>
                    <p className="text-sm text-muted-foreground">
                      This content was loaded from the API
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6">Progress Bars</h2>

        <div className="space-y-8">
          {/* Basic Progress Bar */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Basic Progress Bars</h3>
            <div className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground mb-2">0% Progress</p>
                <ProgressBar progress={0} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">50% Progress</p>
                <ProgressBar progress={50} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">100% Progress</p>
                <ProgressBar progress={100} />
              </div>
            </div>
          </div>

          {/* Progress Bar with Labels */}
          <div>
            <h3 className="text-lg font-semibold mb-4">With Labels</h3>
            <div className="space-y-6">
              <div>
                <ProgressBar
                  progress={33}
                  showLabel={true}
                  labelPosition="inside"
                  ariaLabel="Completion"
                />
              </div>
              <div>
                <ProgressBar
                  progress={66}
                  showLabel={true}
                  labelPosition="outside"
                  ariaLabel="Download Progress"
                />
              </div>
            </div>
          </div>

          {/* Different Colors */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Color Variants</h3>
            <div className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Primary</p>
                <ProgressBar progress={60} color="primary" showLabel />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Success</p>
                <ProgressBar progress={80} color="success" showLabel />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Warning</p>
                <ProgressBar progress={40} color="warning" showLabel />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Destructive</p>
                <ProgressBar progress={20} color="destructive" showLabel />
              </div>
            </div>
          </div>

          {/* File Upload Simulation */}
          <div>
            <h3 className="text-lg font-semibold mb-4">File Upload (Animated)</h3>
            <div className="space-y-4">
              <ProgressBar
                progress={uploadProgress}
                showLabel={true}
                color="primary"
                ariaLabel="File upload progress"
              />
              <button
                onClick={() => setUploadProgress(0)}
                className="px-4 py-2 bg-secondary text-secondary-foreground rounded text-sm"
              >
                Reset Upload
              </button>
            </div>
          </div>

          {/* Segmented Progress Bar */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Segmented Progress</h3>
            <div className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Task Status</p>
                <ProgressBarSegmented
                  segments={[
                    {
                      value: taskProgress.completed,
                      color: 'success',
                      label: 'Completed',
                    },
                    {
                      value: taskProgress.inProgress,
                      color: 'warning',
                      label: 'In Progress',
                    },
                    {
                      value: taskProgress.pending,
                      color: 'secondary',
                      label: 'Pending',
                    },
                  ]}
                  showLabel={true}
                  ariaLabel="Task completion"
                />
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Multi-step Process
                </p>
                <ProgressBarSegmented
                  segments={[
                    { value: 25, color: 'success' },
                    { value: 25, color: 'success' },
                    { value: 25, color: 'warning' },
                    { value: 25, color: 'primary' },
                  ]}
                  showLabel={true}
                  ariaLabel="Step progress"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
