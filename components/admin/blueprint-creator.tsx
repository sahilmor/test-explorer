// components/admin/blueprint-creator.tsx

'use client'

import { useState, useEffect } from 'react'
import { createBlueprintAction, updateBlueprintAction } from '@/app/dashboard/admin/blueprints/actions'
import { toast } from 'sonner'

interface BlueprintModalProps {
  courses: any[]
  blueprint?: any
}

export default function BlueprintModal({ courses, blueprint }: BlueprintModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const isEditMode = !!blueprint
  const [selectedCourseId, setSelectedCourseId] = useState<string>(blueprint?.course_id || "")
  
  const [loading, setLoading] = useState(false)

  const selectedCourse = courses.find(c => c.id === selectedCourseId)
  const subjects = selectedCourse?.subjects || []

  useEffect(() => {
    if (isOpen && blueprint) {
      setSelectedCourseId(blueprint.course_id)
    } else if (isOpen && !blueprint) {
      setSelectedCourseId("")
    }
  }, [isOpen, blueprint])

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault() // Stop page reload
    
    setLoading(true) 
    
    const formData = new FormData(e.currentTarget)

    try {
      let res;
      if (isEditMode) {
        formData.append('id', blueprint.id)
        res = await updateBlueprintAction(formData)
      } else {
        res = await createBlueprintAction(formData)
      }
      
      if (res?.error) throw new Error(res.error)
      
      const count = res.generatedCount || 0
      const actionMsg = isEditMode ? "updated" : "created"
      
      if (count > 0) {
        toast.success(`Blueprint ${actionMsg} & ${count} mock tests generated!`)
      } else {
        toast.error(`Blueprint ${actionMsg} (No available questions for new mocks)`)
      }
      
      setIsOpen(false)
      if (!isEditMode) setSelectedCourseId("") 
    } catch (error: any) {
      toast.error(error.message || "Operation failed")
    } finally {
      setLoading(false)
    }
  }

  const getExistingCount = (subjectId: string) => {
    if (!blueprint?.items) return 0
    const item = blueprint.items.find((i: any) => i.subject_id === subjectId)
    return item ? item.question_count : 0
  }

  return (
    <>
      {isEditMode ? (
        <button 
          onClick={() => setIsOpen(true)}
          className="p-2 text-ink-2 hover:bg-surface-2 rounded-lg "
          title="Edit Blueprint"
        >
          Edit
        </button>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-brand text-brand-ink px-5 py-2.5 rounded-md font-bold flex items-center gap-2 hover:bg-brand-strong shadow-lg"
        >
           Create Blueprint
        </button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 ">
          <div className="bg-surface w-full max-w-2xl rounded-lg p-8 shadow-lg relative max-h-[90vh] overflow-y-auto">
            
            <button 
              onClick={() => setIsOpen(false)} 
              disabled={loading} // Prevent closing while loading
              className="btn btn-ghost btn-sm absolute top-6 right-6"
            >Close</button>

            <h2 className="text-2xl font-bold text-ink mb-6">
              {isEditMode ? 'Edit Blueprint' : 'New Mock Pattern'}
            </h2>

            <form onSubmit={handleFormSubmit} className="space-y-6">
              
              <div>
                <label className="block text-sm font-bold text-ink-2 mb-2">Select Course (Exam)</label>
                <div className="relative">
                  <select 
                    name="course_id" 
                    required
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    disabled={isEditMode || loading} 
                    className="w-full appearance-none px-4 py-3 rounded-md border border-line bg-surface-2 focus:ring-2 focus:ring-black outline-none font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <option value="">-- Choose Course --</option>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                  
                </div>
                {isEditMode && <p className="text-xs text-ink-3 mt-1 ml-1">Course cannot be changed while editing.</p>}
              </div>

              {selectedCourseId && (
                <div className="slide-in- space-y-6">
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-ink-2 mb-1">Blueprint Title</label>
                      <input 
                        name="title" 
                        defaultValue={blueprint?.title || ''}
                        placeholder="e.g. JEE Main Full Syllabus" 
                        required 
                        disabled={loading}
                        className="w-full px-4 py-3 rounded-md border border-line focus:ring-2 focus:ring-black outline-none disabled:bg-surface-2 disabled:text-ink-3" 
                      />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      <div>
                        <label className="block text-xs font-bold text-ink-2 mb-1">Duration (mins)</label>
                        <input 
                          name="duration" 
                          type="number" 
                          required
                          disabled={loading}
                          defaultValue={blueprint?.total_duration_minutes || 60}
                          className="w-full border rounded p-2 text-sm disabled:bg-surface-2"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-ink-2 mb-1">Total Marks</label>
                        <input 
                          name="marks" 
                          type="number" 
                          required
                          disabled={loading}
                          defaultValue={blueprint?.total_marks || 100}
                          className="w-full border rounded p-2 text-sm disabled:bg-surface-2"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-brand mb-1">Correct (+)</label>
                        <input 
                          name="marks_correct" 
                          type="number" 
                          step="0.25"
                          disabled={loading}
                          defaultValue={4}
                          className="w-full border border-brand bg-brand-soft rounded p-2 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-danger mb-1">Incorrect (-)</label>
                        <input 
                          name="marks_incorrect" 
                          type="number" 
                          step="0.25"
                          disabled={loading}
                          defaultValue={-1}
                          className="w-full border border-danger bg-danger-soft rounded p-2 text-sm"
                        />
                      </div>
                    </div>

                    <input type="hidden" name="marks_unattempted" value="0" />
                  </div>

                  <div className="bg-surface-2 p-6 rounded-lg border border-line">
                    <h3 className="font-bold text-ink mb-4 flex items-center gap-2">
                       Question Distribution
                    </h3>
                    
                    {subjects.length === 0 ? (
                      <p className="text-sm text-ink-2 italic">No subjects found in this course.</p>
                    ) : (
                      <div className="space-y-3">
                        {subjects.map((sub: any) => (
                          <div key={sub.id} className="flex items-center justify-between bg-surface p-3 rounded-md border border-line shadow-sm">
                            <span className="font-bold text-ink-2 text-sm">{sub.title}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-ink-3 font-bold uppercase">Questions:</span>
                              <input 
                                type="number" 
                                name={`subject_count_${sub.id}`} 
                                defaultValue={getExistingCount(sub.id)}
                                placeholder="0"
                                min="0"
                                disabled={loading}
                                className="w-20 px-2 py-1.5 rounded-lg border border-line text-center font-bold focus:ring-2 focus:ring-black outline-none disabled:bg-surface-2"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full py-4 bg-brand text-brand-ink font-bold rounded-md hover:bg-brand-strong flex items-center justify-center gap-2 shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        
                        <span>Generating Mocks...</span>
                      </>
                    ) : (
                      <>
                        
                        <span>{isEditMode ? 'Update & Auto-Generate' : 'Save & Auto-Generate'}</span>
                      </>
                    )}
                  </button>
                </div>
              )}

            </form>
          </div>
        </div>
      )}
    </>
  )
}