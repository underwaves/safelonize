import React, { useId, useState } from 'react';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../components/common/useToast';
import {
  DEFAULT_WAITING_STATUS,
  getQueueStageMeta,
  resolveStageFromCustomStatus,
  type QueueStage,
} from '../../lib/queueStatus';
import type { QueueItem } from '../../lib/types';
import { QueueStageSelectButton } from './QueueStageSelectButton';

interface QueueModalProps {
  isOpen: boolean;
  defaultQueueCode: string;
  onClose: () => void;
  onSubmit: (payload: {
    queueCode: string;
    clientHandle: string;
    serviceName: string;
    scaleType: QueueItem['scaleType'];
    characterCount: number;
    customStatus: string;
    stage: QueueStage;
    isRush: boolean;
    isHidden: boolean;
    publicNote: string;
  }) => Promise<void>;
}

export const QueueModal: React.FC<QueueModalProps> = ({
  isOpen,
  defaultQueueCode,
  onClose,
  onSubmit,
}) => {
  const { showToast } = useToast();
  const titleId = useId();
  const codeId = useId();
  const clientId = useId();
  const serviceId = useId();
  const scaleId = useId();
  const statusId = useId();
  const charCountId = useId();
  const rushId = useId();
  const hiddenId = useId();
  const noteId = useId();

  const [queueCode, setQueueCode] = useState(defaultQueueCode);
  const [clientHandle, setClientHandle] = useState('');
  const [serviceName, setServiceName] = useState('จิบิ SCALE 01 — ตัวละครเดี่ยว');
  const [scaleType, setScaleType] = useState<QueueItem['scaleType']>('SCALE_01');
  const [characterCount, setCharacterCount] = useState(1);
  const [stage, setStage] = useState<QueueStage>('WAITING');
  const [customStatus, setCustomStatus] = useState(DEFAULT_WAITING_STATUS);
  const [isRush, setIsRush] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [publicNote, setPublicNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queueCode.trim() || !clientHandle.trim() || !serviceName.trim() || !customStatus.trim()) {
      showToast('กรุณากรอกข้อมูลคิวและสถานะให้ครบถ้วนค่ะ', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const trimmedStatus = customStatus.trim();
      await onSubmit({
        queueCode: queueCode.trim(),
        clientHandle: clientHandle.trim(),
        serviceName: serviceName.trim(),
        scaleType,
        characterCount: Math.max(1, Math.min(50, Math.round(characterCount))),
        customStatus: trimmedStatus,
        stage: resolveStageFromCustomStatus(trimmedStatus, stage),
        isRush,
        isHidden,
        publicNote: publicNote.trim(),
      });
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถบันทึกคิวงานได้ค่ะ';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isSaving) onClose();
      }}
      titleId={titleId}
      maxWidthClass="max-w-lg"
      panelClassName="bg-white rounded-3xl border-2 border-pastel-pink-300 p-6 shadow-fluffy max-h-[90vh] overflow-y-auto"
      closeLabel="ปิดหน้าต่างเพิ่มคิวงาน"
    >
      <h3
        id={titleId}
        className="font-heading font-extrabold text-xl text-pastel-text-main mb-4 text-center pr-8"
      >
        เพิ่มคิวงานใหม่ ⏳
      </h3>

      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <div>
          <label htmlFor={codeId} className="block font-cute font-bold text-pastel-text-main mb-1">
            รหัสคิว <span className="text-pastel-pink-600">*</span>
          </label>
          <input
            id={codeId}
            type="text"
            required
            maxLength={60}
            value={queueCode}
            onChange={(e) => setQueueCode(e.target.value)}
            className="w-full min-h-[42px] px-3.5 py-2 bg-pastel-pink-50/50 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
          />
        </div>

        <div>
          <label htmlFor={clientId} className="block font-cute font-bold text-pastel-text-main mb-1">
            ชื่อเล่น / แฮนเดิลลูกค้า (แสดงต่อสาธารณะ) <span className="text-pastel-pink-600">*</span>
          </label>
          <input
            id={clientId}
            type="text"
            required
            maxLength={100}
            placeholder="เช่น K. Mew*** หรือ @sugar"
            value={clientHandle}
            onChange={(e) => setClientHandle(e.target.value)}
            className="w-full min-h-[42px] px-3.5 py-2 bg-pastel-pink-50/50 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
          />
        </div>

        <div>
          <label htmlFor={serviceId} className="block font-cute font-bold text-pastel-text-main mb-1">
            รายละเอียดบริการ <span className="text-pastel-pink-600">*</span>
          </label>
          <input
            id={serviceId}
            type="text"
            required
            maxLength={160}
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            className="w-full min-h-[42px] px-3.5 py-2 bg-pastel-pink-50/50 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
          />
        </div>

        <div className="space-y-2">
          <div>
            <span className="block font-cute font-bold text-pastel-text-main mb-1">
              ระดับสถานะ (เลือก 3 สถานะ)
            </span>
            <QueueStageSelectButton
              stage={stage}
              ariaLabel="เลือกระดับสถานะคิวใหม่"
              menuAlign="left"
              onSelect={(nextStage) => {
                setStage(nextStage);
                setCustomStatus(getQueueStageMeta(nextStage).label);
              }}
            />
          </div>

          <div>
            <label htmlFor={statusId} className="block font-cute font-bold text-pastel-text-main mb-1">
              ข้อความสถานะที่แสดง (พิมพ์กำหนดเองได้อิสระ) <span className="text-pastel-pink-600">*</span>
            </label>
            <input
              id={statusId}
              type="text"
              required
              maxLength={120}
              placeholder="เช่น รอคิว, กำลังดำเนินงาน, ส่งไฟล์แล้ว 💖"
              value={customStatus}
              onChange={(e) => setCustomStatus(e.target.value)}
              className="w-full min-h-[42px] px-3.5 py-2 bg-pastel-pink-50/50 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label htmlFor={scaleId} className="block font-cute font-bold text-pastel-text-main mb-1">
              สเกล
            </label>
            <select
              id={scaleId}
              value={scaleType}
              onChange={(e) => setScaleType(e.target.value as QueueItem['scaleType'])}
              className="w-full min-h-[42px] px-3 py-2 bg-pastel-pink-50/50 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
            >
              <option value="SCALE_01">SCALE 01 (จิบิตัวหด)</option>
              <option value="SCALE_02">SCALE 02 (จิบิตัวใหญ่ขึ้น)</option>
              <option value="OTHER">อื่น ๆ / ฟอร์ม / แต่งแอค</option>
            </select>
          </div>

          <div>
            <label htmlFor={charCountId} className="block font-cute font-bold text-pastel-text-main mb-1">
              จำนวนตัวละคร
            </label>
            <input
              id={charCountId}
              type="number"
              min={1}
              max={50}
              value={characterCount}
              onChange={(e) => setCharacterCount(Number(e.target.value) || 1)}
              className="w-full min-h-[42px] px-3 py-2 bg-pastel-pink-50/50 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <label htmlFor={rushId} className="inline-flex items-center gap-2 font-cute font-bold text-pastel-text-main cursor-pointer">
            <input
              id={rushId}
              type="checkbox"
              checked={isRush}
              onChange={(e) => setIsRush(e.target.checked)}
              className="w-4 h-4 rounded accent-pastel-pink-600"
            />
            <span>เป็นงานเร่ง (Rush Order ⚡)</span>
          </label>

          <label htmlFor={hiddenId} className="inline-flex items-center gap-2 font-cute font-bold text-pastel-text-main cursor-pointer">
            <input
              id={hiddenId}
              type="checkbox"
              checked={isHidden}
              onChange={(e) => setIsHidden(e.target.checked)}
              className="w-4 h-4 rounded accent-pastel-pink-600"
            />
            <span>ซ่อนจากหน้าเว็บสาธารณะ 🙈</span>
          </label>
        </div>

        <div>
          <label htmlFor={noteId} className="block font-cute font-bold text-pastel-text-main mb-1">
            ข้อความอัปเดตเพิ่มเติม (ไม่บังคับ)
          </label>
          <input
            id={noteId}
            type="text"
            maxLength={300}
            placeholder="เช่น ส่งภาพร่างให้ตรวจแล้วค่ะ"
            value={publicNote}
            onChange={(e) => setPublicNote(e.target.value)}
            className="w-full min-h-[42px] px-3.5 py-2 bg-pastel-pink-50/50 rounded-xl border border-pastel-pink-300 text-pastel-text-main"
          />
        </div>

        <div className="pt-3 flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="md"
            className="flex-1"
            onClick={onClose}
            disabled={isSaving}
          >
            ยกเลิก
          </Button>
          <Button type="submit" variant="pink-accent" size="md" className="flex-1" isLoading={isSaving}>
            💾 เพิ่มคิวงาน
          </Button>
        </div>
      </form>
    </Modal>
  );
};
