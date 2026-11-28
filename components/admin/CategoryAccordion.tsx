'use client'

import { useState } from 'react'
import MockTestCard from '@/components/admin/MockTestCard'
import DeleteCategoryButton from './DeleteCategoryButton'

interface CategoryAccordionProps {
  category: any
  mocks: any[]
}

export default function CategoryAccordion({ category, mocks }: CategoryAccordionProps) {
  const [isOpen, setIsOpen] = useState(false)
  const hasMocks = mocks.length > 0
  const mockIds = mocks.map(m => m.id)

  return (
    <div className="bg-surface rounded-lg border border-line overflow-hidden shadow-sm ">
      
      {/* 1. Header (Clickable) */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="p-6 flex items-center justify-between cursor-pointer bg-surface-2 hover:bg-surface-2 "
      >
        <div className="flex items-center gap-5">
          {/* Icon */}
          <div className={`w-12 h-12 rounded-md flex items-center justify-center border ${hasMocks ? 'bg-surface text-brand border-line' : 'bg-surface-2 text-ink-3 border-line'}`}>
             
          </div>
          
          {/* Text Info */}
          <div>
            <h2 className="text-lg font-bold text-ink">{category.title}</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${hasMocks ? 'bg-brand-soft text-brand' : 'bg-line text-ink-2'}`}>
                {mocks.length} Tests
              </span>
              <span className="text-xs text-ink-3 font-medium">
                {isOpen ? 'Click to collapse' : 'Click to expand'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Delete Button (Stop Propagation so it doesn't toggle accordion) */}
          {hasMocks && (
            <div onClick={(e) => e.stopPropagation()}>
              <DeleteCategoryButton 
                mockIds={mockIds} 
                categoryName={category.title} 
              />
            </div>
          )}

          {/* Arrow Icon */}
          <div className={`text-ink-3   ${isOpen ? '' : ''}`}>
            
          </div>
        </div>
      </div>

      {/* 2. Collapsible Content */}
      {isOpen && (
        <div className="p-6 border-t border-line bg-surface">
          {hasMocks ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {mocks.map((mock) => (
                <MockTestCard key={mock.id} mock={mock} />
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center py-8 border-2 border-dashed border-line rounded-md">
              <div className="text-center">
                
                <p className="text-ink-3 text-sm font-medium">No mock tests generated yet.</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}