'use client'

import { useState } from 'react'
import { deleteMockTest, updateMockTest } from '@/app/dashboard/admin/mocktest/actions'
import { toast } from 'sonner'

interface MockTestCardProps {
  mock: {
    id: string
    title: string
    duration_minutes: number
    total_marks: number
    is_active: boolean
    created_at: string
    courses: {
      title: string
    } | null
    questions: {
      count: number
    }[]
  }
}

export default function MockTestCard({ mock }: MockTestCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this mock test? This action cannot be undone.')) return
    
    setIsLoading(true)
    try {
      await deleteMockTest(mock.id)
      toast.success('Mock test deleted successfully')
    } catch (error) {
      toast.error('Failed to delete mock test')
      setIsLoading(false)
    }
  }

  const handleUpdate = async (formData: FormData) => {
    setIsLoading(true)
    try {
      await updateMockTest(mock.id, formData)
      toast.success('Mock test updated successfully')
      setIsEditing(false)
    } catch (error) {
      toast.error('Failed to update mock test')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="group bg-surface border border-line rounded-lg p-5 hover:border-brand   flex flex-col h-full relative">
      
      {/* Loading Overlay */}
      {isLoading && (
        <div role="status" className="absolute inset-0 z-10 grid place-items-center rounded-lg bg-surface/90 text-sm font-medium text-ink-2">Saving...</div>
      )}

      {isEditing ? (
        <form action={handleUpdate} className="flex-1 flex flex-col">
          <div className="flex justify-between items-start mb-3">
            <div className="flex gap-1">
              <button type="submit" className="p-2 bg-brand-soft text-brand rounded-lg hover:bg-brand-soft ">
                Save
              </button>
              <button type="button" onClick={() => setIsEditing(false)} className="p-2 bg-danger-soft text-danger rounded-lg hover:bg-danger-soft ">
                Cancel
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3">
            <div>
              <label className="text-xs font-bold text-ink-2 uppercase">Title</label>
              <input 
                name="title"
                defaultValue={mock.title}
                className="w-full text-sm font-bold text-ink border-b-2 border-line focus:border-brand outline-none py-1"
                autoFocus
              />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-2 uppercase">Duration (Mins)</label>
              <input 
                name="duration"
                type="number"
                defaultValue={mock.duration_minutes}
                className="w-full text-sm font-medium text-ink-2 border-b-2 border-line focus:border-brand outline-none py-1"
              />
            </div>
          </div>
        </form>
      ) : (
        <>
          {/* Top Row */}
          <div className="flex justify-between items-start mb-3">
            
            {/* Actions */}
            <div className="flex gap-1  ">
              <button onClick={() => setIsEditing(true)} className="btn btn-ghost btn-sm text-ink-3 hover:text-brand hover:bg-brand-soft rounded-lg ">
                Edit
              </button>
              <button onClick={handleDelete} className="btn btn-ghost btn-sm text-ink-3 hover:text-danger hover:bg-danger-soft rounded-lg ">
                Delete
              </button>
            </div>
          </div>

          {/* Title & Course */}
          <div className="flex-1">
            <h3 className="font-bold text-ink mb-1 leading-snug line-clamp-2 group-hover:text-brand ">
              {mock.title}
            </h3>
            <p className="text-xs text-ink-2 font-medium line-clamp-1 mb-4">
              {mock.courses?.title}
            </p>
          </div>

          {/* Stats Footer */}
          <div className="flex items-center justify-between text-xs text-ink-2 border-t border-line pt-3 mt-auto">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 bg-surface-2 px-1.5 py-1 rounded">
                 {mock.duration_minutes}m
              </span>
              <span className="flex items-center gap-1 bg-surface-2 px-1.5 py-1 rounded">
                 {mock.total_marks}
              </span>
            </div>
            <div className="font-bold text-ink-2">
              {mock.questions?.[0]?.count || 0} Qs
            </div>
          </div>
        </>
      )}
    </div>
  )
}