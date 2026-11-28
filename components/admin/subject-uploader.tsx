'use client'

import { useState } from 'react'
import { uploadQuestionBankAction } from '@/app/dashboard/admin/question-uploads/actions'
import { toast } from 'sonner'
import { formatDate } from '@/lib/dates'

export default function SubjectUploader({ streams }: { streams: any[] }) {
  
  const [openStreams, setOpenStreams] = useState<Record<string, boolean>>({})
  const [openCourses, setOpenCourses] = useState<Record<string, boolean>>({})
  const [selectedSubject, setSelectedSubject] = useState<{id: string, title: string} | null>(null)
  
  const [loading, setLoading] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)

  const toggleStream = (id: string) => setOpenStreams(p => ({ ...p, [id]: !p[id] }))
  const toggleCourse = (id: string) => setOpenCourses(p => ({ ...p, [id]: !p[id] }))

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFileName(e.target.files[0].name)
    }
  }

  // FIX: Use a standard onSubmit handler for reliable loading state
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault() // Prevent browser reload
    setLoading(true)   // Force loading state immediately

    const formData = new FormData(e.currentTarget)

    try {
      const result = await uploadQuestionBankAction(formData)
      
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success("Questions uploaded.")
        setSelectedSubject(null)
        setFileName(null)
      }
    } catch (error) {
      console.error(error)
      toast.error("An unexpected error occurred.")
    } finally {
      setLoading(false) // Stop loading regardless of success/failure
    }
  }

  return (
    <div className="space-y-6 pb-20">
      
      {/* HIERARCHY LIST */}
      <div className="grid gap-4">
        {streams.map((stream) => (
          <div key={stream.id} className="bg-surface border border-line rounded-lg overflow-hidden shadow-sm">
            
            {/* Stream Header */}
            <button 
              onClick={() => toggleStream(stream.id)}
              className="w-full flex items-center justify-between p-4 bg-surface-2 hover:bg-surface-2 text-left"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${openStreams[stream.id] ? 'bg-brand-soft text-brand' : 'bg-surface border text-ink-3'}`}>
                  {openStreams[stream.id] ? '−' : '+'}
                </div>
                <span className="font-bold text-lg text-ink">{stream.title}</span>
              </div>
              <span className="text-xs font-bold text-ink-3 uppercase tracking-wider">{stream.courses.length} Courses</span>
            </button>

            {/* Courses List */}
            {openStreams[stream.id] && (
              <div className="p-4 space-y-3">
                {stream.courses.map((course: any) => (
                  <div key={course.id} className="ml-4 border-l-2 border-line pl-4">
                    <button 
                      onClick={() => toggleCourse(course.id)}
                      className="flex items-center gap-2 text-ink-2 hover:text-brand font-bold mb-2"
                    >
                      
                      {course.title}
                    </button>

                    {/* Subjects List */}
                    {openCourses[course.id] && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-2 ml-2">
                        {course.subjects.map((subject: any) => (
                          <div key={subject.id} className="group flex flex-col justify-between p-4 rounded-md border border-line bg-surface hover:border-brand ">
                            <div>
                              <div className="flex items-center gap-2 mb-2 text-ink font-bold">
                                
                                {subject.title}
                              </div>
                              <p className="text-xs text-ink-2 flex items-center gap-1">
                                
                                {subject.question_banks?.[0]?.count || 0} Batches Uploaded
                              </p>
                               <p className="text-xs text-ink-2 flex items-center gap-1">
                                  
                                  {subject.total_questions || 0} Questions
                               </p>
                            </div>
                            
                            <button 
                              onClick={() => setSelectedSubject(subject)}
                              className="mt-4 w-full py-2 bg-brand text-brand-ink text-xs font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-brand-strong "
                            >
                               Upload to Pool
                            </button>
                          </div>
                        ))}
                        {course.subjects.length === 0 && <div className="text-xs text-ink-3 italic p-2">No subjects found.</div>}
                      </div>
                    )}
                  </div>
                ))}
                {stream.courses.length === 0 && <div className="text-sm text-ink-3 italic p-4">No courses available.</div>}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* UPLOAD MODAL */}
      {selectedSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 ">
          <div className="bg-surface w-full max-w-lg rounded-lg p-8 shadow-lg relative">
            
            <button 
              onClick={() => !loading && setSelectedSubject(null)} 
              disabled={loading}
              className="btn btn-ghost btn-sm absolute top-4 right-4"
            >
              Close
            </button>

            <div className="mb-6">
              <h2 className="text-2xl font-bold text-ink">Upload to Question Pool</h2>
              <p className="text-ink-2 text-sm mt-1">
                Adding questions to subject: <span className="font-bold text-ink">{selectedSubject.title}</span>
              </p>
            </div>

            {/* UPDATED FORM TAG */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="hidden" name="subject_id" value={selectedSubject.id} />

              <div>
                <label className="block text-sm font-bold text-ink-2 mb-1">Batch Title</label>
                <input 
                  name="title" 
                  placeholder={`e.g. ${selectedSubject.title} - 2024 Question Bank`}
                  defaultValue={`${selectedSubject.title} Pool - ${formatDate(Date.now())}`}
                  required 
                  className="w-full px-4 py-3 rounded-md border border-line focus:ring-2 focus:ring-black outline-none text-sm" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-ink-2 mb-1">Description (Optional)</label>
                <textarea 
                  name="description" 
                  placeholder="Notes about this batch (e.g. source, difficulty)..."
                  rows={2}
                  className="w-full px-4 py-3 rounded-md border border-line focus:ring-2 focus:ring-black outline-none text-sm" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-ink-2 mb-1">CSV File</label>
                <div 
                  className={`
                    border-2 border-dashed rounded-md p-6 flex flex-col items-center justify-center  cursor-pointer relative
                    ${fileName ? 'border-brand bg-brand-soft' : 'border-line bg-surface-2 hover:bg-surface hover:border-brand'}
                  `}
                >
                  {fileName ? (
                    <>
                      
                      <span className="text-sm font-bold text-ink text-center break-all">{fileName}</span>
                      <span className="text-xs text-brand mt-1">Click to change</span>
                    </>
                  ) : (
                    <>
                      
                      <span className="text-xs font-bold text-ink-3">Click to browse CSV</span>
                    </>
                  )}
                  
                  <input 
                    type="file" 
                    name="csv_file" 
                    accept=".csv"
                    required 
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                  />
                </div>
                
                <p className="text-[10px] text-ink-3 mt-2 bg-surface-2 p-2 rounded">
                  <strong>Required Columns:</strong> question, option_a, option_b, option_c, option_d, correct_option
                </p>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className={`w-full py-3 font-bold rounded-md  flex items-center justify-center gap-2 
                  ${loading ? 'bg-brand text-ink-3 cursor-not-allowed' : 'bg-brand text-brand-ink hover:bg-brand-strong'}`}
              >
                {loading ? (
                  <>
                     Uploading...
                  </>
                ) : (
                  <>
                     Upload to Pool
                  </>
                )}
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  )
}