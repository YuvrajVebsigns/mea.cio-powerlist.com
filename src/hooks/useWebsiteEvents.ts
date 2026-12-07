'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchWebsiteEvents } from '@/services/events.service';

export function useWebsiteEvents() {
  return useQuery({
    queryKey: ['website-events'],
    queryFn: () => fetchWebsiteEvents(),
  });
}
