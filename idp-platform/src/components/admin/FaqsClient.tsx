"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit, Trash2, ArrowUp, ArrowDown, HelpCircle, Save, X, Loader2 } from "lucide-react";

interface FaqsClientProps {
  faqs: any[];
}

export function FaqsClient({ faqs: initialFaqs }: FaqsClientProps) {
  const router = useRouter();
  const [faqs, setFaqs] = useState(initialFaqs);
  const [isOpen, setIsOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<any | null>(null);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState("General");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const isEdit = !!editingFaq;
      const url = "/api/admin/faqs";
      const method = isEdit ? "PUT" : "POST";
      const payload = isEdit 
        ? { id: editingFaq.id, question, answer, category }
        : { question, answer, category };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Failed to save FAQ");

      alert(`FAQ ${isEdit ? "updated" : "created"} successfully!`);
      setIsOpen(false);
      setEditingFaq(null);
      setQuestion("");
      setAnswer("");
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (faq: any) => {
    setEditingFaq(faq);
    setQuestion(faq.question);
    setAnswer(faq.answer);
    setCategory(faq.category);
    setIsOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this FAQ?")) return;
    try {
      const response = await fetch("/api/admin/faqs", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!response.ok) throw new Error("Delete failed");
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleMove = async (index: number, direction: "up" | "down") => {
    const updated = [...faqs];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= updated.length) return;

    // Swap order
    const temp = updated[index].order;
    updated[index].order = updated[targetIndex].order;
    updated[targetIndex].order = temp;

    // Swap elements in list
    const tempEl = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = tempEl;

    setFaqs(updated);

    // Call backend to update sorting order
    try {
      const response = await fetch("/api/admin/faqs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          updated.map((item, idx) => ({ id: item.id, order: idx }))
        ),
      });
      if (!response.ok) throw new Error("Failed to save ordering");
    } catch (err: any) {
      console.error(err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl text-xs font-bold text-navy">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sora font-black text-navy text-2xl font-black">FAQs CMS</h1>
          <p className="text-muted text-[10px]">Author FAQs and change display hierarchies.</p>
        </div>
        <button
          onClick={() => {
            setEditingFaq(null);
            setQuestion("");
            setAnswer("");
            setIsOpen(true);
          }}
          className="btn-primary py-2.5 px-6 font-black flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add FAQ
        </button>
      </div>

      <div className="bg-white border border-border-custom rounded-3xl overflow-hidden shadow-sm">
        <div className="p-4 bg-bg-custom border-b border-border-custom text-muted text-[10px]">
          Use Up & Down arrows to visually reorder FAQs. Tiptap support is available for answers.
        </div>
        <div className="divide-y divide-border-custom">
          {faqs.map((faq, index) => (
            <div key={faq.id} className="p-5 hover:bg-bg-custom/30 transition-all flex items-start gap-4">
              {/* Order Controls */}
              <div className="flex flex-col gap-1 shrink-0 pt-1">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => handleMove(index, "up")}
                  className="p-1 hover:bg-white border border-border-custom rounded-lg disabled:opacity-30 disabled:pointer-events-none transition-all text-navy"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === faqs.length - 1}
                  onClick={() => handleMove(index, "down")}
                  className="p-1 hover:bg-white border border-border-custom rounded-lg disabled:opacity-30 disabled:pointer-events-none transition-all text-navy"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* FAQ Body */}
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    {faq.category}
                  </span>
                  <HelpCircle className="w-4 h-4 text-blue shrink-0" />
                  <h4 className="font-sora font-black text-navy text-sm">{faq.question}</h4>
                </div>
                <p className="text-muted font-bold text-xs leading-relaxed max-w-3xl pl-6">
                  {faq.answer}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-1 shrink-0">
                <button
                  onClick={() => handleEditClick(faq)}
                  className="p-2 hover:bg-white border border-border-custom rounded-xl text-navy transition-all"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(faq.id)}
                  className="p-2 hover:bg-red-50 border border-red-100 rounded-xl text-red-600 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {faqs.length === 0 && (
            <div className="text-center py-12 text-muted font-bold">
              No FAQs recorded. Add questions to get started!
            </div>
          )}
        </div>
      </div>

      {/* Editor Modal overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl relative space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-border-custom pb-3">
              <h3 className="font-sora font-black text-navy text-sm flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-blue" /> {editingFaq ? "Modify FAQ Entry" : "Create FAQ Entry"}
              </h3>
              <button onClick={() => setIsOpen(false)} className="text-muted hover:text-navy">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-bold text-navy">
              <div>
                <label className="block text-muted mb-1">Display Category</label>
                <input
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="General / Shipping / Requirements"
                  className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue"
                />
              </div>

              <div>
                <label className="block text-muted mb-1">Question</label>
                <input
                  type="text"
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Is the permit recognized in Germany?"
                  className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue"
                />
              </div>

              <div>
                <label className="block text-muted mb-1">Answer</label>
                <textarea
                  required
                  rows={4}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Yes, the driving permit booklet fully adheres to regulatory guidelines..."
                  className="w-full border border-border-custom bg-bg-custom rounded-xl p-3 outline-none focus:border-blue resize-none font-bold"
                />
              </div>

              <div className="flex gap-2 justify-end border-t border-border-custom pt-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="bg-bg-custom text-navy border border-border-custom font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-border-custom"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue hover:bg-navy text-white font-black text-xs px-6 py-2.5 rounded-xl transition-all shadow-md shadow-blue/10 flex items-center gap-1.5"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save FAQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
