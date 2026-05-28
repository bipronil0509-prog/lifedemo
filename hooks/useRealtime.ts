// hooks/useRealtime.ts
import { useEffect, useState } from 'react';
import { createClient } from '../lib/supabase/client';

export function useRealtime<T>(
  table: string,
  filter?: { column: string; value: any },
  onInsertOrUpdate?: (payload: T) => void
) {
  const [data, setData] = useState<T[]>([]);

  useEffect(() => {
    const supabase = createClient();
    const isMock = !process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (isMock) {
      // Simulate real-time database update via custom DOM events in mock mode
      const handleMockChange = (event: Event) => {
        const customEvent = event as CustomEvent;
        const { table: eventTable, eventType, newRow } = customEvent.detail;
        
        if (eventTable === table) {
          if (eventType === 'INSERT') {
            setData((prev) => [newRow, ...prev]);
            if (onInsertOrUpdate) onInsertOrUpdate(newRow);
          } else if (eventType === 'UPDATE') {
            setData((prev) =>
              prev.map((item: any) => (item.id === newRow.id ? newRow : item))
            );
            if (onInsertOrUpdate) onInsertOrUpdate(newRow);
          }
        }
      };

      window.addEventListener('supabase_mock_realtime', handleMockChange);
      return () => {
        window.removeEventListener('supabase_mock_realtime', handleMockChange);
      };
    }

    // Real Supabase Realtime channel setup
    let query = supabase.channel(`realtime:${table}`);
    
    const filterString = filter ? `${filter.column}=eq.${filter.value}` : undefined;

    query
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: table,
          filter: filterString,
        },
        (payload: any) => {
          const { eventType, new: newRow } = payload;
          if (eventType === 'INSERT') {
            setData((prev) => [newRow as T, ...prev]);
            if (onInsertOrUpdate) onInsertOrUpdate(newRow as T);
          } else if (eventType === 'UPDATE') {
            setData((prev) =>
              prev.map((item: any) => (item.id === (newRow as any).id ? (newRow as T) : item))
            );
            if (onInsertOrUpdate) onInsertOrUpdate(newRow as T);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(query);
    };
  }, [table, filter, onInsertOrUpdate]);

  return { data, setData };
}

/**
 * Utility helper to trigger simulated realtime events locally
 */
export function triggerMockRealtimeUpdate(table: string, eventType: 'INSERT' | 'UPDATE', newRow: any) {
  if (typeof window !== 'undefined') {
    const event = new CustomEvent('supabase_mock_realtime', {
      detail: { table, eventType, newRow }
    });
    window.dispatchEvent(event);
  }
}
