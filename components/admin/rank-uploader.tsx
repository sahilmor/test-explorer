'use client'

import { useState } from 'react'
import { uploadRankDataAction, deleteRankDataAction } from '@/app/dashboard/admin/rank-prediction/actions'
import { toast } from 'sonner'

export default function RankUploader({ streams }: { streams: any[] }) {
  const [openStreams, setOpenStreams] = useState<Record<string, boolean>>({})
  const [selectedCourse, setSelectedCourse] = useState<any | null>(null)
  
  // File & Preview State
  const [file, setFile] = useState<File | null>(null)
  const [previewData, setPreviewData] = useState<string[][]>([])
  const [loading, setLoading] = useState(false)

  const toggleStream = (id: string) => setOpenStreams(p => ({ ...p, [id]: !p[id] }))

  // --- FILE HANDLING ---
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0]
      setFile(selectedFile)

      // Generate Preview
      const text = await selectedFile.text()
      const rows = text.split('\n').map(row => row.split(',')).filter(r => r.length > 1).slice(0, 6) 
      setPreviewData(rows)
    }
  }

  const clearFile = () => {
    setFile(null)
    setPreviewData([])
  }

  // --- ACTIONS ---
  async function handleUpload(formData: FormData) {
    if (!file) {
      toast.error("Please select a CSV file first.")
      return
    }

    // FIX: Manually append the file from state, 
    // because the input might be hidden in the DOM
    formData.set('csv_file', file) 

    setLoading(true)
    try {
      const res = await uploadRankDataAction(formData)
      if (res.error) {
        toast.error(res.error)
      } else {
        toast.success(`Success! Uploaded ${res.count} rank ranges.`)
        setSelectedCourse(null)
        clearFile()
      }
    } catch (e) {
      toast.error("Upload failed due to network error.")
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(courseId: string) {
    if(!confirm("Are you sure? This will delete the rank logic for this entire course.")) return
    
    setLoading(true)
    const res = await deleteRankDataAction(courseId)
    setLoading(false)
    
    if (res.success) toast.success("Rank data removed.")
    else toast.error(res.error)
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start relative pb-20">
      
      {/* LEFT: Hierarchy Tree */}
      <div className="w-full lg:max-w-2xl space-y-4">
        {streams.map((stream) => (
          <div key={stream.id} className="bg-surface border border-line rounded-md overflow-hidden shadow-sm">
            <button 
              onClick={() => toggleStream(stream.id)}
              className="w-full flex items-center justify-between p-4 hover:bg-surface-2 text-left "
            >
              <div className="flex items-center gap-3">
                 <span aria-hidden="true" className="inline-block w-4 text-center text-ink-3">{openStreams[stream.id] ? '−' : '+'}</span>
                 <span className="text-lg font-bold text-ink">{stream.title}</span>
              </div>
            </button>

            {openStreams[stream.id] && (
              <div className="bg-surface-2 p-4 border-t border-line space-y-3 slide-in-">
                 {stream.courses?.map((course: any) => {
                    const hasData = course.exam_rank_predictions?.[0]?.count > 0

                    return (
                      <div key={course.id} className="bg-surface p-4 rounded-md border border-line flex items-center justify-between shadow-sm group">
                         <div className="flex items-center gap-3">
                            <div>
                               <h4 className="font-bold text-ink">{course.title}</h4>
                               <p className="text-xs text-ink-2 font-medium">Exam / Course Level</p>
                            </div>
                         </div>

                         <div className="flex items-center gap-2">
                            {hasData ? (
                              <>
                                <span className="flex items-center gap-1 text-xs font-bold bg-brand-soft text-brand px-3 py-1.5 rounded-full border border-brand">
                                   UPLOADED
                                </span>
                                <button 
                                  onClick={() => handleDelete(course.id)}
                                  disabled={loading}
                                  className="p-2 text-danger hover:bg-danger-soft rounded-lg "
                                  title="Delete Data"
                                >
                                  {loading ? 'Deleting...' : 'Delete'}
                                </button>
                              </>
                            ) : (
                              <button 
                                onClick={() => { setSelectedCourse(course); clearFile(); }}
                                className="flex items-center gap-2 text-xs font-bold bg-brand text-brand-ink px-4 py-2 rounded-lg hover:bg-brand-strong shadow-md "
                              >
                                 Upload CSV
                              </button>
                            )}
                         </div>
                      </div>
                    )
                 })}
                 
                 {(!stream.courses || stream.courses.length === 0) && (
                    <div className="text-sm text-ink-3 italic pl-2 py-2">No exams/courses found in this stream.</div>
                 )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* RIGHT: Upload Panel (Sticky) */}
      {selectedCourse && (
        <div className="w-full lg:w-96 bg-surface border border-line rounded-lg p-6 h-fit sticky top-8 shadow-lg slide-in-  z-10">
           
           {/* Header */}
           <div className="flex items-center justify-between mb-6">
             <div className="flex items-center gap-3">
                <div>
                   <h3 className="text-lg font-bold text-ink leading-tight">Upload Config</h3>
                   <p className="text-xs text-ink-2 font-medium truncate max-w-[150px]">{selectedCourse.title}</p>
                </div>
             </div>
             <button onClick={() => !loading && setSelectedCourse(null)} className="p-2 hover:bg-surface-2 rounded-full text-ink-3">
               Close
             </button>
           </div>

           {/* Preview / Instructions */}
           {!file ? (
             <div className="bg-brand-soft p-4 rounded-md border border-brand mb-6">
                <h4 className="font-bold text-brand text-xs uppercase mb-2 flex items-center gap-2">
                    Required CSV Headers
                </h4>
                <code className="block text-[10px] bg-surface p-3 rounded-lg border border-brand text-ink-2 font-mono leading-relaxed">
                  min_score, max_score, rank, percentile<br/>
                  <span className="text-ink-3">Example:</span><br/>
                  0, 50, 50000+, 40-50<br/>
                  51, 100, 10000-20000, 80-85
                </code>
             </div>
           ) : (
             <div className="mb-6">
               <div className="flex items-center justify-between mb-2">
                 <h4 className="text-xs font-bold text-ink-2 uppercase flex items-center gap-1">
                    File Preview
                 </h4>
                 <button onClick={clearFile} disabled={loading} className="text-[10px] text-danger font-bold hover:underline disabled:opacity-50">Remove File</button>
               </div>
               <div className="bg-surface-2 rounded-md border border-line p-3 overflow-x-auto">
                 <table className="w-full text-[10px] text-left">
                   <thead>
                     <tr className="border-b border-line text-ink-3">
                       {previewData[0]?.map((h, i) => <th key={i} className="p-1 font-bold">{h}</th>)}
                     </tr>
                   </thead>
                   <tbody>
                     {previewData.slice(1).map((row, i) => (
                       <tr key={i} className="border-b border-line last:border-0">
                         {row.map((cell, j) => <td key={j} className="p-1 text-ink-2 truncate max-w-[60px]">{cell}</td>)}
                       </tr>
                     ))}
                   </tbody>
                 </table>
                 {previewData.length > 5 && <div className="text-[10px] text-ink-3 text-center mt-2 italic">... and more rows</div>}
               </div>
             </div>
           )}

           <form action={handleUpload} className="space-y-4">
              <input type="hidden" name="course_id" value={selectedCourse.id} />
              
              {/* File Input Area - Hidden when file is selected but kept in state */}
              {!file && (
                <div className="border-2 border-dashed border-line rounded-lg p-8 flex flex-col items-center justify-center text-center hover:bg-surface-2 hover:border-brand cursor-pointer relative group">
                   
                   <span className="text-xs font-bold text-ink-2 group-hover:text-ink">Click to select CSV file</span>
                   <input type="file" accept=".csv" required onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                 <button 
                   type="button"
                   onClick={() => { setSelectedCourse(null); clearFile(); }}
                   disabled={loading}
                   className="flex-1 py-3 font-bold text-ink-2 hover:bg-surface-2 rounded-md text-sm"
                 >
                   Cancel
                 </button>
                 <button 
                   type="submit"
                   disabled={loading || !file}
                   className="flex-1 py-3 bg-brand text-brand-ink font-bold rounded-md hover:bg-brand-strong flex items-center justify-center gap-2 shadow-lg  disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                 >
                   {loading ? (
                     <>
                        Processing...
                     </>
                   ) : (
                     <>
                        Upload Data
                     </>
                   )}
                 </button>
              </div>
           </form>
        </div>
      )}
    </div>
  )
}