import { CheckCircle, XCircle, AlertTriangle, Info, X, Undo2 } from 'lucide-react';

/**
 * ToastContainer — Bottom-right stacking toasts with Figmenta dark theme.
 * Auto-dismiss after 3s. Supports undo action on delete toasts.
 */
export default function ToastContainer({ toasts, onDismiss }) {
    if (!toasts.length) return null;

    const iconMap = {
        success: <CheckCircle size={16} className="text-emerald-400" />,
        error: <XCircle size={16} className="text-red-400" />,
        warning: <AlertTriangle size={16} className="text-amber-400" />,
        info: <Info size={16} className="text-blue-400" />,
    };

    const borderMap = {
        success: 'border-emerald-500/20',
        error: 'border-red-500/20',
        warning: 'border-amber-500/20',
        info: 'border-blue-500/20',
    };

    return (
        <div className="fixed bottom-5 right-5 z-[60] space-y-2 max-w-sm" aria-live="polite">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={`flex items-start gap-3 px-4 py-3 rounded-xl border bg-[#0A0A0A]/95 backdrop-blur-md shadow-xl text-sm animate-slide-up
            ${borderMap[toast.type] || borderMap.info}`}
                >
                    <div className="flex-shrink-0 mt-0.5">{iconMap[toast.type] || iconMap.info}</div>
                    <div className="flex-1 min-w-0">
                        <span className="text-[#E4E4E7] text-sm">{toast.message}</span>
                        {toast.onUndo && (
                            <button
                                onClick={toast.onUndo}
                                className="ml-2 inline-flex items-center gap-1 font-medium text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
                            >
                                <Undo2 size={12} />
                                Undo
                            </button>
                        )}
                    </div>
                    <button
                        onClick={() => onDismiss(toast.id)}
                        className="flex-shrink-0 p-0.5 rounded hover:bg-white/[0.06] text-[#52525B] hover:text-[#A1A1AA] transition cursor-pointer"
                    >
                        <X size={14} />
                    </button>
                </div>
            ))}
        </div>
    );
}
