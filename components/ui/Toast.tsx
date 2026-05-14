import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Animated, View, Pressable } from 'react-native';
import { CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react-native';
import { Body, Label } from './Text';
import { Icon } from './Icon';
import { cn } from '@/lib/utils';
import { haptic } from '@/lib/haptics';

export type ToastKind = 'info' | 'success' | 'warning' | 'error';

export type Toast = {
  id: number;
  kind: ToastKind;
  title?: string;
  message: string;
  /** ms to auto-dismiss; 0 = stay until tapped. */
  durationMs?: number;
};

type ToastContextValue = {
  show: (toast: Omit<Toast, 'id'>) => number;
  dismiss: (id: number) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);
let nextId = 1;

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timeouts = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const handle = timeouts.current.get(id);
    if (handle) {
      clearTimeout(handle);
      timeouts.current.delete(id);
    }
  }, []);

  const show: ToastContextValue['show'] = useCallback(
    (input) => {
      const id = nextId++;
      const toast: Toast = {
        id,
        kind: input.kind,
        title: input.title,
        message: input.message,
        durationMs: input.durationMs ?? 4000,
      };
      setToasts((prev) => [...prev, toast]);

      // Haptic mapped to kind
      if (toast.kind === 'success') haptic.success();
      else if (toast.kind === 'error') haptic.error();
      else if (toast.kind === 'warning') haptic.warning();
      else haptic.light();

      if (toast.durationMs && toast.durationMs > 0) {
        const handle = setTimeout(() => dismiss(id), toast.durationMs);
        timeouts.current.set(id, handle);
      }
      return id;
    },
    [dismiss],
  );

  useEffect(() => {
    return () => {
      timeouts.current.forEach((h) => clearTimeout(h));
      timeouts.current.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <View
        pointerEvents="box-none"
        className="absolute left-0 right-0 bottom-24 px-5 gap-2"
      >
        {toasts.map((t) => (
          <ToastView key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
        ))}
      </View>
    </ToastContext.Provider>
  );
}

function ToastView({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const slide = useRef(new Animated.Value(40)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slide, { toValue: 0, duration: 160, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 160, useNativeDriver: true }),
    ]).start();
  }, [slide, opacity]);

  const iconByKind = {
    info: Info,
    success: CheckCircle2,
    warning: AlertTriangle,
    error: XCircle,
  };

  // All toasts share the brutalist surface; the icon + accent border tells you kind.
  const borderByKind: Record<ToastKind, string> = {
    info: 'border-fg dark:border-d-fg',
    success: 'border-success dark:border-d-success',
    warning: 'border-warning dark:border-d-warning',
    error: 'border-destructive dark:border-d-destructive',
  };

  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={{ transform: [{ translateY: slide }], opacity }}
    >
      <Pressable
        onPress={onDismiss}
        android_ripple={{ color: 'transparent' }}
        className={cn(
          'bg-surface dark:bg-d-surface border-2 p-4 flex-row items-start gap-3',
          borderByKind[toast.kind],
        )}
      >
        <Icon icon={iconByKind[toast.kind]} size={20} />
        <View className="flex-1">
          {toast.title ? <Label className="mb-1">{toast.title}</Label> : null}
          <Body>{toast.message}</Body>
        </View>
      </Pressable>
    </Animated.View>
  );
}
