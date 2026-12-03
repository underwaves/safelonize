import type { QueueItem, QueueStep } from './types';

export type QueueStage = 'WAITING' | 'IN_PROGRESS' | 'DONE';

export interface QueueStageOption {
  stage: QueueStage;
  label: string;
  emoji: string;
  step: QueueStep;
  progressPercent: number;
  badgeClass: string;
  dotClass: string;
}

export const DEFAULT_WAITING_STATUS = 'รอคิว';
export const DEFAULT_IN_PROGRESS_STATUS = 'กำลังดำเนินงาน';
export const DEFAULT_DONE_STATUS = 'เสร็จแล้ว';

export const QUEUE_STAGE_OPTIONS: readonly QueueStageOption[] = [
  {
    stage: 'WAITING',
    label: DEFAULT_WAITING_STATUS,
    emoji: '⏳',
    step: 'WAITING',
    progressPercent: 10,
    badgeClass: 'bg-rose-100 text-rose-900 border-rose-300 hover:bg-rose-200/70',
    dotClass: 'bg-rose-600',
  },
  {
    stage: 'IN_PROGRESS',
    label: DEFAULT_IN_PROGRESS_STATUS,
    emoji: '🎨',
    step: 'COLORING',
    progressPercent: 50,
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200/70',
    dotClass: 'bg-amber-500',
  },
  {
    stage: 'DONE',
    label: DEFAULT_DONE_STATUS,
    emoji: '💖',
    step: 'DONE',
    progressPercent: 100,
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200/70',
    dotClass: 'bg-emerald-600',
  },
] as const;

const STAGE_MAP: Record<QueueStage, QueueStageOption> = {
  WAITING: QUEUE_STAGE_OPTIONS[0],
  IN_PROGRESS: QUEUE_STAGE_OPTIONS[1],
  DONE: QUEUE_STAGE_OPTIONS[2],
};

const NON_DONE_DEFAULT_STATUSES = new Set([
  'รอคิว',
  'รอเริ่มคิวงาน',
  'รอเริ่มคิวงาน ⏳',
  'กำลังดำเนินการ',
  'กำลังดำเนินงาน',
  'กำลังสเก็ตช์ภาพ',
  'กำลังตัดเส้น',
  'กำลังลงสี',
]);

const EXPLICIT_DONE_RE =
  /^(?:เสร็จ(?:สิ้น)?(?:แล้ว|เรียบร้อย)?|ส่ง(?:ไฟล์|งาน)(?:เรียบร้อย)?(?:แล้ว)?|done|completed?)(?:\s|[!♡💖✨]|ค่ะ|ค่า|คะ|จ้า|นะ|นะคะ)*$/iu;

const EXPLICIT_WAITING_RE =
  /^(?:รอคิว|รอเริ่มคิวงาน)(?:\s|[⏳🌸]|ค่ะ|ค่า|คะ)*$/iu;

const EXPLICIT_IN_PROGRESS_RE =
  /^(?:กำลังดำเนิน(?:การ|งาน)|กำลังสเก็ตช์(?:ภาพ)?|กำลังตัดเส้น|กำลังลงสี)(?:\s|⏳|🎨|✏️|✒️|🌸|ค่ะ|ค่า|คะ)*$/iu;

export function getQueueStage(
  queue: Pick<QueueItem, 'currentStep' | 'customStatus'>
): QueueStage {
  if (queue.currentStep === 'DONE') return 'DONE';
  if (isExplicitDoneStatus(queue.customStatus)) return 'DONE';
  if (queue.currentStep === 'WAITING') {
    if (isExplicitInProgressStatus(queue.customStatus)) return 'IN_PROGRESS';
    return 'WAITING';
  }
  return 'IN_PROGRESS';
}

export function getQueueStageMeta(stage: QueueStage): QueueStageOption {
  return STAGE_MAP[stage];
}

export function isExplicitDoneStatus(status?: string): boolean {
  const trimmed = status?.trim() ?? '';
  if (!trimmed) return false;
  return EXPLICIT_DONE_RE.test(trimmed);
}

export function isExplicitWaitingStatus(status?: string): boolean {
  const trimmed = status?.trim() ?? '';
  if (!trimmed) return false;
  return EXPLICIT_WAITING_RE.test(trimmed);
}

export function isExplicitInProgressStatus(status?: string): boolean {
  const trimmed = status?.trim() ?? '';
  if (!trimmed) return false;
  return EXPLICIT_IN_PROGRESS_RE.test(trimmed);
}

export function resolveStageFromCustomStatus(
  status: string,
  currentStage: QueueStage
): QueueStage {
  if (isExplicitDoneStatus(status)) return 'DONE';
  if (isExplicitWaitingStatus(status)) return 'WAITING';
  if (isExplicitInProgressStatus(status)) return 'IN_PROGRESS';
  if (currentStage === 'WAITING') return 'IN_PROGRESS';
  return currentStage;
}

export function getQueueDisplayStatus(
  queue: Pick<QueueItem, 'customStatus' | 'currentStep'>
): string {
  const custom = queue.customStatus?.trim();
  const stage = getQueueStage(queue);

  if (stage === 'DONE') {
    if (!custom || NON_DONE_DEFAULT_STATUSES.has(custom)) {
      return DEFAULT_DONE_STATUS;
    }
    return custom;
  }

  if (custom) return custom;
  return getQueueStageMeta(stage).label;
}
