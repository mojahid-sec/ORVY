import { useEffect } from 'react';
import { DailyCourseView } from '@/src/features/daily-course/index.ts';
import { recordModuleAccess } from '@/src/features/dashboard/index.ts';

export function DailyCoursePage() {
  useEffect(() => {
    void recordModuleAccess('daily-course', 'Daily English Course', '/daily-course');
  }, []);

  return <DailyCourseView />;
}
