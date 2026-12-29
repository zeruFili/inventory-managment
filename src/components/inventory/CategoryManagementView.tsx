import React, { useEffect, useMemo, useState } from "react";
import { Material, MaterialCategory, MaterialCondition } from "../../types";
import { useApp } from "../../context/AppContext";
import Icon from "../common/Icons";
import Badge from "../common/Badge";
import Modal from "../common/Modal";
import CategoryModal from "./CategoryModal";
import AddMaterialsToCategoryModal from "./AddMaterialsToCategoryModal";
import MaterialModal from "./MaterialModal";

const getConditionTone = (
  condition: MaterialCondition
): "green" | "lime" | "yellow" | "red" => {
  if (condition === "New" || condition === "Excellent") return "green";
  if (condition === "Good") return "lime";
  if (condition === "Fair") return "yellow";
  return "red";
};

export const CategoryManagementView: React.FC = () => {
  const { categories, materials, can, deleteCategory, removeMaterialFromCategory } = useApp();

  const orderedCategories = useMemo(
    () => [
      ...categories.filter((c) => !c.isSystem),
      ...categories.filter((c) => c.isSystem),
    ],
    [categories]
  );

  const systemCategoryName =
    categories.find((c) => c.isSystem)?.name || "Uncategorized";

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    () => categories.find((c) => !c.isSystem)?.id || categories[0]?.id || ""
  );
  const [categorySearch, setCategorySearch] = useState("");
  const [materialSearch, setMaterialSearch] = useState("");

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<MaterialCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MaterialCategory | null>(null);
  const [isAddMaterialsOpen, setIsAddMaterialsOpen] = useState(false);
  const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);
  const [materialToEdit, setMaterialToEdit] = useState<Material | null>(null);

  useEffect(() => {
    if (!categories.some((c) => c.id === selectedCategoryId)) {
      setSelectedCategoryId(
        categories.find((c) => !c.isSystem)?.id || categories[0]?.id || ""
      );
    }
  }, [categories, selectedCategoryId]);

  const selectedCategory =
    categories.find((c) => c.id === selectedCategoryId) || null;

  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return orderedCategories;
    return orderedCategories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q)
    );
  }, [orderedCategories, categorySearch]);

  const categoryMaterials = useMemo(() => {
    if (!selectedCategory) return [];
    const q = materialSearch.trim().toLowerCase();
    return materials.filter((mat) => {
      if (mat.category !== selectedCategory.name) return false;
      if (!q) return true;
      return (
        mat.name.toLowerCase().includes(q) ||
        mat.code.toLowerCase().includes(q) ||
        mat.brand.toLowerCase().includes(q) ||
        mat.storageLocation.toLowerCase().includes(q)
      );
    });
  }, [materials, selectedCategory, materialSearch]);

  const nonSystemCategories = categories.filter((c) => !c.isSystem);
  const uncategorizedCount = materials.filter(
    (m) => m.category === systemCategoryName
  ).length;
  const emptyCategories = nonSystemCategories.filter(
    (c) => !materials.some((m) => m.category === c.name)
  ).length;

  const getCategoryMaterialCount = (categoryName: string) =>
    materials.filter((m) => m.category === categoryName).length;

  const deleteTargetMaterialCount = deleteTarget
    ? getCategoryMaterialCount(deleteTarget.name)
    : 0;

  if (!can("manage_categories")) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center shadow-2xs">
        <Icon name="shield" size={32} className="mx-auto text-gray-300 mb-2" />
        <h2 className="text-base font-bold text-gray-900 font-display">
          Administrator or General Management access required
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          Only administrators and general management can create, update, or delete material categories.
        </p>
      </div>
    );
  }

  const openCreateCategory = () => {
    setCategoryToEdit(null);
    setIsCategoryModalOpen(true);
  };

  const openEditCategory = (category: MaterialCategory) => {
    setCategoryToEdit(category);
    setIsCategoryModalOpen(true);
  };

  const openNewMaterial = () => {
    setMaterialToEdit(null);
    setIsMaterialModalOpen(true);
  };

  const openEditMaterial = (material: Material) => {
    setMaterialToEdit(material);
    setIsMaterialModalOpen(true);
  };

  const handleRemoveMaterial = (material: Material) => {
    if (!selectedCategory) return;
    if (
      window.confirm(
        `Remove "${material.name}" from ${selectedCategory.name}? It will be moved to ${systemCategoryName}.`
      )
    ) {
      removeMaterialFromCategory(material.id);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const deleted = deleteCategory(deleteTarget.id);
    if (deleted) {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-gray-100">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold tracking-wider text-emerald-800 uppercase bg-emerald-50 border border-emerald-200/60 px-2.5 py-0.5 rounded-full">
              ADMINISTRATION · INVENTORY & STOCK MANAGEMENT
            </span>
            <span className="text-[11px] font-bold tracking-wider text-amber-900 uppercase bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-full">
              ADMIN & GENERAL MANAGEMENT
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 font-display mt-1">
            Category Management
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Create, update, and delete material categories, and manage which materials are assigned to each category.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={openCreateCategory}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-950 rounded-lg hover:bg-emerald-900 transition-colors shadow-xs"
          >
            <Icon name="plus" size={14} />
            New Category
          </button>
        </div>
      </div>

      {/* KPI Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
            Material Categories
          </span>
          <strong className="text-2xl font-bold text-gray-900 font-display mt-1 block">
            {nonSystemCategories.length}
          </strong>
          <span className="text-[11px] text-gray-500 mt-1 block font-medium">
            {categories.length} total incl. {systemCategoryName}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
            Total Materials
          </span>
          <strong className="text-2xl font-bold text-emerald-950 font-display mt-1 block">
            {materials.length}
          </strong>
          <span className="text-[11px] text-emerald-700 mt-1 block font-semibold">
            Registered in the catalog
          </span>
        </div>

        <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
            Uncategorized Materials
          </span>
          <strong className="text-2xl font-bold text-amber-950 font-display mt-1 block">
            {uncategorizedCount}
          </strong>
          <span className="text-[11px] text-amber-800 mt-1 block font-medium">
            Waiting for category assignment
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 block">
            Empty Categories
          </span>
          <strong className="text-2xl font-bold text-rose-800 font-display mt-1 block">
            {emptyCategories}
          </strong>
          <span className="text-[11px] text-gray-500 mt-1 block font-medium">
            Categories with no materials
          </span>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Category List */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-gray-100 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-gray-900 font-display">
                  Categories
                </h2>
                <p className="text-[11px] text-gray-500">
                  Select a category to manage its assigned materials.
                </p>
              </div>
              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                {filteredCategories.length} shown
              </span>
            </div>
            <div className="relative">
              <Icon name="search" size={14} className="absolute left-3 top-2.5 text-gray-400" />
              <input
                type="text"
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                placeholder="Search categories..."
                className="w-full text-xs font-medium pl-8 pr-3 py-2 border border-gray-200 rounded-lg bg-gray-50/50 text-gray-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-gray-100 max-h-[620px] overflow-y-auto">
            {filteredCategories.map((cat) => {
              const isSelected = selectedCategory?.id === cat.id;
              const count = getCategoryMaterialCount(cat.name);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategoryId(cat.id);
                    setMaterialSearch("");
                  }}
                  className={`w-full text-left p-3.5 transition-colors ${
                    isSelected
                      ? "bg-emerald-50/70 border-l-4 border-l-emerald-700"
                      : "bg-white hover:bg-gray-50 border-l-4 border-l-transparent"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <strong
                          className={`text-xs font-bold ${
                            isSelected ? "text-emerald-950" : "text-gray-900"
                          }`}
                        >
                          {cat.name}
                        </strong>
                        {cat.isSystem && (
                          <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500 bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded">
                            System
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-500 line-clamp-2 mt-0.5">
                        {cat.description || "No description provided."}
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 font-mono ${
                        count > 0
                          ? "bg-emerald-100 text-emerald-900 border border-emerald-200"
                          : "bg-gray-100 text-gray-500 border border-gray-200"
                      }`}
                    >
                      {count}
                    </span>
                  </div>
                </button>
              );
            })}

            {filteredCategories.length === 0 && (
              <div className="p-8 text-center text-gray-400">
                <Icon name="tag" size={24} className="mx-auto mb-2 opacity-40" />
                <strong className="block text-xs text-gray-700">
                  No categories match your search
                </strong>
                <span className="text-[11px]">Try a different search term.</span>
              </div>
            )}
          </div>
        </div>

        {/* Category Detail */}
        <div className="lg:col-span-8 space-y-4">
          {selectedCategory ? (
            <>
              <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        Category
                      </span>
                      {selectedCategory.isSystem && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-600 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded">
                          System Fallback
                        </span>
                      )}
                      <span className="text-[10px] font-mono text-gray-400">
                        {selectedCategory.id}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 font-display mt-1">
                      {selectedCategory.name}
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5 max-w-2xl">
                      {selectedCategory.description || "No description provided for this category."}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-400 mt-2">
                      <span>
                        Created by <strong className="text-gray-600">{selectedCategory.createdBy}</strong> on{" "}
                        {selectedCategory.createdAt}
                      </span>
                      {selectedCategory.updatedAt && (
                        <span>
                          Updated by{" "}
                          <strong className="text-gray-600">
                            {selectedCategory.updatedBy || "Administrator"}
                          </strong>{" "}
                          on {selectedCategory.updatedAt}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!selectedCategory.isSystem && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditCategory(selectedCategory)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <Icon name="edit" size={13} />
                          Edit Category
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(selectedCategory)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors"
                        >
                          <Icon name="trash" size={13} />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-bold text-gray-900">
                      {getCategoryMaterialCount(selectedCategory.name)} material
                      {getCategoryMaterialCount(selectedCategory.name) === 1 ? "" : "s"} assigned
                    </span>
                    {selectedCategory.isSystem && (
                      <span className="text-[11px] text-gray-500">
                        Materials removed from other categories are moved here.
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddMaterialsOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                    >
                      <Icon name="plus" size={13} />
                      Add to Category
                    </button>
                    <button
                      type="button"
                      onClick={openNewMaterial}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-950 hover:bg-emerald-900 rounded-lg transition-colors shadow-xs"
                    >
                      <Icon name="plus" size={13} />
                      New Material
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 font-display">
                      Materials in {selectedCategory.name}
                    </h3>
                    <p className="text-[11px] text-gray-500">
                      Add, edit, or remove materials from this category.
                    </p>
                  </div>
                  <div className="relative sm:w-64">
                    <Icon name="search" size={14} className="absolute left-3 top-2.5 text-gray-400" />
                    <input
                      type="text"
                      value={materialSearch}
                      onChange={(e) => setMaterialSearch(e.target.value)}
                      placeholder="Search materials..."
                      className="w-full text-xs font-medium pl-8 pr-3 py-2 border border-gray-200 rounded-lg bg-gray-50/50 text-gray-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[680px]">
                    <thead className="bg-gray-50/80 border-b border-gray-200 text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                      <tr>
                        <th className="py-3 px-4">Material</th>
                        <th className="py-3 px-3">Brand & Location</th>
                        <th className="py-3 px-3 text-center">Stock</th>
                        <th className="py-3 px-3">Condition</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {categoryMaterials.map((mat) => (
                        <tr key={mat.id} className="hover:bg-emerald-50/20 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={mat.imageUrl}
                                alt=""
                                className="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <strong className="text-xs font-bold text-gray-900">
                                    {mat.name}
                                  </strong>
                                  {mat.isArchived && (
                                    <Badge tone="gray" size="sm" dot={false}>
                                      Archived
                                    </Badge>
                                  )}
                                </div>
                                <span className="text-[10px] text-gray-500 font-mono">
                                  {mat.code}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-3">
                            <span className="text-gray-900 font-semibold block">
                              {mat.brand}
                            </span>
                            <span className="text-[10px] text-gray-400">
                              {mat.warehouse} · {mat.storageLocation}
                            </span>
                          </td>

                          <td className="py-3 px-3 text-center">
                            <strong className="text-emerald-800 font-display block">
                              {mat.physicallyAvailable} avail
                            </strong>
                            <span className="text-[10px] text-gray-400">
                              of {mat.totalOwned} owned
                            </span>
                          </td>

                          <td className="py-3 px-3">
                            <Badge tone={getConditionTone(mat.physicalCondition)} size="sm">
                              {mat.physicalCondition}
                            </Badge>
                          </td>

                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditMaterial(mat)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 rounded-lg transition-colors"
                                title="Edit Material"
                              >
                                <Icon name="edit" size={12} />
                                <span>Edit</span>
                              </button>
                              {!selectedCategory.isSystem && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMaterial(mat)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 rounded-lg transition-colors"
                                  title={`Remove from ${selectedCategory.name}`}
                                >
                                  <Icon name="close" size={12} />
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}

                      {categoryMaterials.length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-12 text-center">
                            <div className="max-w-xs mx-auto space-y-2">
                              <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
                                <Icon name="box" size={20} />
                              </div>
                              <h4 className="text-xs font-bold text-gray-800">
                                {materialSearch
                                  ? "No materials match your search"
                                  : "No materials in this category yet"}
                              </h4>
                              <p className="text-[11px] text-gray-500">
                                {materialSearch
                                  ? "Try a different search term."
                                  : "Assign existing materials or register a new material in this category."}
                              </p>
                              {!materialSearch && (
                                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                                  <button
                                    type="button"
                                    onClick={() => setIsAddMaterialsOpen(true)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                                  >
                                    <Icon name="plus" size={12} />
                                    Add to Category
                                  </button>
                                  <button
                                    type="button"
                                    onClick={openNewMaterial}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-emerald-950 hover:bg-emerald-900 rounded-lg transition-colors shadow-2xs"
                                  >
                                    <Icon name="plus" size={12} />
                                    New Material
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs p-10 text-center text-gray-400">
              <Icon name="tag" size={30} className="mx-auto mb-2 opacity-40" />
              <strong className="block text-gray-700 text-sm">
                Select a category
              </strong>
              <span className="text-xs">Choose a category to view its materials.</span>
            </div>
          )}
        </div>
      </div>

      {/* Category Create / Edit Modal */}
      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => {
          setIsCategoryModalOpen(false);
          setCategoryToEdit(null);
        }}
        categoryToEdit={categoryToEdit}
      />

      {/* Add Existing Materials Modal */}
      <AddMaterialsToCategoryModal
        isOpen={isAddMaterialsOpen}
        onClose={() => setIsAddMaterialsOpen(false)}
        category={selectedCategory}
      />

      {/* Material Create / Edit Modal */}
      <MaterialModal
        isOpen={isMaterialModalOpen}
        onClose={() => {
          setIsMaterialModalOpen(false);
          setMaterialToEdit(null);
        }}
        materialToEdit={materialToEdit}
        defaultCategory={selectedCategory?.name}
      />

      {/* Delete Category Confirmation */}
      {deleteTarget && (
        <Modal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          title="Delete Material Category"
          subtitle={`Are you sure you want to delete the category "${deleteTarget.name}"?`}
          badge="DANGER"
          maxWidth="md"
        >
          <div className="space-y-4">
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-1.5 text-xs text-rose-950">
              <div className="flex justify-between gap-3">
                <span className="text-rose-700">Category:</span>
                <strong className="font-semibold">{deleteTarget.name}</strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-rose-700">Assigned Materials:</span>
                <strong className="font-display">{deleteTargetMaterialCount}</strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-rose-700">Category ID:</span>
                <strong className="font-mono">{deleteTarget.id}</strong>
              </div>
            </div>

            <p className="text-xs text-gray-600">
              {deleteTargetMaterialCount > 0 ? (
                <>
                  The {deleteTargetMaterialCount} material
                  {deleteTargetMaterialCount === 1 ? "" : "s"} assigned to this category will be moved to{" "}
                  <strong>{systemCategoryName}</strong>. No materials will be deleted.
                </>
              ) : (
                "This category has no materials assigned. This action cannot be undone."
              )}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-700 hover:bg-rose-800 rounded-lg transition-colors shadow-xs"
              >
                Delete Category
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CategoryManagementView;
