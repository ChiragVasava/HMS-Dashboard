import React from 'react';

interface LoadingSkeletonProps {
  className?: string;
  lines?: number;
}

export function SkeletonLine({ className = '' }: { className?: string }) {
  return (
    <div className={`bg-[#E2E8F0] rounded animate-pulse ${className}`} />
  );
}

export default function LoadingSkeleton({ lines = 3 }: LoadingSkeletonProps) {
  return (
    <div className="space-y-3">
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonLine key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-[18px] p-5">
      <div className="flex items-start gap-3 mb-4">
        <SkeletonLine className="w-10 h-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <SkeletonLine className="h-4 w-24" />
          <SkeletonLine className="h-6 w-16" />
        </div>
      </div>
      <SkeletonLine className="h-14 w-full" />
    </div>
  );
}
