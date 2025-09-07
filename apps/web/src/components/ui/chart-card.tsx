import React from 'react'
import { LucideIcon, MoreVertical, Download, Filter } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/lib/utils'

interface ChartCardProps {
  title: string
  description?: string
  icon?: LucideIcon
  children: React.ReactNode
  className?: string
  actions?: React.ReactNode
  showToolbar?: boolean
  onExport?: () => void
  onFilter?: () => void
}

export function ChartCard({ 
  title, 
  description, 
  icon: Icon, 
  children, 
  className,
  actions,
  showToolbar = true,
  onExport,
  onFilter
}: ChartCardProps) {
  return (
    <div className={cn('card p-6', className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          {Icon && (
            <div className="p-2 rounded-xl bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400">
              <Icon className="w-5 h-5" />
            </div>
          )}
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
              {title}
            </h3>
            {description && (
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {description}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {actions}
          
          {showToolbar && (
            <>
              {onFilter && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onFilter}
                  className="h-8 px-3"
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Фильтр
                </Button>
              )}
              
              {onExport && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onExport}
                  className="h-8 px-3"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Экспорт
                </Button>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      </div>
      
      {/* Chart Content */}
      <div className="w-full">
        {children}
      </div>
    </div>
  )
}
