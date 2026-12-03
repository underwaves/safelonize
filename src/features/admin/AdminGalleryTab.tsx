import React, { useState } from 'react';
import { Button } from '../../components/common/Button';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { useToast } from '../../components/common/useToast';
import { useShopData } from '../../lib/useShopData';
import type { GalleryItem } from '../../lib/types';
import { ArtworkModal } from './ArtworkModal';

export const AdminGalleryTab: React.FC = () => {
  const { gallery, addGalleryItem, updateGalleryItem, deleteGalleryItem } = useShopData();
  const { showToast } = useToast();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingArt, setEditingArt] = useState<GalleryItem | null>(null);
  const [deletingArt, setDeletingArt] = useState<GalleryItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [descDrafts, setDescDrafts] = useState<Record<string, string>>({});
  const [savingDescId, setSavingDescId] = useState<string | null>(null);

  const getDraftDesc = (art: GalleryItem) => descDrafts[art.id] ?? (art.description ?? '');

  const clearDescDraft = (id: string) => {
    setDescDrafts((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleSaveDescription = async (art: GalleryItem) => {
    const nextDesc = getDraftDesc(art).trim();
    setSavingDescId(art.id);
    try {
      await updateGalleryItem(art.id, { description: nextDesc });
      clearDescDraft(art.id);
      showToast('บันทึกข้อความใต้ผลงานเรียบร้อยแล้วค่ะ ♡', 'heart');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถบันทึกข้อความได้ค่ะ';
      showToast(msg, 'error');
    } finally {
      setSavingDescId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingArt) return;
    setIsDeleting(true);
    try {
      await deleteGalleryItem(deletingArt.id);
      showToast('ลบผลงานเรียบร้อยแล้วค่ะ', 'info');
      setDeletingArt(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ไม่สามารถลบผลงานได้ค่ะ';
      showToast(msg, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/95 p-5 rounded-3xl border-2 border-pastel-pink-200 shadow-xs">
        <div>
          <h2 className="font-heading font-extrabold text-xl text-pastel-text-main">
            จัดการแกลเลอรีผลงาน (Gallery)
          </h2>
          <p className="text-xs font-body text-pastel-text-muted mt-0.5">
            อัปโหลด แก้ไข หรือลบภาพผลงานที่แสดงบนหน้าเว็บไซต์ ({gallery.length} ชิ้น)
          </p>
        </div>

        <Button
          variant="pink-accent"
          size="md"
          onClick={() => setShowAddModal(true)}
          icon={<span>📸</span>}
        >
          อัปโหลดผลงานใหม่
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {gallery.map((art) => {
          const draftDesc = getDraftDesc(art);
          const hasUnsavedDesc = draftDesc.trim() !== (art.description ?? '').trim();

          return (
            <div
              key={art.id}
              className="bg-white/95 rounded-2xl border-2 border-pastel-pink-200 overflow-hidden shadow-xs flex flex-col justify-between p-3.5"
            >
              <div>
                <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-pastel-pink-50/50 mb-3 border border-pastel-pink-100 flex items-center justify-center">
                  <img
                    src={art.imageUrl}
                    alt={art.title}
                    width={320}
                    height={320}
                    loading="lazy"
                    className="w-full h-full object-contain"
                  />
                  <span className="absolute top-2 left-2 text-xs font-cute font-bold bg-white/95 text-pastel-text-main px-2.5 py-0.5 rounded-full border border-pastel-pink-200">
                    {art.categoryLabel}
                  </span>
                </div>

                <h3 className="font-heading font-bold text-base text-pastel-text-main truncate">
                  {art.title}
                </h3>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleSaveDescription(art);
                  }}
                  className="mt-2 space-y-1.5"
                >
                  <label
                    htmlFor={`art-desc-${art.id}`}
                    className="block text-[11px] font-cute font-bold text-pastel-text-muted"
                  >
                    ข้อความใต้หมวดหมู่สเกล / คำอธิบาย:
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id={`art-desc-${art.id}`}
                      type="text"
                      maxLength={1000}
                      value={draftDesc}
                      onChange={(e) =>
                        setDescDrafts((prev) => ({
                          ...prev,
                          [art.id]: e.target.value,
                        }))
                      }
                      placeholder="พิมพ์คำอธิบายหรือเว้นว่างไว้..."
                      className="flex-1 min-w-0 min-h-[34px] px-2.5 py-1 rounded-xl bg-pastel-pink-50/60 border border-pastel-pink-200 text-xs font-body text-pastel-text-main focus:outline-none focus:ring-2 focus:ring-pastel-pink-500"
                    />
                    <button
                      type="submit"
                      disabled={savingDescId === art.id}
                      className={`min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-cute font-bold shrink-0 transition-colors ${
                        hasUnsavedDesc
                          ? 'bg-pastel-pink-600 hover:bg-pastel-pink-700 text-white shadow-xs'
                          : 'bg-pastel-pink-100 hover:bg-pastel-pink-200 text-pastel-text-main border border-pastel-pink-200'
                      }`}
                    >
                      {savingDescId === art.id ? '...' : '💾'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="mt-3 pt-2.5 border-t border-pastel-pink-100 flex items-center justify-between gap-2">
                <span className="text-xs font-cute text-pastel-text-muted">{art.createdAt}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingArt(art)}
                    className="min-h-[38px] text-xs font-cute text-pastel-pink-700 hover:text-white hover:bg-pastel-pink-600 bg-pastel-pink-50 border border-pastel-pink-200 px-3 py-1 rounded-xl transition-all shadow-2xs font-bold"
                  >
                    แก้ไข ✏️
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingArt(art)}
                    aria-label={`ลบผลงาน ${art.title}`}
                    className="min-h-[38px] text-xs font-cute font-bold text-rose-700 hover:bg-rose-50 border border-rose-200 px-3 py-1 rounded-xl transition-colors"
                  >
                    ลบ 🗑️
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Modal (keyed so state resets cleanly) */}
      {showAddModal && (
        <ArtworkModal
          key="add-artwork"
          isOpen={showAddModal}
          mode="add"
          onClose={() => setShowAddModal(false)}
          onSubmit={async (payload) => {
            await addGalleryItem(payload);
            showToast('เพิ่มผลงานใหม่ลงแกลเลอรีแล้วค่ะ ♡', 'heart');
          }}
        />
      )}

      {/* Edit Modal */}
      {editingArt && (
        <ArtworkModal
          key={`edit-${editingArt.id}`}
          isOpen={Boolean(editingArt)}
          mode="edit"
          initialItem={editingArt}
          onClose={() => setEditingArt(null)}
          onSubmit={async (payload) => {
            await updateGalleryItem(editingArt.id, payload);
            clearDescDraft(editingArt.id);
            showToast('บันทึกการแก้ไขผลงานเรียบร้อยแล้วค่ะ ♡', 'heart');
          }}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deletingArt)}
        title="ยืนยันการลบผลงาน"
        message={`ต้องการลบผลงาน "${deletingArt?.title ?? ''}" ออกจากแกลเลอรีใช่ไหมคะ?`}
        confirmLabel="ลบผลงาน"
        isDanger={true}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) setDeletingArt(null);
        }}
      />
    </div>
  );
};
