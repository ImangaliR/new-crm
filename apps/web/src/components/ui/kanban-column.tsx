import React from 'react'
import { Badge } from './badge'
import { cn } from '@/lib/utils'

interface KanbanColumnProps {
  title: string
  count: number
  wip?: number
  maxWip?: number
  children: React.ReactNode
  className?: string
  variant?: 'default' | 'success' | 'warning' | 'danger'
}

export function KanbanColumn({ 
  title, 
  count, 
  wip, 
  maxWip, 
  children, 
  className,
  variant = 'default'
}: KanbanColumnProps) {
  const variantStyles = {
    default: 'border-neutral-200 dark:border-neutral-700',
    success: 'border-success-200 dark:border-success-800',
    warning: 'border-warning-200 dark:border-warning-800',
    danger: 'border-danger-200 dark:border-danger-800',
  }

  const headerColors = {
    default: 'bg-neutral-50 dark:bg-neutral-800/50',
    success: 'bg-success-50 dark:bg-success-900/20',
    warning: 'bg-warning-50 dark:bg-warning-900/20',
    danger: 'bg-danger-50 dark:bg-danger-900/20',
  }

  const isWipExceeded = maxWip && wip && wip > maxWip

  return (
    <div className={cn(
      'flex flex-col h-full min-w-[300px]',
      className
    )}>
      {/* Header */}
      <div className={cn(
        'sticky top-0 z-10 px-4 py-3 border-b rounded-t-2xl',
        headerColors[variant],
        variantStyles[variant]
      )}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-neutral-900 dark:text-neutral-100">
            {title}
          </h3>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-xs">
              {count}
            </Badge>
            {wip !== undefined && maxWip && (
              <Badge 
                variant={isWipExceeded ? 'destructive' : 'secondary'}
                className="text-xs"
              >
                WIP: {wip}/{maxWip}
              </Badge>
            )}
          </div>
        </div>
        
        {/* Progress bar for WIP */}
        {wip !== undefined && maxWip && (
          <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-1.5">
            <div 
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                isWipExceeded 
                  ? 'bg-danger-500' 
                  : wip / maxWip > 0.8 
                    ? 'bg-warning-500' 
                    : 'bg-success-500'
              )}
              style={{ width: `${Math.min((wip / maxWip) * 100, 100)}%` }}
            />
          </div>
        )}
      </div>
      
      {/* Content */}
      <div className={cn(
        'flex-1 p-4 space-y-3 overflow-y-auto',
        'bg-neutral-50/50 dark:bg-neutral-800/30'
      )}>
        {children}
      </div>
    </div>
  )
}
