import React, { useState } from 'react';
import { Button } from '../../components/common/Button';
import { QueueStatusPill, RushBadge } from '../../components/common/Badge';
import {
  getQueueDisplayStatus,
  getQueueStage,
  getQueueStageMeta,
  resolveStageFromCustomStatus,
  type QueueStage,
} from '../../lib/queueStatus';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { useToast } from '../../components/common/useToast';
import { useShopData } from '../../lib/useShopData';
import type { QueueItem } from '../../lib/types';
import { QueueModal } from './QueueModal';
import { QueueStageSelectButton } from './QueueStageSelectButton';

export const AdminQueuesTab: React.FC = () => {
  const { queues, updateQueues } = useShopData();
  const { showToast } = useToast();

  const [showAddModal, setShowAddModal] = useState(false);
  const [deletingQueue, setDeletingQueue] = useState<QueueItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [statusDrafts, setStatusDrafts] = useState<Record<string, string>>({});
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const getDraftStatus = (q: QueueItem) => statusDrafts[q.id] ?? getQueueDisplayStatus(q);
  const getDraftNote = (q: QueueItem) => noteDrafts[q.id] ?? (q.publicNote ?? '');

  const clearStatusDraft = (id: string) => {
    setStatusDrafts((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const clearNoteDraft = (id: string) => {
    setNoteDrafts((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleSaveQueueDetails = async (q: QueueItem) => {
    const nextStatus = getDraftStatus(q).trim();
    const nextNote = getDraftNote(q).trim();
    if (!nextStatus) {
      showToast('กรุณากรอกข้อความสถานะก่อนบันทึกค่ะ', 'error');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    setSavingId(q.id);
    const updated = queues.map((item) => {
      if (item.id !== q.id) return item;
      const nextStage = resolveStageFromCustomStatus(nextStatus, getQueueStage(item));
      const stageMeta = getQueueStageMeta(nextStage);

      return {
        ...item,
        customStatus: nextStatus,
        publicNote: nextNote,
        currentStep: stageMeta.step,
        progressPercent: stageMeta.progressPercent,
        updatedAt: today,
      };
    });
    try {
      await updateQueues(updated);
      clearStatusDraft(q.id);
      clearNoteDraft(q.id);
      showToast('บันทึกสถานะและ Note เรียบร้อยแล้วค่ะ ♡', 'heart');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถอัปเดตข้อมูลคิวได้ค่ะ';
      showToast(msg, 'error');
    } finally {
      setSavingId(null);
    }
  };

  const handleChangeStage = async (q: QueueItem, nextStage: QueueStage) => {
    const today = new Date().toISOString().split('T')[0];
    const stageMeta = getQueueStageMeta(nextStage);
    const updated = queues.map((item) =>
      item.id === q.id
        ? {
            ...item,
            currentStep: stageMeta.step,
            customStatus: stageMeta.label,
            progressPercent: stageMeta.progressPercent,
            updatedAt: today,
          }
        : item
    );
    try {
      await updateQueues(updated);
      clearStatusDraft(q.id);
      showToast(`เปลี่ยนสถานะคิว ${q.queueCode} เป็น "${stageMeta.label}" แล้วค่ะ ${stageMeta.emoji}`, 'heart');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถเปลี่ยนสถานะคิวได้ค่ะ';
      showToast(msg, 'error');
    }
  };

  const handleToggleHidden = async (id: string, nextHidden: boolean) => {
    const updated = queues.map((q) => (q.id === id ? { ...q, isHidden: nextHidden } : q));
    try {
      await updateQueues(updated);
      showToast(nextHidden ? 'ซ่อนคิวจากหน้าสาธารณะแล้วค่ะ' : 'แสดงคิวบนหน้าสาธารณะแล้วค่ะ', 'info');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถอัปเดตสถานะซ่อนคิวได้ค่ะ';
      showToast(msg, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingQueue) return;
    setIsDeleting(true);
    try {
      await updateQueues(queues.filter((q) => q.id !== deletingQueue.id));
      showToast('ลบรายการคิวเรียบร้อยแล้วค่ะ', 'info');
      setDeletingQueue(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถลบคิวได้ค่ะ';
      showToast(msg, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const nextQueueCode = `Q-${String(queues.length + 1).padStart(3, '0')}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/95 p-5 rounded-3xl border-2 border-pastel-pink-200 shadow-xs">
        <div>
          <h2 className="font-heading font-extrabold text-xl text-pastel-text-main">
            จัดการรายการคิวงาน
          </h2>
          <p className="text-xs font-body text-pastel-text-muted mt-0.5">
            เลือกสถานะ 3 ระดับ หรือแก้ไขข้อความสถานะและ Note ของแต่ละคิวได้ตลอดเวลา
          </p>
        </div>

        <Button
          variant="pink-accent"
          size="md"
          onClick={() => setShowAddModal(true)}
          icon={<span>➕</span>}
        >
          เพิ่มคิวงานใหม่
        </Button>
      </div>

      <div className="space-y-3">
        {queues.map((q) => {
          const currentStage = getQueueStage(q);
          const draft = getDraftStatus(q);
          const draftNote = getDraftNote(q);
          const hasUnsavedChange =
            draft.trim() !== getQueueDisplayStatus(q) ||
            draftNote.trim() !== (q.publicNote ?? '').trim();

          return (
            <div
              key={q.id}
              className="bg-white/95 rounded-2xl border-2 border-pastel-pink-200 p-4 md:p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-cute font-bold text-sm bg-pastel-pink-200 text-pastel-text-main px-2.5 py-0.5 rounded-lg border border-pastel-pink-300">
                      {q.queueCode}
                    </span>
                    <h3 className="font-heading font-bold text-base text-pastel-text-main">
                      {q.clientHandle}
                    </h3>
                    {q.isRush && <RushBadge />}
                    <QueueStatusPill label={getQueueDisplayStatus(q)} stage={currentStage} />
                    {q.isHidden && (
                      <span className="text-xs font-cute font-bold bg-gray-200 text-gray-800 px-2.5 py-0.5 rounded-full">
                        ซ่อนจากสาธารณะ
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-body text-pastel-text-muted">
                    {q.serviceName} • อัปเดตล่าสุด: {q.updatedAt}
                  </p>
                  {q.publicNote && (
                    <p className="text-xs font-body text-pastel-pink-700 bg-pastel-pink-50 px-2.5 py-0.5 rounded-md inline-block">
                      Note: {q.publicNote}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <QueueStageSelectButton
                    stage={currentStage}
                    ariaLabel={`เลือกสถานะคิว ${q.queueCode}`}
                    onSelect={(nextStage) => handleChangeStage(q, nextStage)}
                  />

                  <button
                    type="button"
                    onClick={() => handleToggleHidden(q.id, !q.isHidden)}
                    className="min-h-[38px] px-3 py-1 text-xs font-cute font-bold rounded-lg bg-white border border-pastel-pink-300 text-pastel-text-main hover:bg-pastel-pink-50"
                  >
                    {q.isHidden ? '👁️ แสดงคิว' : '🙈 ซ่อนคิว'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeletingQueue(q)}
                    aria-label={`ลบคิว ${q.queueCode}`}
                    className="min-w-[38px] min-h-[38px] px-2 text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg text-xs font-cute font-bold"
                    title="ลบคิว"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              {/* Free-form custom status & Note editor */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSaveQueueDetails(q);
                }}
                className="space-y-2 pt-2 border-t border-pastel-pink-100"
              >
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <label
                    htmlFor={`status-input-${q.id}`}
                    className="text-xs font-cute font-bold text-pastel-text-main sm:w-28 shrink-0"
                  >
                    สถานะที่แสดง:
                  </label>
                  <input
                    id={`status-input-${q.id}`}
                    type="text"
                    maxLength={120}
                    value={draft}
                    onChange={(e) =>
                      setStatusDrafts((prev) => ({
                        ...prev,
                        [q.id]: e.target.value,
                      }))
                    }
                    placeholder="พิมพ์สถานะคิวได้เองตามใจชอบ..."
                    aria-label={`กำหนดสถานะคิว ${q.queueCode}`}
                    className="flex-1 min-w-0 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-pastel-pink-50/50 border border-pastel-pink-300 text-xs font-body text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-600"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <label
                    htmlFor={`note-input-${q.id}`}
                    className="text-xs font-cute font-bold text-pastel-text-main sm:w-28 shrink-0"
                  >
                    Note (เพิ่มเติม):
                  </label>
                  <input
                    id={`note-input-${q.id}`}
                    type="text"
                    maxLength={300}
                    value={draftNote}
                    onChange={(e) =>
                      setNoteDrafts((prev) => ({
                        ...prev,
                        [q.id]: e.target.value,
                      }))
                    }
                    placeholder="เช่น ส่งภาพสเก็ตช์แล้ว / เว้นว่างเพื่อไม่แสดง Note"
                    aria-label={`แก้ไข Note คิว ${q.queueCode}`}
                    className="flex-1 min-w-0 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-pastel-pink-50/50 border border-pastel-pink-300 text-xs font-body text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-600"
                  />
                  <button
                    type="submit"
                    disabled={savingId === q.id}
                    className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-cute font-bold transition-colors shrink-0 ${
                      hasUnsavedChange
                        ? 'bg-pastel-pink-600 hover:bg-pastel-pink-700 text-white shadow-xs'
                        : 'bg-pastel-pink-100 hover:bg-pastel-pink-200 text-pastel-text-main border border-pastel-pink-300'
                    }`}
                  >
                    {savingId === q.id ? 'กำลังบันทึก...' : '💾 บันทึก'}
                  </button>
                </div>
              </form>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <QueueModal
          key={`add-queue-${nextQueueCode}`}
          isOpen={showAddModal}
          defaultQueueCode={nextQueueCode}
          onClose={() => setShowAddModal(false)}
          onSubmit={async (payload) => {
            const today = new Date().toISOString().split('T')[0];
            const stageMeta = getQueueStageMeta(payload.stage);
            const newItem: QueueItem = {
              id: `q-${crypto.randomUUID()}`,
              queueCode: payload.queueCode,
              clientHandle: payload.clientHandle,
              serviceName: payload.serviceName,
              scaleType: payload.scaleType,
              characterCount: payload.characterCount,
              currentStep: stageMeta.step,
              customStatus: payload.customStatus,
              progressPercent: stageMeta.progressPercent,
              isRush: payload.isRush,
              isHidden: payload.isHidden,
              createdAt: today,
              updatedAt: today,
              publicNote: payload.publicNote,
              sortOrder: queues.length + 1,
            };
            await updateQueues([...queues, newItem]);
            showToast('เพิ่มคิวงานใหม่เรียบร้อยแล้วค่ะ ♡', 'heart');
          }}
        />
      )}

      <ConfirmModal
        isOpen={Boolean(deletingQueue)}
        title="ยืนยันการลบคิวงาน"
        message={`ต้องการลบคิว ${deletingQueue?.queueCode ?? ''} (${deletingQueue?.clientHandle ?? ''}) ใช่ไหมคะ?`}
        confirmLabel="ลบคิว"
        isDanger={true}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) setDeletingQueue(null);
        }}
      />
    </div>
  );
};
