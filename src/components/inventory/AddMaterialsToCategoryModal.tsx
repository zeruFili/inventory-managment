import React, { useEffect, useMemo, useState } from "react";
import { MaterialCategory } from "../../types";
import { useApp } from "../../context/AppContext";
import Modal from "../common/Modal";
import Icon from "../common/Icons";
import Badge from "../common/Badge";

interface AddMaterialsToCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  category: MaterialCategory | null;
}

export const AddMaterialsToCategoryModal: React.FC<AddMaterialsToCategoryModalProps> = ({
  isOpen,
  onClose,
  category,
}) => {
  const { materials, assignMaterialsToCategory } = useApp();
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      setSearch("");
      setSelectedIds([]);
    }
  }, [isOpen, category]);

  const candidates = useMemo(() => {
    if (!category) return [];
    const q = search.trim().toLowerCase();
    return materials.filter((mat) => {
      if (mat.category === category.name) return false;
      if (!q) return true;
      return (
        mat.name.toLowerCase().includes(q) ||
        mat.code.toLowerCase().includes(q) ||
        mat.brand.toLowerCase().includes(q) ||
        mat.category.toLowerCase().includes(q) ||
        mat.warehouse.toLowerCase().includes(q) ||
        mat.storageLocation.toLowerCase().includes(q)
      );
    });
  }, [materials, category, search]);

  if (!category) return null;

  const visibleAllSelected =
    candidates.length > 0 && candidates.every((mat) => selectedIds.includes(mat.id));

  const toggleMaterial = (materialId: string) => {
    setSelectedIds((prev) =>
      prev.includes(materialId)
        ? prev.filter((id) => id !== materialId)
        : [...prev, materialId]
    );
  };

  const toggleSelectAllVisible = () => {
    if (visibleAllSelected) {
      const visibleSet = new Set(candidates.map((mat) => mat.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...candidates.map((mat) => mat.id)])));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) return;
    const moved = assignMaterialsToCategory(selectedIds, category.name);
    if (moved > 0) {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Add Materials to ${category.name}`}
      subtitle="Select materials from the catalog to move into this category."
      badge="CATEGORY MANAGEMENT"
      maxWidth="3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Icon name="search" size={15} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, SKU, brand, category, or location..."
              className="w-full text-xs font-medium pl-9 pr-3 py-2 border border-gray-200 rounded-lg bg-gray-50/50 text-gray-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <button
            type="button"
            onClick={toggleSelectAllVisible}
            disabled={candidates.length === 0}
            className="px-3 py-2 text-xs font-bold text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            {visibleAllSelected ? "Clear Visible" : "Select All Visible"}
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto border border-gray-200 rounded-xl divide-y divide-gray-100">
          {candidates.map((mat) => {
            const isSelected = selectedIds.includes(mat.id);
            return (
              <label
                key={mat.id}
                className={`flex items-center gap-3 p-3 cursor-pointer transition-colors ${
                  isSelected ? "bg-emerald-50/60" : "bg-white hover:bg-gray-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleMaterial(mat.id)}
                  className="w-4 h-4 text-emerald-600 rounded border-gray-300 shrink-0"
                />
                <img
                  src={mat.imageUrl}
                  alt=""
                  className="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <strong className="text-xs font-bold text-gray-900 truncate">
                      {mat.name}
                    </strong>
                    <span className="text-[10px] font-mono text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                      {mat.code}
                    </span>
                    {mat.isArchived && (
                      <Badge tone="gray" size="sm" dot={false}>
                        Archived
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-500 mt-0.5">
                    <span className="font-semibold text-emerald-800">{mat.category}</span>
                    <span>·</span>
                    <span>{mat.brand}</span>
                    <span>·</span>
                    <span>{mat.warehouse}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                    Available
                  </span>
                  <strong className="text-xs font-bold text-gray-900">
                    {mat.physicallyAvailable}/{mat.totalOwned}
                  </strong>
                </div>
              </label>
            );
          })}

          {candidates.length === 0 && (
            <div className="py-12 text-center text-gray-400 bg-gray-50/50">
              <Icon name="box" size={28} className="mx-auto mb-2 opacity-40" />
              <strong className="block text-gray-700 text-xs">
                {search ? "No materials match your search" : "All materials are already in this category"}
              </strong>
              <span className="text-[11px]">
                {search ? "Try a different search term." : "Create a new material to add it here."}
              </span>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <span className="text-xs text-gray-500 font-medium">
            <strong className="text-emerald-950">{selectedIds.length}</strong> material
            {selectedIds.length === 1 ? "" : "s"} selected
          </span>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={selectedIds.length === 0}
              className="px-5 py-2 text-xs font-bold text-white bg-emerald-950 hover:bg-emerald-900 rounded-lg transition-colors shadow-xs disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Move to {category.name}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default AddMaterialsToCategoryModal;
