'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { uploadQuestionBankAction } from '@/app/dashboard/admin/question-uploads/actions' 
import { formatDate } from '@/lib/dates'

export default function CsvUploadModal({ 
  subjectId, 
  subjectTitle 
}: { 
  subjectId: string, 
  subjectTitle: string 
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null) // New state for file name

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFileName(file.name)
    } else {
      setFileName(null)
    }
  }

  const handleUpload = async (formData: FormData) => {
    setLoading(true)
    try {
      // Append subject_id explicitly since it's passed as prop
      formData.append('subject_id', subjectId)
      
      await uploadQuestionBankAction(formData)
      
      toast.success("Questions added to the pool.")
      setIsOpen(false)
      setFileName(null) // Reset on success
    } catch (error) {
      toast.error("Upload failed. Please check your CSV format.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Trigger Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className="bg-brand text-brand-ink px-5 py-3 rounded-md font-bold flex items-center gap-2 hover:bg-brand-strong shadow-lg"
      >
         Upload Questions
      </button>

      {/* Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/50 p-4  ">
          <div className="bg-surface w-full max-w-lg rounded-lg p-8 shadow-lg relative zoom-in-95 ">
            
            {/* Close Button */}
            <button 
              onClick={() => { setIsOpen(false); setFileName(null); }} 
              className="btn btn-ghost btn-sm absolute top-4 right-4"
            >
              Close
            </button>

            {/* Header */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-ink">Upload CSV</h2>
              <p className="text-ink-2 text-sm mt-1">
                Adding questions to: <span className="font-bold text-ink">{subjectTitle}</span>
              </p>
            </div>

            {/* Form */}
            <form action={handleUpload} className="space-y-4">
              
              <div>
                <label className="block text-sm font-bold text-ink-2 mb-1">Batch Title</label>
                <input 
                  name="title" 
                  placeholder="e.g. Organic Chemistry - Batch 1"
                  defaultValue={`Batch - ${formatDate(Date.now())}`}
                  required 
                  className="w-full px-4 py-3 rounded-md border border-line focus:ring-2 focus:ring-black outline-none text-sm" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-ink-2 mb-1">Description (Optional)</label>
                <textarea 
                  name="description" 
                  placeholder="Notes about this batch..."
                  rows={2}
                  className="w-full px-4 py-3 rounded-md border border-line focus:ring-2 focus:ring-black outline-none text-sm" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-ink-2 mb-1">CSV File</label>
                <div className={`border-2 border-dashed rounded-md p-6 flex flex-col items-center justify-center  cursor-pointer relative group ${fileName ? 'border-brand bg-brand-soft' : 'border-line bg-surface-2 hover:bg-surface hover:border-brand'}`}>
                  
                  {/* Dynamic Visual Feedback */}
                  {fileName ? (
                    <>
                      
                      <span className="text-xs font-bold text-brand text-center break-all px-4">{fileName}</span>
                      <span className="text-[10px] text-brand mt-1">Click to change file</span>
                    </>
                  ) : (
                    <>
                      
                      <span className="text-xs font-bold text-ink-3 group-hover:text-brand">Click to browse CSV</span>
                    </>
                  )}
                  
                  <input 
                    type="file" 
                    name="csv_file" 
                    accept=".csv"
                    required 
                    onChange={handleFileChange} // Capture file selection
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                  />
                </div>
                <p className="text-[10px] text-ink-3 mt-2 bg-surface-2 p-2 rounded border border-line">
                  <strong>Columns:</strong> description, question, option_a, option_b, option_c, option_d, correct_option, explanation
                </p>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-3 bg-brand text-brand-ink font-bold rounded-md hover:bg-brand-strong flex items-center justify-center gap-2 mt-2"
              >
                {loading ? 'Uploading...' : 'Upload & Process'}
              </button>
            </form>

          </div>
        </div>
      )}
    </>
  )
}