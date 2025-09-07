import React from 'react'
import { ChevronRight, Home } from 'lucide-react'
import Link from 'next/link'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface PageHeaderProps {
  title: string
  description?: string
  breadcrumbs?: BreadcrumbItem[]
  actions?: React.ReactNode
}

export function PageHeader({ title, description, breadcrumbs, actions }: PageHeaderProps) {
  return (
    <div className="mb-8">
      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex items-center space-x-2 text-sm text-neutral-600 dark:text-neutral-400 mb-4">
          <Link href="/" className="flex items-center hover:text-brand-600 transition-colors">
            <Home className="w-4 h-4 mr-1" />
            Главная
          </Link>
          {breadcrumbs.map((item, index) => (
            <React.Fragment key={index}>
              <ChevronRight className="w-4 h-4" />
              {item.href ? (
                <Link 
                  href={item.href}
                  className="hover:text-brand-600 transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-neutral-900 dark:text-neutral-100">{item.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}
      
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h1 className="text-4xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
            {title}
          </h1>
          {description && (
            <p className="text-lg text-neutral-600 dark:text-neutral-400">
              {description}
            </p>
          )}
        </div>
        
        {/* Actions */}
        {actions && (
          <div className="flex items-center space-x-3">
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}
