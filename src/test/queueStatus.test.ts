import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DONE_STATUS,
  DEFAULT_IN_PROGRESS_STATUS,
  DEFAULT_WAITING_STATUS,
  getQueueDisplayStatus,
  getQueueStage,
  getQueueStageMeta,
  QUEUE_STAGE_OPTIONS,
  resolveStageFromCustomStatus,
} from '../lib/queueStatus';

describe('queueStatus helpers', () => {
  it('defines the 3 requested stages in red, yellow, and green', () => {
    expect(QUEUE_STAGE_OPTIONS.map((o) => o.label)).toEqual([
      DEFAULT_WAITING_STATUS,
      DEFAULT_IN_PROGRESS_STATUS,
      DEFAULT_DONE_STATUS,
    ]);
    expect(getQueueStageMeta('WAITING').badgeClass).toContain('bg-rose-100');
    expect(getQueueStageMeta('IN_PROGRESS').badgeClass).toContain('bg-amber-100');
    expect(getQueueStageMeta('DONE').badgeClass).toContain('bg-emerald-100');
  });

  it('maps QueueStep values cleanly to the 3 stages', () => {
    expect(getQueueStage({ currentStep: 'WAITING' })).toBe('WAITING');
    expect(getQueueStage({ currentStep: 'SKETCH' })).toBe('IN_PROGRESS');
    expect(getQueueStage({ currentStep: 'LINEART' })).toBe('IN_PROGRESS');
    expect(getQueueStage({ currentStep: 'COLORING' })).toBe('IN_PROGRESS');
    expect(getQueueStage({ currentStep: 'DONE' })).toBe('DONE');
    expect(getQueueStage({ currentStep: 'WAITING', customStatus: 'เสร็จแล้ว' })).toBe('DONE');
    expect(getQueueStage({ currentStep: 'WAITING', customStatus: 'กำลังดำเนินงาน' })).toBe(
      'IN_PROGRESS'
    );
  });

  it('shows done label instead of waiting placeholder when currentStep is DONE', () => {
    expect(getQueueDisplayStatus({ currentStep: 'DONE', customStatus: 'รอคิว' })).toBe(
      DEFAULT_DONE_STATUS
    );
    expect(getQueueDisplayStatus({ currentStep: 'DONE', customStatus: 'กำลังดำเนินงาน' })).toBe(
      DEFAULT_DONE_STATUS
    );
    expect(getQueueDisplayStatus({ currentStep: 'DONE' })).toBe(DEFAULT_DONE_STATUS);
    expect(
      getQueueDisplayStatus({ currentStep: 'DONE', customStatus: 'ส่งไฟล์ผ่านไดรฟ์แล้ว 💖' })
    ).toBe('ส่งไฟล์ผ่านไดรฟ์แล้ว 💖');
  });

  it('resolves stage accurately from free-form custom status text', () => {
    expect(resolveStageFromCustomStatus('เสร็จแล้ว', 'IN_PROGRESS')).toBe('DONE');
    expect(resolveStageFromCustomStatus('ส่งไฟล์แล้วค่า 💖', 'WAITING')).toBe('DONE');
    expect(resolveStageFromCustomStatus('รอคิว', 'DONE')).toBe('WAITING');
    expect(resolveStageFromCustomStatus('กำลังดำเนินงาน', 'WAITING')).toBe('IN_PROGRESS');
    expect(resolveStageFromCustomStatus('ตัดเส้นเสร็จแล้ว รอลงสี', 'WAITING')).toBe('IN_PROGRESS');
    expect(resolveStageFromCustomStatus('ส่งงานผ่าน Google Drive แล้ว', 'DONE')).toBe('DONE');
  });
});
