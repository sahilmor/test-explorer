"use client";

import { useState } from "react";
import { toast } from "sonner";

// Import Server Actions
import {
  createStreamAction,
  updateStreamAction,
  deleteStreamAction,
} from "@/app/dashboard/admin/streams/actions";
import {
  createCourseAction,
  updateCourseAction,
  deleteCourseAction,
} from "@/app/dashboard/admin/courses/actions";
import {
  createSubjectAction,
  updateSubjectAction,
  deleteSubjectAction,
} from "@/app/dashboard/admin/subjects/actions";

// --- TYPES ---
type Stream = {
  id: string;
  title: string;
  description?: string;
  icon_key?: string;
  bg_color?: string;
  order_index?: number;
  courses: {
    id: string;
    title: string;
    subjects: { id: string; title: string }[];
  }[];
};

export default function ContentManager({ streams }: { streams: Stream[] }) {
  // --- MODAL STATE ---
  const [modal, setModal] = useState<{
    type: "stream" | "exam" | "subject";
    mode: "create" | "edit";
    parentId?: string; // category_id or course_id
    data?: any;
  } | null>(null);

  // --- STREAM FORM STATE ---
  const [streamForm, setStreamForm] = useState({
    title: "",
    description: "",
    icon: "PenTool",
    color: "#CEFF1A",
    order: 1,
  });

  // Accordion State
  const [openStreams, setOpenStreams] = useState<Record<string, boolean>>({});
  const [openExams, setOpenExams] = useState<Record<string, boolean>>({});

  const toggleStream = (id: string) =>
    setOpenStreams((p) => ({ ...p, [id]: !p[id] }));
  const toggleExam = (id: string) =>
    setOpenExams((p) => ({ ...p, [id]: !p[id] }));

  // --- HELPERS ---
  const openStreamModal = (mode: "create" | "edit", data?: Stream) => {
    if (mode === "edit" && data) {
      const hexMatch = data.bg_color?.match(/#([0-9a-fA-F]{6})/);
      const color = hexMatch ? `#${hexMatch[1]}` : "#CEFF1A";
      setStreamForm({
        title: data.title,
        description: data.description || "",
        icon: data.icon_key || "PenTool",
        color: color,
        order: data.order_index || 1,
      });
    } else {
      setStreamForm({
        title: "",
        description: "",
        icon: "PenTool",
        color: "#CEFF1A",
        order: 1,
      });
    }
    setModal({ type: "stream", mode, data });
  };

  // --- RENDERERS ---

  // 1. STREAM MODAL
  const renderStreamModal = () => {
    const isEdit = modal?.mode === "edit";
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 min-h-screen">
        <div className="bg-surface rounded-lg w-full max-w-xl shadow-lg overflow-hidden max-h-[90vh] flex flex-col">
          <div className="p-8 flex-1 overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-ink">
                {isEdit ? "Edit Stream" : "New Stream"}
              </h3>
              <button
                onClick={() => setModal(null)}
                className="p-2 bg-surface-2 rounded-full hover:bg-line"
              >Close</button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                
                const toastId = toast.loading(isEdit ? "Updating stream..." : "Creating stream...");
                
                const result = isEdit
                  ? await updateStreamAction(formData)
                  : await createStreamAction(formData);

                toast.dismiss(toastId);
                
                if (result && 'error' in result) {
                  toast.error(result.error);
                } else {
                  toast.success(isEdit ? "Stream updated" : "Stream created");
                  setModal(null);
                }
              }}
              className="space-y-6"
            >
              {isEdit && (
                <input type="hidden" name="id" value={modal?.data?.id} />
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-ink-2 mb-1">
                    Title
                  </label>
                  <input
                    name="title"
                    value={streamForm.title}
                    onChange={(e) =>
                      setStreamForm((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="e.g. Engineering"
                    required
                    className="w-full px-4 py-3 rounded-md border border-line focus:ring-2 focus:ring-black outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-ink-2 mb-1">
                    Order
                  </label>
                  <input
                    name="order_index"
                    type="number"
                    value={streamForm.order}
                    onChange={(e) =>
                      setStreamForm((p) => ({
                        ...p,
                        order: parseInt(e.target.value),
                      }))
                    }
                    className="w-full px-4 py-3 rounded-md border border-line focus:ring-2 focus:ring-black outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-ink-2 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  rows={2}
                  value={streamForm.description}
                  onChange={(e) =>
                    setStreamForm((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-3 rounded-md border border-line focus:ring-2 focus:ring-black outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-brand text-brand-ink font-bold py-3 rounded-md hover:bg-brand-strong shadow-lg"
              >
                {isEdit ? "Update Stream" : "Create Stream"}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  };

  // 2. SIMPLE MODAL
  const renderSimpleModal = () => {
    let action, headerTitle, titlePlaceholder;
    const isExam = modal?.type === "exam";
    const isEdit = modal?.mode === "edit";

    if (isExam) {
      action = isEdit ? updateCourseAction : createCourseAction;
      headerTitle = isEdit ? "Edit Exam" : "Add New Exam";
      titlePlaceholder = "e.g. JEE Mains";
    } else {
      action = isEdit ? updateSubjectAction : createSubjectAction;
      headerTitle = isEdit ? "Edit Subject" : "Add New Subject";
      titlePlaceholder = "e.g. Physics";
    }

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 min-h-screen">
        <div className="bg-surface rounded-lg p-8 w-full max-w-md shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-ink">{headerTitle}</h3>
            <button
              onClick={() => setModal(null)}
              className="p-2 bg-surface-2 rounded-full hover:bg-line"
            >Close</button>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const toastId = toast.loading("Saving changes...");
              
              const result = await action(formData) as any;
              
              toast.dismiss(toastId);
              if (result && 'error' in result) {
                toast.error(result.error);
              } else {
                toast.success("Saved successfully");
                setModal(null);
              }
            }}
            className="space-y-4"
          >
            {isEdit && (
              <input type="hidden" name="id" value={modal?.data?.id} />
            )}
            {modal?.parentId && (
              <input
                type="hidden"
                name={isExam ? "category_id" : "course_id"}
                value={modal.parentId}
              />
            )}
            <div>
              <label className="block text-sm font-bold text-ink-2 mb-1">
                Title
              </label>
              <input
                name="title"
                defaultValue={modal?.data?.title}
                placeholder={titlePlaceholder}
                required
                className="w-full px-4 py-3 rounded-md border border-line focus:ring-2 focus:ring-black outline-none"
              />
            </div>
            {isExam && (
              <div>
                <label className="block text-sm font-bold text-ink-2 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  defaultValue={modal?.data?.description}
                  rows={2}
                  className="w-full px-4 py-3 rounded-md border border-line focus:ring-2 focus:ring-black outline-none"
                />
                <div className="flex items-center gap-2 mt-4">
                  <input
                    type="checkbox"
                    name="is_published"
                    defaultChecked={modal?.data?.is_published}
                    id="pub"
                    className="w-4 h-4"
                  />
                  <label
                    htmlFor="pub"
                    className="text-sm font-bold text-ink-2"
                  >
                    Publish Exam
                  </label>
                </div>
              </div>
            )}
            <button
              type="submit"
              className="w-full bg-brand text-brand-ink font-bold py-3 rounded-md hover:bg-brand-strong mt-2"
            >
              Save Changes
            </button>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      {modal?.type === "stream" && renderStreamModal()}
      {(modal?.type === "exam" || modal?.type === "subject") &&
        renderSimpleModal()}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-ink tracking-tight">
            Content Manager
          </h1>
          <p className="text-ink-2">
            Manage Streams, Exams, and Subjects in one place.
          </p>
        </div>
        <button
          onClick={() => openStreamModal("create")}
          className="bg-brand text-brand-ink px-5 py-2.5 rounded-md font-bold flex items-center gap-2 hover:bg-brand-strong shadow-lg"
        >
           Add Stream
        </button>
      </div>

      <div className="space-y-4">
        {streams.map((stream) => {
          const isStreamOpen = openStreams[stream.id];

          return (
            <div
              key={stream.id}
              className="bg-surface border border-line rounded-lg overflow-hidden shadow-sm "
            >
              <div className="flex items-center justify-between p-4 bg-surface-2 border-b border-line group">
                <button
                  onClick={() => toggleStream(stream.id)}
                  className="flex items-center gap-4 flex-1 text-left"
                >
                  <div>
                    <h3 className="text-lg font-bold text-ink group-hover:text-brand ">
                      {stream.title}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-ink-2 font-medium">
                      <span className="bg-surface-2 px-2 py-0.5 rounded text-xs uppercase tracking-wide">
                        {stream.courses.length} Exams
                      </span>
                      <span>•</span>
                      <span className="text-ink-3">
                        <span aria-hidden="true" className="inline-block w-4 text-center text-ink-3">{isStreamOpen ? '−' : '+'}</span>
                      </span>
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openStreamModal("edit", stream)}
                    className="btn btn-ghost btn-sm text-ink-3 hover:text-brand hover:bg-brand-soft rounded-lg "
                  >
                    Edit
                  </button>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const toastId = toast.loading("Deleting stream...");
                      const formData = new FormData(e.currentTarget);
                      const result = await deleteStreamAction(formData);
                      
                      toast.dismiss(toastId);
                      if (result && 'error' in result) {
                         toast.error(result.error);
                      } else {
                         toast.success("Stream deleted");
                      }
                    }}
                  >
                    <input type="hidden" name="id" value={stream.id} />
                    <button className="btn btn-ghost btn-sm text-ink-3 hover:text-danger hover:bg-danger-soft rounded-lg ">
                      Delete
                    </button>
                  </form>
                  <button
                    onClick={() =>
                      setModal({
                        type: "exam",
                        mode: "create",
                        parentId: stream.id,
                      })
                    }
                    className="ml-2 bg-brand text-brand-ink px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-brand-strong flex items-center gap-1 shadow-md "
                  >
                     Exam
                  </button>
                </div>
              </div>

              {isStreamOpen && (
                <div className="p-4 bg-surface space-y-3">
                  {stream.courses.length === 0 && (
                    <p className="text-sm text-ink-3 italic text-center py-4">
                      No exams yet. Click "+ Exam" to add one.
                    </p>
                  )}
                  {stream.courses.map((exam) => {
                    const isExamOpen = openExams[exam.id];
                    const subjectCount = exam.subjects?.length || 0;
                    return (
                      <div
                        key={exam.id}
                        className="border border-line rounded-lg overflow-hidden hover:border-line"
                      >
                        <div
                          className="flex items-center justify-between p-3 bg-surface hover:bg-surface-2 cursor-pointer"
                          onClick={() => toggleExam(exam.id)}
                        >
                          <button className="flex items-center gap-3 flex-1 text-left pl-2">
                            <span aria-hidden="true" className="inline-block w-4 text-center text-ink-3">{isExamOpen ? '−' : '+'}</span>
                            <div>
                              <span className="font-bold text-ink text-sm block">
                                {exam.title}
                              </span>
                              <span className="text-[10px] font-bold text-ink-3 uppercase tracking-wide">
                                {subjectCount} Subjects
                              </span>
                            </div>
                          </button>
                          <div
                            className="flex items-center gap-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              onClick={() =>
                                setModal({
                                  type: "exam",
                                  mode: "edit",
                                  data: exam,
                                  parentId: stream.id,
                                })
                              }
                              className="btn btn-ghost btn-sm text-ink-3 hover:text-brand rounded-lg"
                            >
                              Edit
                            </button>
                            <form
                              onSubmit={async (e) => {
                                e.preventDefault();
                                const toastId = toast.loading("Deleting exam...");
                                const formData = new FormData(e.currentTarget);
                                const result = await deleteCourseAction(
                                  formData
                                );
                                
                                toast.dismiss(toastId);
                                if (result && 'error' in result) {
                                  toast.error(result.error);
                                } else {
                                  toast.success("Exam deleted");
                                }
                              }}
                            >
                              <input type="hidden" name="id" value={exam.id} />
                              <button className="btn btn-ghost btn-sm text-ink-3 hover:text-danger rounded-lg">
                                Delete
                              </button>
                            </form>
                            <button
                              onClick={() =>
                                setModal({
                                  type: "subject",
                                  mode: "create",
                                  parentId: exam.id,
                                })
                              }
                              className="ml-2 bg-flag-soft text-flag px-3 py-1 rounded-lg text-xs font-bold hover:bg-flag-soft flex items-center gap-1"
                            >
                               Subject
                            </button>
                          </div>
                        </div>

                        {/* LEVEL 3: SUBJECT LIST */}
                        {isExamOpen && (
                          <div className="bg-surface-2 p-3 space-y-2 border-t border-line slide-in- ">
                            {subjectCount === 0 && (
                              <p className="text-xs text-ink-3 italic pl-10 py-2">
                                No subjects yet.
                              </p>
                            )}
                            {exam.subjects?.map((sub) => (
                              <div
                                key={sub.id}
                                className="flex items-center justify-between pl-4 pr-2 py-2 bg-surface ml-8 rounded-md border border-line shadow-sm hover:border-brand "
                              >
                                <div className="flex items-center gap-3">
                                  <span className="text-sm font-semibold text-ink-2">
                                    {sub.title}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
  {/* REVERTED TO MODAL EDITING */}
  <button
    onClick={() =>
      setModal({
        type: "subject",
        mode: "edit",
        data: sub,
        parentId: exam.id,
      })
    }
    className="btn btn-ghost btn-sm text-ink-3 hover:text-brand "
  >
    Edit
  </button>

  <form
    onSubmit={async (e) => {
      e.preventDefault();
      const toastId = toast.loading("Deleting subject...");
      const formData = new FormData(
        e.currentTarget
      );
      const result = await deleteSubjectAction(formData) as any;
      
      toast.dismiss(toastId);
      
      if (result && 'error' in result)
        toast.error(result.error);
      else toast.success("Subject deleted");
    }}
  >
    <input
      type="hidden"
      name="id"
      value={sub.id}
    />
    <button className="btn btn-ghost btn-sm text-ink-3 hover:text-danger">
      Delete
    </button>
  </form>
</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}