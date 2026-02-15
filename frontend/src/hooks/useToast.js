import { useState, useCallback } from 'react';

/**
 * Custom hook for managing toast notifications.
 * Returns { toasts, addToast, removeToast }.
 */
export default function useToast() {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const addToast = useCallback((message, type = 'success', duration = 4000) => {
        const id = Date.now() + Math.random();
        setToasts(prev => [...prev, { id, message, type }]);
        if (duration > 0) {
            setTimeout(() => removeToast(id), duration);
        }
        return id;
    }, [removeToast]);

    return { toasts, addToast, removeToast };
}
