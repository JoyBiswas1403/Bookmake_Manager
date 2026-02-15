import { AlertTriangle, X } from 'lucide-react';

/**
 * ConfirmDialog — Cinematic dark confirmation modal.
 */
export default function ConfirmDialog({ isOpen, message, onConfirm, onCancel }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-backdrop-in" onClick={onCancel} />

            {/* Dialog */}
            <div className="relative w-full max-w-sm animate-spring-in">
                <div className="glass-strong rounded-2xl shadow-2xl overflow-hidden">
                    <div className="px-6 py-5">
                        {/* Icon */}
                        <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
                            <AlertTriangle size={22} className="text-red-400" />
                        </div>

                        {/* Message */}
                        <h3 className="text-headline text-base text-[#E4E4E7] mb-2">Delete Bookmark</h3>
                        <p className="text-sm text-[#A1A1AA] leading-relaxed">{message}</p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 px-6 pb-5">
                        <button
                            onClick={onConfirm}
                            className="flex-1 py-2.5 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-500 transition shadow-lg shadow-red-500/20 cursor-pointer btn-press"
                        >
                            Delete
                        </button>
                        <button
                            onClick={onCancel}
                            className="flex-1 py-2.5 rounded-lg text-sm font-medium text-[#A1A1AA] bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.06] transition cursor-pointer btn-press"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
