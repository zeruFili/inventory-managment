import React, { createContext, useContext, useState, useMemo, type ReactNode } from "react";
import {
  Material,
  StockMovement,
  Customer,
  Supplier,
  RentalReservation,
  DeliveryTask,
  SalesOrder,
  Invoice,
  SecurityDepositRecord,
  DamageReport,
  RepairWorkOrder,
  AuditLog,
  User,
  UserRole,
  RentalStatus,
  DeliveryStatus,
  MaterialCondition,
  IndividuallyTrackedItem,
  MaterialCategory,
} from "../types";
import {
  initialCategories,
  initialMaterials,
  initialCustomers,
  initialSuppliers,
  initialRentals,
  initialDeliveryTasks,
  initialSalesOrders,
  initialInvoices,
  initialSecurityDeposits,
  initialDamageReports,
  initialWorkOrders,
  initialStockMovements,
  initialAuditLogs,
  initialUsers,
} from "../data/mockData";

export type Permission =
  | "view_all"
  | "manage_users"
  | "manage_inventory"
  | "approve_write_offs"
  | "view_financials"
  | "manage_billing"
  | "record_verbal_agreement"
  | "driver_portal"
  | "courier_portal"
  | "manage_rentals"
  | "manage_sales"
  | "manage_maintenance"
  | "manage_categories"
  | "view_executive_dashboard";

interface AppContextType {
  currentUser: User;
  users: User[];
  categories: MaterialCategory[];
  materials: Material[];
  stockMovements: StockMovement[];
  customers: Customer[];
  suppliers: Supplier[];
  rentals: RentalReservation[];
  deliveryTasks: DeliveryTask[];
  salesOrders: SalesOrder[];
  invoices: Invoice[];
  securityDeposits: SecurityDepositRecord[];
  damageReports: DamageReport[];
  workOrders: RepairWorkOrder[];
  auditLogs: AuditLog[];
  toast: { message: string; type: "success" | "warning" | "error" | "info" } | null;
  
  // Role & Permissions
  switchUserRole: (role: UserRole) => void;
  assumeUser: (userId: string) => void;
  addUser: (userData: {
    name: string;
    email: string;
    role: UserRole;
    branch: string;
    avatar?: string;
    phone?: string;
    password?: string;
    department?: string;
    jobTitle?: string;
    status?: "Active" | "Pending" | "Suspended";
    notes?: string;
  }) => User;
  deleteUser: (userId: string) => void;
  can: (permission: Permission) => boolean;
  showToast: (message: string, type?: "success" | "warning" | "error" | "info") => void;

  // Inventory & Stock
  addMaterial: (material: Omit<Material, "id" | "createdAt" | "createdBy" | "modifiedAt" | "modifiedBy">) => void;
  updateMaterial: (id: string, updates: Partial<Material>) => void;
  archiveMaterial: (id: string) => void;
  addCategory: (data: { name: string; description?: string }) => MaterialCategory | null;
  updateCategory: (categoryId: string, updates: { name?: string; description?: string }) => boolean;
  deleteCategory: (categoryId: string) => boolean;
  assignMaterialsToCategory: (materialIds: string[], categoryName: string) => number;
  removeMaterialFromCategory: (materialId: string) => boolean;
  updateIndividualItem: (
    materialId: string,
    serialNumber: string,
    updates: Partial<IndividuallyTrackedItem>
  ) => void;
  recordStockMovement: (
    materialId: string,
    movementType: StockMovement["movementType"],
    quantity: number,
    fromLoc?: string,
    toLoc?: string,
    referenceId?: string,
    notes?: string
  ) => void;

  // Availability Calculator
  checkMaterialAvailability: (
    materialId: string,
    startDate: string,
    endDate: string,
    requestedQty: number,
    excludeRentalId?: string
  ) => { available: boolean; maxAvailable: number; conflictingRentals: RentalReservation[] };

  // Customers & Suppliers
  addCustomer: (customer: Omit<Customer, "id" | "createdAt" | "totalRentalsCount" | "totalSalesCount" | "currentBalance" | "securityDepositHeld" | "openDamageClaims">) => void;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  addSupplier: (supplier: Omit<Supplier, "id" | "totalPurchasesAmount" | "outstandingBalance">) => void;
  updateSupplier: (id: string, updates: Partial<Supplier>) => void;

  // Rentals
  createRentalReservation: (reservation: Omit<RentalReservation, "id" | "reservationNumber">) => boolean;
  updateRentalStatus: (rentalId: string, newStatus: RentalStatus) => void;
  extendRental: (rentalId: string, newReturnDate: string, reason: string, allowOverride?: boolean) => { success: boolean; conflictMessage?: string };
  resolveOverdueRental: (rentalId: string, cause: string, lateFee: number, waived: boolean, notes: string) => void;
  processReturnCheckIn: (
    rentalId: string,
    returnedItems: { materialId: string; returnedQty: number; missingQty: number; damagedQty: number }[],
    condition: MaterialCondition,
    notes: string
  ) => void;
  restockRentalToInventory: (
    rentalId: string,
    condition: MaterialCondition,
    notes: string
  ) => void;

  // Logistics
  createDeliveryTask: (task: Omit<DeliveryTask, "id" | "taskNumber">) => void;
  updateDeliveryTaskStatus: (
    taskId: string,
    status: DeliveryStatus,
    proof?: { recipientName: string; signatureTimestamp: string; notes?: string; photoEvidenceUrl?: string },
    delayReason?: string
  ) => void;

  // Sales
  createSalesOrder: (order: Omit<SalesOrder, "id" | "orderNumber" | "invoiceNumber">) => void;
  fulfillSalesOrder: (orderId: string) => void;

  // Billing & Payments
  createInvoice: (invoice: Omit<Invoice, "id" | "invoiceNumber">) => void;
  updateInvoice: (invoiceId: string, updates: Partial<Invoice>) => void;
  deleteInvoice: (invoiceId: string) => void;
  recordInvoicePayment: (invoiceId: string, amount: number, method: string, reference: string) => void;
  recordVerbalAgreement: (invoiceId: string, agreedTerms: string, promisedDate: string, notes: string) => void;
  createSecurityDeposit: (deposit: Omit<SecurityDepositRecord, "id" | "remainingLiability">) => void;
  updateSecurityDeposit: (depositId: string, updates: Partial<SecurityDepositRecord>) => void;
  deleteSecurityDeposit: (depositId: string) => void;
  recordDepositDeduction: (
    depositId: string,
    deductionAmount: number,
    explanation: string,
    deductedItems?: { materialId: string; materialName: string; quantity: number; amount: number }[]
  ) => void;
  recordDepositRefund: (depositId: string, refundAmount: number) => void;

  // Maintenance & Damage
  createDamageReport: (report: Omit<DamageReport, "id" | "reportNumber" | "dateReported" | "reportedBy">) => void;
  createWorkOrder: (order: Omit<RepairWorkOrder, "id" | "workOrderNumber">) => void;
  updateWorkOrderStatus: (
    orderId: string,
    status: RepairWorkOrder["status"],
    inspectionPassed?: boolean,
    postCondition?: MaterialCondition,
    notes?: string
  ) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const defaultUser = initialUsers.find((u) => u.role === "stock_manager") || initialUsers[0];
  const [currentUser, setCurrentUser] = useState<User>(defaultUser);
  const [categories, setCategories] = useState<MaterialCategory[]>(initialCategories);
  const [materials, setMaterials] = useState<Material[]>(initialMaterials);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(initialStockMovements);
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [rentals, setRentals] = useState<RentalReservation[]>(initialRentals);
  const [deliveryTasks, setDeliveryTasks] = useState<DeliveryTask[]>(initialDeliveryTasks);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>(initialSalesOrders);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [securityDeposits, setSecurityDeposits] = useState<SecurityDepositRecord[]>(initialSecurityDeposits);
  const [damageReports, setDamageReports] = useState<DamageReport[]>(initialDamageReports);
  const [workOrders, setWorkOrders] = useState<RepairWorkOrder[]>(initialWorkOrders);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);
  const [toast, setToast] = useState<{ message: string; type: "success" | "warning" | "error" | "info" } | null>(null);

  const showToast = (message: string, type: "success" | "warning" | "error" | "info" = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3200);
  };

  const logAudit = (
    action: string,
    module: AuditLog["module"],
    recordId: string,
    recordDescription: string,
    previousValue?: string,
    newValue?: string,
    extra?: { categoryName?: string; affectedMaterials?: string[] }
  ) => {
    const newLog: AuditLog = {
      id: `AUD-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19),
      user: currentUser.name,
      userRole: currentUser.role,
      action,
      module,
      recordId,
      recordDescription,
      previousValue,
      newValue,
      categoryName: extra?.categoryName,
      affectedMaterials: extra?.affectedMaterials,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const switchUserRole = (role: UserRole) => {
    const found = users.find((u) => u.role === role) || {
      id: `usr-${role}`,
      name: role.replace("_", " ").toUpperCase(),
      email: `${role}@eventtrail.com`,
      role,
      avatar: role.slice(0, 2).toUpperCase(),
      branch: "Central Warehouse",
    };
    setCurrentUser(found);
    showToast(`Switched active view to role: ${role.replace("_", " ").toUpperCase()}`, "info");
  };

  const assumeUser = (userId: string) => {
    const found = users.find((u) => u.id === userId);
    if (found) {
      setCurrentUser(found);
      showToast(`Now operating as ${found.name} (${found.role.replace("_", " ").toUpperCase()})`, "info");
    }
  };

  const addUser = (userData: {
    name: string;
    email: string;
    role: UserRole;
    branch: string;
    avatar?: string;
    phone?: string;
    password?: string;
    department?: string;
    jobTitle?: string;
    status?: "Active" | "Pending" | "Suspended";
    notes?: string;
  }): User => {
    const nextNum = users.length + 1;
    const newId = `usr-${nextNum.toString().padStart(2, "0")}`;
    const initials =
      userData.avatar?.trim() ||
      userData.name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) ||
      "U";

    const newUser: User = {
      id: newId,
      name: userData.name.trim(),
      email: userData.email.trim(),
      role: userData.role,
      branch: userData.branch.trim() || "Central Warehouse",
      avatar: initials,
      phone: userData.phone?.trim() || undefined,
      password: userData.password ? "••••••••" : undefined,
      department: userData.department?.trim() || undefined,
      jobTitle: userData.jobTitle?.trim() || undefined,
      status: userData.status || "Active",
      notes: userData.notes?.trim() || undefined,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setUsers((prev) => [...prev, newUser]);
    logAudit(
      "CREATE_USER",
      "Security",
      newId,
      `Created user account: ${newUser.name} (${newUser.role}) - Branch: ${newUser.branch}`
    );
    showToast(`User account "${newUser.name}" successfully created.`);
    return newUser;
  };

  const deleteUser = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    if (target.id === currentUser.id) {
      showToast("Cannot remove the currently active user.", "warning");
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    logAudit(
      "DELETE_USER",
      "Security",
      userId,
      `Removed user account: ${target.name} (${target.role})`
    );
    showToast(`User account "${target.name}" removed.`, "info");
  };

  // Role permissions checker
  const can = (permission: Permission): boolean => {
    const r = currentUser.role;
    if (r === "admin") return true; // full access
    if (r === "general_management") {
      // GM has full view, approvals, verbal agreements, dispute settlements
      if (permission === "manage_users") return false; // admin only
      return true;
    }
    if (r === "stock_manager") {
      return [
        "manage_inventory",
        "manage_rentals",
      ].includes(permission);
    }
    if (r === "accountant") {
      return [
        "view_all",
        "view_financials",
        "manage_billing",
        "manage_sales",
      ].includes(permission);
    }
    if (r === "driver") {
      return permission === "driver_portal";
    }
    if (r === "courier") {
      return permission === "courier_portal";
    }
    return false;
  };

  // Availability engine: checks stock, maintenance holds, and all overlapping rental bookings
  const checkMaterialAvailability = (
    materialId: string,
    startDate: string,
    endDate: string,
    requestedQty: number,
    excludeRentalId?: string
  ) => {
    const mat = materials.find((m) => m.id === materialId);
    if (!mat) return { available: false, maxAvailable: 0, conflictingRentals: [] };

    // Serviceable base: total owned minus under repair, inspection hold, retired
    const serviceableStock = mat.totalOwned - mat.underRepair - mat.awaitingInspection - mat.retiredQuantity;

    const reqStart = new Date(startDate).getTime();
    const reqEnd = new Date(endDate).getTime();

    // Find all rentals active or confirmed that overlap and use this material
    const conflictingRentals: RentalReservation[] = [];
    let peakReservedInWindow = 0;

    rentals.forEach((r) => {
      if (excludeRentalId && r.id === excludeRentalId) return;
      if (r.status === "Cancelled" || r.status === "Returned" || r.status === "Draft") return;

      const rStart = new Date(r.startDate).getTime();
      const rEnd = new Date(r.expectedReturnDate).getTime();

      // Check overlap: (StartA <= EndB) and (EndA >= StartB)
      const hasOverlap = reqStart <= rEnd && reqEnd >= rStart;
      if (hasOverlap) {
        const item = r.items.find((i) => i.materialId === materialId);
        if (item) {
          conflictingRentals.push(r);
          peakReservedInWindow += item.quantity;
        }
      }
    });

    const maxAvailable = Math.max(0, serviceableStock - peakReservedInWindow);
    const isAvail = maxAvailable >= requestedQty;

    return {
      available: isAvail,
      maxAvailable,
      conflictingRentals,
    };
  };

  // Add Material
  const addMaterial = (materialData: Omit<Material, "id" | "createdAt" | "createdBy" | "modifiedAt" | "modifiedBy">) => {
    const newId = `MAT-2025-${(materials.length + 1).toString().padStart(2, "0")}`;
    const timestamp = new Date().toISOString().replace("T", " ").slice(0, 16);
    const newMaterial: Material = {
      ...materialData,
      id: newId,
      createdAt: timestamp,
      createdBy: currentUser.name,
      modifiedAt: timestamp,
      modifiedBy: currentUser.name,
    };
    setMaterials((prev) => [newMaterial, ...prev]);
    logAudit("CREATE_MATERIAL", "Inventory", newId, `Registered new material: ${newMaterial.name} (${newMaterial.code})`);
    showToast(`Material "${newMaterial.name}" registered successfully.`);
  };

  // Update Material
  const updateMaterial = (id: string, updates: Partial<Material>) => {
    setMaterials((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const updated = {
            ...m,
            ...updates,
            modifiedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
            modifiedBy: currentUser.name,
          };
          logAudit("UPDATE_MATERIAL", "Inventory", id, `Updated material details for ${m.name}`);
          return updated;
        }
        return m;
      })
    );
    showToast("Material updated successfully.");
  };

  // Archive Material (Soft delete: preserves transactions)
  const archiveMaterial = (id: string) => {
    const mat = materials.find((m) => m.id === id);
    if (!mat) return;
    setMaterials((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isArchived: true, operationalStatus: "Retired" } : m))
    );
    logAudit("ARCHIVE_MATERIAL", "Inventory", id, `Archived material: ${mat.name}. Historical transactions preserved.`);
    showToast(`Material "${mat.name}" archived.`);
  };

  // Category Management
  const formatCategorySnapshot = (name: string, description: string) =>
    `Name: ${name} | Description: ${description || "—"}`;

  const addCategory = (data: { name: string; description?: string }): MaterialCategory | null => {
    if (!can("manage_categories")) {
      showToast("Only administrators and general management can manage categories.", "error");
      return null;
    }
    const name = data.name.trim();
    if (!name) {
      showToast("Category name is required.", "warning");
      return null;
    }
    if (categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      showToast(`Category "${name}" already exists.`, "warning");
      return null;
    }

    const nextNum =
      categories.reduce((max, c) => {
        const match = c.id.match(/^CAT-(\d+)$/);
        return match ? Math.max(max, parseInt(match[1], 10)) : max;
      }, 0) + 1;

    const newCategory: MaterialCategory = {
      id: `CAT-${nextNum.toString().padStart(2, "0")}`,
      name,
      description: data.description?.trim() || "",
      createdAt: new Date().toISOString().slice(0, 10),
      createdBy: currentUser.name,
    };

    setCategories((prev) => [...prev, newCategory]);
    logAudit(
      "CREATE_CATEGORY",
      "Inventory",
      newCategory.id,
      `Created material category: ${newCategory.name}`,
      undefined,
      formatCategorySnapshot(newCategory.name, newCategory.description),
      { categoryName: newCategory.name }
    );
    showToast(`Category "${newCategory.name}" created.`);
    return newCategory;
  };

  const updateCategory = (
    categoryId: string,
    updates: { name?: string; description?: string }
  ): boolean => {
    if (!can("manage_categories")) {
      showToast("Only administrators and general management can manage categories.", "error");
      return false;
    }
    const target = categories.find((c) => c.id === categoryId);
    if (!target) {
      showToast("Category not found.", "error");
      return false;
    }
    if (target.isSystem) {
      showToast("System categories cannot be modified.", "warning");
      return false;
    }

    const nextName = updates.name !== undefined ? updates.name.trim() : target.name;
    if (!nextName) {
      showToast("Category name is required.", "warning");
      return false;
    }
    if (
      categories.some(
        (c) => c.id !== categoryId && c.name.toLowerCase() === nextName.toLowerCase()
      )
    ) {
      showToast(`Category "${nextName}" already exists.`, "warning");
      return false;
    }

    const nextDescription =
      updates.description !== undefined ? updates.description.trim() : target.description;
    const renamed = nextName !== target.name;
    const descriptionChanged = nextDescription !== target.description;
    const changedFields: string[] = [];
    if (renamed) changedFields.push("name");
    if (descriptionChanged) changedFields.push("description");
    const renamedMaterialNames = renamed
      ? materials.filter((m) => m.category === target.name).map((m) => m.name)
      : [];
    const timestamp = new Date().toISOString().replace("T", " ").slice(0, 16);

    setCategories((prev) =>
      prev.map((c) =>
        c.id === categoryId
          ? {
              ...c,
              name: nextName,
              description: nextDescription,
              updatedAt: timestamp,
              updatedBy: currentUser.name,
            }
          : c
      )
    );

    if (renamed) {
      setMaterials((prev) =>
        prev.map((m) =>
          m.category === target.name
            ? {
                ...m,
                category: nextName,
                modifiedAt: timestamp,
                modifiedBy: currentUser.name,
              }
            : m
        )
      );
      setSuppliers((prev) =>
        prev.map((s) =>
          s.suppliedCategories.includes(target.name)
            ? {
                ...s,
                suppliedCategories: s.suppliedCategories.map((cat) =>
                  cat === target.name ? nextName : cat
                ),
              }
            : s
        )
      );
    }

    logAudit(
      "UPDATE_CATEGORY",
      "Inventory",
      categoryId,
      `Updated category "${target.name}"${
        changedFields.length > 0 ? ` (${changedFields.join(", ")})` : ""
      }${renamed ? `; renamed to "${nextName}"` : ""}`,
      formatCategorySnapshot(target.name, target.description),
      formatCategorySnapshot(nextName, nextDescription),
      {
        categoryName: nextName,
        affectedMaterials:
          renamedMaterialNames.length > 0 ? renamedMaterialNames : undefined,
      }
    );
    showToast(`Category "${nextName}" updated.`);
    return true;
  };

  const deleteCategory = (categoryId: string): boolean => {
    if (!can("manage_categories")) {
      showToast("Only administrators and general management can manage categories.", "error");
      return false;
    }
    const target = categories.find((c) => c.id === categoryId);
    if (!target) {
      showToast("Category not found.", "error");
      return false;
    }
    if (target.isSystem) {
      showToast("System categories cannot be deleted.", "warning");
      return false;
    }

    const fallbackName = categories.find((c) => c.isSystem)?.name || "Uncategorized";
    const affected = materials.filter((m) => m.category === target.name);
    const timestamp = new Date().toISOString().replace("T", " ").slice(0, 16);

    if (affected.length > 0) {
      setMaterials((prev) =>
        prev.map((m) =>
          m.category === target.name
            ? {
                ...m,
                category: fallbackName,
                modifiedAt: timestamp,
                modifiedBy: currentUser.name,
              }
            : m
        )
      );
    }
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    setSuppliers((prev) =>
      prev.map((s) =>
        s.suppliedCategories.includes(target.name)
          ? {
              ...s,
              suppliedCategories: s.suppliedCategories.filter((cat) => cat !== target.name),
            }
          : s
      )
    );

    logAudit(
      "DELETE_CATEGORY",
      "Inventory",
      categoryId,
      `Deleted category "${target.name}"${
        affected.length > 0
          ? `; moved ${affected.length} material(s) to "${fallbackName}"`
          : ""
      }`,
      formatCategorySnapshot(target.name, target.description),
      `Deleted${
        affected.length > 0
          ? ` | ${affected.length} material(s) moved to ${fallbackName}`
          : ""
      }`,
      {
        categoryName: target.name,
        affectedMaterials:
          affected.length > 0 ? affected.map((m) => m.name) : undefined,
      }
    );
    showToast(
      `Category "${target.name}" deleted${
        affected.length > 0
          ? `; ${affected.length} material(s) moved to ${fallbackName}`
          : ""
      }.`
    );
    return true;
  };

  const assignMaterialsToCategory = (materialIds: string[], categoryName: string): number => {
    if (!can("manage_categories")) {
      showToast("Only administrators and general management can manage categories.", "error");
      return 0;
    }
    const targetCategory = categories.find((c) => c.name === categoryName);
    if (!targetCategory) {
      showToast("Category not found.", "error");
      return 0;
    }

    const idSet = new Set(materialIds);
    const toMove = materials.filter(
      (m) => idSet.has(m.id) && m.category !== categoryName
    );
    if (toMove.length === 0) {
      showToast("No materials were moved.", "info");
      return 0;
    }

    const timestamp = new Date().toISOString().replace("T", " ").slice(0, 16);
    setMaterials((prev) =>
      prev.map((m) =>
        idSet.has(m.id) && m.category !== categoryName
          ? {
              ...m,
              category: categoryName,
              modifiedAt: timestamp,
              modifiedBy: currentUser.name,
            }
          : m
      )
    );

    const movedNames = toMove
      .slice(0, 5)
      .map((m) => m.name)
      .join(", ");
    const extraCount = toMove.length - 5;
    const previousAssignments = toMove
      .map((m) => `${m.name}: ${m.category}`)
      .join(" | ");
    logAudit(
      "ASSIGN_MATERIALS_TO_CATEGORY",
      "Inventory",
      targetCategory.id,
      `Assigned ${toMove.length} material(s) to category "${categoryName}": ${movedNames}${
        extraCount > 0 ? ` +${extraCount} more` : ""
      }`,
      previousAssignments,
      `Category: ${categoryName}`,
      {
        categoryName,
        affectedMaterials: toMove.map((m) => m.name),
      }
    );
    showToast(`Added ${toMove.length} material(s) to "${categoryName}".`);
    return toMove.length;
  };

  const removeMaterialFromCategory = (materialId: string): boolean => {
    if (!can("manage_categories")) {
      showToast("Only administrators and general management can manage categories.", "error");
      return false;
    }
    const mat = materials.find((m) => m.id === materialId);
    if (!mat) {
      showToast("Material not found.", "error");
      return false;
    }
    const fallbackName = categories.find((c) => c.isSystem)?.name || "Uncategorized";
    if (mat.category === fallbackName) {
      showToast(`${mat.name} is already unassigned.`, "info");
      return false;
    }

    const timestamp = new Date().toISOString().replace("T", " ").slice(0, 16);
    setMaterials((prev) =>
      prev.map((m) =>
        m.id === materialId
          ? {
              ...m,
              category: fallbackName,
              modifiedAt: timestamp,
              modifiedBy: currentUser.name,
            }
          : m
      )
    );

    logAudit(
      "REMOVE_MATERIAL_FROM_CATEGORY",
      "Inventory",
      materialId,
      `Removed ${mat.name} from category "${mat.category}" (moved to "${fallbackName}")`,
      `Category: ${mat.category}`,
      `Category: ${fallbackName}`,
      {
        categoryName: mat.category,
        affectedMaterials: [mat.name],
      }
    );
    showToast(`${mat.name} moved to ${fallbackName}.`);
    return true;
  };

  // Update Individual Item Details (Condition, Status, Location)
  const updateIndividualItem = (
    materialId: string,
    serialNumber: string,
    updates: Partial<IndividuallyTrackedItem>
  ) => {
    setMaterials((prev) =>
      prev.map((m) => {
        if (m.id === materialId) {
          const currentItems = m.trackedItems || [];
          const updatedItems = currentItems.map((item) =>
            item.serialNumber === serialNumber ? { ...item, ...updates } : item
          );
          return {
            ...m,
            trackedItems: updatedItems,
            modifiedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
            modifiedBy: currentUser.name,
          };
        }
        return m;
      })
    );
    logAudit(
      "UPDATE_INDIVIDUAL_ITEM",
      "Inventory",
      materialId,
      `Updated individual unit ${serialNumber}`
    );
    showToast(`Updated item ${serialNumber}.`);
  };

  // Stock Movement
  const recordStockMovement = (
    materialId: string,
    movementType: StockMovement["movementType"],
    quantity: number,
    fromLoc?: string,
    toLoc?: string,
    referenceId?: string,
    notes?: string
  ) => {
    const mat = materials.find((m) => m.id === materialId);
    if (!mat) return;

    const previousAvailable = mat.physicallyAvailable;
    let newAvailable = previousAvailable;
    let newTotal = mat.totalOwned;
    let newUnderRepair = mat.underRepair;

    if (movementType === "Purchase Receipt") {
      newTotal += quantity;
      newAvailable += quantity;
    } else if (movementType === "Rental Issue") {
      newAvailable = Math.max(0, newAvailable - quantity);
    } else if (movementType === "Rental Return") {
      newAvailable += quantity;
    } else if (movementType === "Sales Fulfillment") {
      newTotal = Math.max(0, newTotal - quantity);
      newAvailable = Math.max(0, newAvailable - quantity);
    } else if (movementType === "Damage Write-off") {
      newTotal = Math.max(0, newTotal - quantity);
      newAvailable = Math.max(0, newAvailable - quantity);
    } else if (movementType === "Repair Release") {
      newUnderRepair = Math.max(0, newUnderRepair - quantity);
      newAvailable += quantity;
    }

    setMaterials((prev) =>
      prev.map((m) =>
        m.id === materialId
          ? {
              ...m,
              totalOwned: newTotal,
              physicallyAvailable: newAvailable,
              underRepair: newUnderRepair,
              modifiedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
              modifiedBy: currentUser.name,
            }
          : m
      )
    );

    const movement: StockMovement = {
      id: `MOV-${Date.now().toString().slice(-4)}`,
      materialId,
      materialName: mat.name,
      materialCode: mat.code,
      movementType,
      quantity,
      fromLocation: fromLoc || mat.storageLocation,
      toLocation: toLoc,
      referenceId: referenceId || "MANUAL",
      performedBy: currentUser.name,
      userRole: currentUser.role,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
      previousAvailable,
      newAvailable,
      notes: notes || `Recorded ${movementType}`,
    };

    setStockMovements((prev) => [movement, ...prev]);
    logAudit(
      "STOCK_MOVEMENT",
      "Inventory",
      materialId,
      `${movementType}: ${quantity} units of ${mat.name}`,
      `Available: ${previousAvailable}`,
      `Available: ${newAvailable}`
    );
    showToast(`Stock movement (${movementType}) recorded.`);
  };

  // Customers
  const addCustomer = (customerData: Omit<Customer, "id" | "createdAt" | "totalRentalsCount" | "totalSalesCount" | "currentBalance" | "securityDepositHeld" | "openDamageClaims">) => {
    const newId = `CUS-${(customers.length + 1).toString().padStart(4, "0")}`;
    const newCust: Customer = {
      ...customerData,
      id: newId,
      totalRentalsCount: 0,
      totalSalesCount: 0,
      currentBalance: 0,
      securityDepositHeld: 0,
      openDamageClaims: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setCustomers((prev) => [newCust, ...prev]);
    logAudit("CREATE_CUSTOMER", "Customers", newId, `Added customer: ${newCust.name}`);
    showToast(`Customer "${newCust.name}" created.`);
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    logAudit("UPDATE_CUSTOMER", "Customers", id, "Updated customer details");
    showToast("Customer profile updated.");
  };

  // Suppliers
  const addSupplier = (supplierData: Omit<Supplier, "id" | "totalPurchasesAmount" | "outstandingBalance">) => {
    const newId = `SUP-${(suppliers.length + 1).toString().padStart(2, "0")}`;
    const newSup: Supplier = {
      ...supplierData,
      id: newId,
      totalPurchasesAmount: 0,
      outstandingBalance: 0,
    };
    setSuppliers((prev) => [newSup, ...prev]);
    logAudit("CREATE_SUPPLIER", "Customers", newId, `Added supplier: ${newSup.companyName}`);
    showToast(`Supplier "${newSup.companyName}" added.`);
  };

  const updateSupplier = (id: string, updates: Partial<Supplier>) => {
    setSuppliers((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
    logAudit("UPDATE_SUPPLIER", "Customers", id, "Updated supplier details");
    showToast("Supplier updated.");
  };

  // Create Rental Reservation
  const createRentalReservation = (reservationData: Omit<RentalReservation, "id" | "reservationNumber">): boolean => {
    // 1. Availability check for each item
    for (const item of reservationData.items) {
      const check = checkMaterialAvailability(
        item.materialId,
        reservationData.startDate,
        reservationData.expectedReturnDate,
        item.quantity
      );
      if (!check.available) {
        showToast(
          `Cannot reserve ${item.quantity} units of ${item.materialName}. Only ${check.maxAvailable} available for these dates!`,
          "error"
        );
        return false;
      }
    }

    const newId = `RNT-${1050 + rentals.length}`;
    const resNumber = `RES-2025-${(420 + rentals.length).toString()}`;
    const newReservation: RentalReservation = {
      ...reservationData,
      id: newId,
      reservationNumber: resNumber,
    };

    setRentals((prev) => [newReservation, ...prev]);

    // Reserve stock on materials
    setMaterials((prev) =>
      prev.map((m) => {
        const booked = reservationData.items.find((i) => i.materialId === m.id);
        if (booked) {
          return {
            ...m,
            reserved: m.reserved + booked.quantity,
            physicallyAvailable: Math.max(0, m.physicallyAvailable - booked.quantity),
          };
        }
        return m;
      })
    );

    // Create Invoice
    const invoiceNum = `INV-2025-${4100 + invoices.length}`;
    const newInvoice: Invoice = {
      id: `INV-${4100 + invoices.length}`,
      invoiceNumber: invoiceNum,
      relatedType: "Rental",
      relatedReference: newId,
      customerId: reservationData.customerId,
      customerName: reservationData.customerName,
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: reservationData.startDate.slice(0, 10),
      subtotal: reservationData.subtotal,
      tax: reservationData.taxAmount,
      lateFees: 0,
      damageCharges: 0,
      transportFees: reservationData.deliveryType.includes("Delivery") ? 150 : 0,
      totalAmount: reservationData.totalCost,
      amountPaid: reservationData.amountPaid,
      outstandingBalance: reservationData.outstandingBalance,
      paymentStatus: reservationData.paymentStatus,
      payments:
        reservationData.amountPaid > 0
          ? [
              {
                paymentId: `PAY-${Date.now().toString().slice(-4)}`,
                amount: reservationData.amountPaid,
                method: "Initial Booking Payment",
                reference: `ADV-${newId}`,
                recordedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
                recordedBy: currentUser.name,
              },
            ]
          : [],
      isVerbalAgreement: false,
    };
    setInvoices((prev) => [newInvoice, ...prev]);

    // Record Security Deposit
    if (reservationData.depositAmount > 0) {
      const newDeposit: SecurityDepositRecord = {
        id: `DEP-${Date.now().toString().slice(-4)}`,
        rentalReference: newId,
        customerId: reservationData.customerId,
        customerName: reservationData.customerName,
        receivedAmount: reservationData.depositAmount,
        deductedAmount: 0,
        refundedAmount: 0,
        remainingLiability: reservationData.depositAmount,
        status: "Held",
        receivedDate: new Date().toISOString().slice(0, 10),
      };
      setSecurityDeposits((prev) => [newDeposit, ...prev]);
    }

    // Create Logistics Delivery task if delivery requested
    if (reservationData.deliveryType.includes("Delivery")) {
      const taskNum = `TASK-2025-${(500 + deliveryTasks.length).toString()}`;
      const newTask: DeliveryTask = {
        id: `DEL-${500 + deliveryTasks.length}`,
        taskNumber: taskNum,
        type: "Delivery",
        rentalReference: newId,
        customerId: reservationData.customerId,
        customerName: reservationData.customerName,
        customerPhone: reservationData.customerPhone,
        deliveryAddress: reservationData.deliveryAddress || "Client Venue",
        scheduledDateTime: reservationData.startDate,
        assignedToType: "Driver",
        assignedPersonId: reservationData.assignedDriverId || "usr-04",
        assignedPersonName: reservationData.assignedDriverName || "Eric James",
        vehicleInfo: "Mercedes Sprinter VAN-04",
        materials: reservationData.items.map((i) => ({
          materialId: i.materialId,
          materialName: i.materialName,
          quantity: i.quantity,
        })),
        status: "Assigned",
        notes: `Delivery for reservation ${resNumber}`,
      };
      setDeliveryTasks((prev) => [newTask, ...prev]);
    }

    logAudit("CREATE_RESERVATION", "Rentals", newId, `Booked reservation ${resNumber} for ${reservationData.customerName}`);
    showToast(`Reservation ${resNumber} confirmed and stock reserved.`);
    return true;
  };

  // Update Rental Status (e.g. Dispatched/Active, Returned, Overdue)
  const updateRentalStatus = (rentalId: string, newStatus: RentalStatus) => {
    const rent = rentals.find((r) => r.id === rentalId);
    if (!rent) return;

    if (newStatus === "Active" && rent.status !== "Active") {
      // Dispatched: move from reserved to rentedOut
      setMaterials((prev) =>
        prev.map((m) => {
          const booked = rent.items.find((i) => i.materialId === m.id);
          if (booked) {
            return {
              ...m,
              reserved: Math.max(0, m.reserved - booked.quantity),
              rentedOut: m.rentedOut + booked.quantity,
            };
          }
          return m;
        })
      );
    }

    setRentals((prev) =>
      prev.map((r) => (r.id === rentalId ? { ...r, status: newStatus } : r))
    );
    logAudit("UPDATE_RENTAL_STATUS", "Rentals", rentalId, `Status changed from ${rent.status} to ${newStatus}`);
    showToast(`Rental ${rentalId} status set to ${newStatus}.`);
  };

  // Extend Rental
  const extendRental = (rentalId: string, newReturnDate: string, reason: string, allowOverride = false) => {
    const rent = rentals.find((r) => r.id === rentalId);
    if (!rent) return { success: false, conflictMessage: "Rental not found." };

    // Collision detection: Check if extension collides with other future rentals
    for (const item of rent.items) {
      const check = checkMaterialAvailability(
        item.materialId,
        rent.expectedReturnDate,
        newReturnDate,
        item.quantity,
        rentalId
      );
      if (!check.available && !allowOverride) {
        return {
          success: false,
          conflictMessage: `Conflict detected: Extension would overlap with existing confirmed booking for ${item.materialName}! Manager authorization required.`,
        };
      }
    }

    const extRecord = {
      originalReturnDate: rent.expectedReturnDate,
      newReturnDate,
      reason,
      approvedBy: currentUser.name,
      date: new Date().toISOString().slice(0, 10),
    };

    setRentals((prev) =>
      prev.map((r) =>
        r.id === rentalId
          ? {
              ...r,
              expectedReturnDate: newReturnDate,
              extensionHistory: [...(r.extensionHistory || []), extRecord],
            }
          : r
      )
    );

    logAudit("EXTEND_RENTAL", "Rentals", rentalId, `Extended return date to ${newReturnDate}. Reason: ${reason}`);
    showToast(`Rental ${rentalId} extended to ${newReturnDate.slice(0, 10)}.`);
    return { success: true };
  };

  // Resolve Overdue
  const resolveOverdueRental = (rentalId: string, cause: string, lateFee: number, waived: boolean, notes: string) => {
    setRentals((prev) =>
      prev.map((r) =>
        r.id === rentalId
          ? {
              ...r,
              notes: `${r.notes} | Overdue Resolution: Cause: ${cause}. Fee: $${lateFee} (${waived ? "Waived" : "Billed"}). Notes: ${notes}`,
            }
          : r
      )
    );

    if (!waived && lateFee > 0) {
      setInvoices((prev) =>
        prev.map((inv) =>
          inv.relatedReference === rentalId
            ? {
                ...inv,
                lateFees: inv.lateFees + lateFee,
                totalAmount: inv.totalAmount + lateFee,
                outstandingBalance: inv.outstandingBalance + lateFee,
              }
            : inv
        )
      );
    }

    logAudit("RESOLVE_OVERDUE", "Rentals", rentalId, `Resolved overdue rental. Cause: ${cause}, Fee: $${lateFee}, Waived: ${waived}`);
    showToast(`Overdue resolution saved for rental ${rentalId}.`);
  };

  // Return Check-In
  const processReturnCheckIn = (
    rentalId: string,
    returnedItems: { materialId: string; returnedQty: number; missingQty: number; damagedQty: number }[],
    condition: MaterialCondition,
    notes: string
  ) => {
    const rent = rentals.find((r) => r.id === rentalId);
    if (!rent) return;

    let hasDamage = false;
    let hasMissing = false;

    // Adjust inventory
    setMaterials((prev) =>
      prev.map((m) => {
        const item = returnedItems.find((ri) => ri.materialId === m.id);
        if (item) {
          const safeReturned = Math.max(0, item.returnedQty - item.damagedQty);
          if (item.damagedQty > 0) hasDamage = true;
          if (item.missingQty > 0) hasMissing = true;

          return {
            ...m,
            rentedOut: Math.max(0, m.rentedOut - item.returnedQty - item.missingQty),
            physicallyAvailable: m.physicallyAvailable + safeReturned,
            underRepair: m.underRepair + item.damagedQty,
            awaitingInspection: m.awaitingInspection,
            retiredQuantity: m.retiredQuantity + item.missingQty, // missing written off
            physicalCondition: condition || m.physicalCondition,
            operationalStatus: "Available",
          };
        }
        return m;
      })
    );

    // Update rental status
    const allReturned = returnedItems.every(
      (ri) => ri.returnedQty + ri.missingQty >= (rent.items.find((i) => i.materialId === ri.materialId)?.quantity || 0)
    );

    setRentals((prev) =>
      prev.map((r) =>
        r.id === rentalId
          ? {
              ...r,
              status: allReturned ? "Returned" : "Active",
              actualReturnDate: new Date().toISOString().replace("T", " ").slice(0, 16),
              isOverdue: false,
              notes: `${r.notes} | Return check-in processed. Condition: ${condition}. ${notes}`,
            }
          : r
      )
    );

    logAudit("RETURN_CHECKIN", "Rentals", rentalId, `Processed gear return. Condition: ${condition}, Damaged: ${hasDamage}, Missing: ${hasMissing}`);
    showToast(`Return check-in completed for rental ${rentalId}.`);
  };

  const restockRentalToInventory = (
    rentalId: string,
    condition: MaterialCondition,
    notes: string
  ) => {
    const rent = rentals.find((r) => r.id === rentalId);
    if (!rent) return;

    // Adjust inventory
    setMaterials((prev) =>
      prev.map((m) => {
        const item = rent.items.find((i) => i.materialId === m.id);
        if (item) {
          return {
            ...m,
            rentedOut: Math.max(0, m.rentedOut - item.quantity),
            physicallyAvailable: m.physicallyAvailable + item.quantity,
            physicalCondition: condition || m.physicalCondition,
            operationalStatus: "Available",
          };
        }
        return m;
      })
    );

    // Update rental status to Returned
    setRentals((prev) =>
      prev.map((r) =>
        r.id === rentalId
          ? {
              ...r,
              status: "Returned",
              actualReturnDate: new Date().toISOString().replace("T", " ").slice(0, 16),
              isOverdue: false,
              notes: `${r.notes || ""} | Restocked back to inventory. Condition: ${condition}. ${notes}`,
            }
          : r
      )
    );

    logAudit(
      "RESTOCK_TO_INVENTORY",
      "Maintenance",
      rentalId,
      `Maintained Order ${rent.reservationNumber} restocked back to available inventory with condition: ${condition}`
    );
    showToast(`Order ${rent.reservationNumber} successfully restocked back to inventory as ${condition}!`);
  };

  // Logistics
  const createDeliveryTask = (taskData: Omit<DeliveryTask, "id" | "taskNumber">) => {
    const newId = `TSK-${Date.now().toString().slice(-4)}`;
    const taskNum = `TASK-2025-${newId.slice(-4)}`;
    const newTask: DeliveryTask = {
      ...taskData,
      id: newId,
      taskNumber: taskNum,
    };
    setDeliveryTasks((prev) => [newTask, ...prev]);
    logAudit("CREATE_DELIVERY_TASK", "Logistics", newId, `Scheduled ${newTask.type} for ${newTask.customerName}`);
    showToast(`Task ${taskNum} created.`);
  };

  const updateDeliveryTaskStatus = (
    taskId: string,
    status: DeliveryStatus,
    proof?: { recipientName: string; signatureTimestamp: string; notes?: string; photoEvidenceUrl?: string },
    delayReason?: string
  ) => {
    setDeliveryTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status,
              proofOfDelivery: proof || t.proofOfDelivery,
              delayReason: delayReason || t.delayReason,
              completedDateTime: status === "Completed" ? new Date().toISOString().replace("T", " ").slice(0, 16) : t.completedDateTime,
            }
          : t
      )
    );
    logAudit("UPDATE_DELIVERY_TASK", "Logistics", taskId, `Status updated to ${status}`);
    showToast(`Logistics task updated to ${status}.`);
  };

  // Sales Orders
  const createSalesOrder = (orderData: Omit<SalesOrder, "id" | "orderNumber" | "invoiceNumber">) => {
    const newId = `SO-${2085 + salesOrders.length}`;
    const orderNum = `SO-2025-${(85 + salesOrders.length).toString()}`;
    const invNum = `INV-2025-${(4120 + invoices.length).toString()}`;

    const newOrder: SalesOrder = {
      ...orderData,
      id: newId,
      orderNumber: orderNum,
      invoiceNumber: invNum,
    };
    setSalesOrders((prev) => [newOrder, ...prev]);

    // Create Invoice
    const newInv: Invoice = {
      id: `INV-${4120 + invoices.length}`,
      invoiceNumber: invNum,
      relatedType: "Sales",
      relatedReference: newId,
      customerId: orderData.customerId,
      customerName: orderData.customerName,
      issueDate: orderData.orderDate,
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      subtotal: orderData.subtotal,
      tax: orderData.tax,
      lateFees: 0,
      damageCharges: 0,
      transportFees: 0,
      totalAmount: orderData.totalAmount,
      amountPaid: orderData.amountPaid,
      outstandingBalance: orderData.totalAmount - orderData.amountPaid,
      paymentStatus: orderData.paymentStatus,
      payments:
        orderData.amountPaid > 0
          ? [
              {
                paymentId: `PAY-${Date.now().toString().slice(-4)}`,
                amount: orderData.amountPaid,
                method: orderData.paymentMethod,
                reference: `SLS-${newId}`,
                recordedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
                recordedBy: currentUser.name,
              },
            ]
          : [],
      isVerbalAgreement: false,
    };
    setInvoices((prev) => [newInv, ...prev]);

    logAudit("CREATE_SALES_ORDER", "Sales", newId, `Created sales order ${orderNum} for ${orderData.customerName}`);
    showToast(`Sales Order ${orderNum} created.`);
  };

  const fulfillSalesOrder = (orderId: string) => {
    const order = salesOrders.find((o) => o.id === orderId);
    if (!order) return;

    // Deduct stock permanently from inventory
    setMaterials((prev) =>
      prev.map((m) => {
        const item = order.items.find((i) => i.materialId === m.id);
        if (item) {
          return {
            ...m,
            totalOwned: Math.max(0, m.totalOwned - item.quantity),
            physicallyAvailable: Math.max(0, m.physicallyAvailable - item.quantity),
          };
        }
        return m;
      })
    );

    setSalesOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              orderStatus: "Fulfilled",
              fulfillmentDate: new Date().toISOString().slice(0, 10),
            }
          : o
      )
    );

    logAudit("FULFILL_SALES_ORDER", "Sales", orderId, `Fulfilled sales order ${order.orderNumber}. Stock deducted permanently.`);
    showToast(`Sales Order ${order.orderNumber} fulfilled.`);
  };

  // Invoices & Payments
  const createInvoice = (invoiceData: Omit<Invoice, "id" | "invoiceNumber">) => {
    const nextNum = 4120 + invoices.length;
    const newId = `INV-${nextNum}`;
    const invNum = `INV-2025-${nextNum.toString()}`;
    const newInv: Invoice = {
      ...invoiceData,
      id: newId,
      invoiceNumber: invNum,
    };
    setInvoices((prev) => [newInv, ...prev]);
    logAudit(
      "CREATE_INVOICE",
      "Billing",
      newId,
      `Created invoice ${invNum} for ${invoiceData.customerName} ($${invoiceData.totalAmount})`
    );
    showToast(`Invoice ${invNum} created.`);
  };

  const updateInvoice = (invoiceId: string, updates: Partial<Invoice>) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === invoiceId) {
          const merged = { ...inv, ...updates };
          const totalAmount = merged.totalAmount ?? inv.totalAmount;
          const amountPaid = merged.amountPaid ?? inv.amountPaid;
          const outstandingBalance = Math.max(0, totalAmount - amountPaid);
          const paymentStatus =
            updates.paymentStatus ??
            (outstandingBalance === 0 ? "Paid" : amountPaid > 0 ? "Partial" : "Unpaid");
          return {
            ...merged,
            totalAmount,
            amountPaid,
            outstandingBalance,
            paymentStatus,
          };
        }
        return inv;
      })
    );
    logAudit("UPDATE_INVOICE", "Billing", invoiceId, `Updated invoice details for ID ${invoiceId}`);
    showToast("Invoice updated successfully.");
  };

  const deleteInvoice = (invoiceId: string) => {
    const inv = invoices.find((i) => i.id === invoiceId);
    setInvoices((prev) => prev.filter((i) => i.id !== invoiceId));
    logAudit("DELETE_INVOICE", "Billing", invoiceId, `Deleted invoice ${inv?.invoiceNumber || invoiceId}`);
    showToast(`Invoice ${inv?.invoiceNumber || invoiceId} deleted.`);
  };

  const recordInvoicePayment = (invoiceId: string, amount: number, method: string, reference: string) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === invoiceId) {
          const newPaid = inv.amountPaid + amount;
          const newBalance = Math.max(0, inv.totalAmount - newPaid);
          const newStatus = newBalance === 0 ? "Paid" : "Partial";
          const newPayment = {
            paymentId: `PAY-${Date.now().toString().slice(-4)}`,
            amount,
            method,
            reference,
            recordedAt: new Date().toISOString().replace("T", " ").slice(0, 16),
            recordedBy: currentUser.name,
          };
          return {
            ...inv,
            amountPaid: newPaid,
            outstandingBalance: newBalance,
            paymentStatus: newStatus,
            payments: [...inv.payments, newPayment],
          };
        }
        return inv;
      })
    );

    logAudit("RECORD_PAYMENT", "Billing", invoiceId, `Recorded payment of $${amount} via ${method}`);
    showToast(`Payment of $${amount} recorded.`);
  };

  const recordVerbalAgreement = (invoiceId: string, agreedTerms: string, promisedDate: string, notes: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              isVerbalAgreement: true,
              verbalAgreementDetails: {
                agreedTerms,
                authorizedBy: `${currentUser.name} (${currentUser.role.toUpperCase()})`,
                agreementDate: new Date().toISOString().slice(0, 10),
                promisedDate,
                notes,
              },
            }
          : inv
      )
    );

    logAudit("VERBAL_AGREEMENT", "Billing", invoiceId, `Recorded verbal agreement: promised by ${promisedDate}`);
    showToast("Verbal agreement recorded with management pending review flag.");
  };

  const recordDepositDeduction = (
    depositId: string,
    deductionAmount: number,
    explanation: string,
    deductedItems?: { materialId: string; materialName: string; quantity: number; amount: number }[]
  ) => {
    setSecurityDeposits((prev) =>
      prev.map((d) =>
        d.id === depositId
          ? {
              ...d,
              deductedAmount: d.deductedAmount + deductionAmount,
              remainingLiability: Math.max(0, d.remainingLiability - deductionAmount),
              status: d.remainingLiability - deductionAmount === 0 ? "Deducted" : "Partially Deducted",
              deductionsExplanation: explanation,
              deductedItems: deductedItems || d.deductedItems,
            }
          : d
      )
    );
    logAudit("DEPOSIT_DEDUCTION", "Billing", depositId, `Deducted $${deductionAmount} for: ${explanation}`);
    showToast(`Deducted $${deductionAmount} from security deposit.`);
  };

  const recordDepositRefund = (depositId: string, refundAmount: number) => {
    setSecurityDeposits((prev) =>
      prev.map((d) =>
        d.id === depositId
          ? {
              ...d,
              refundedAmount: d.refundedAmount + refundAmount,
              remainingLiability: Math.max(0, d.remainingLiability - refundAmount),
              status: "Refunded",
            }
          : d
      )
    );
    logAudit("DEPOSIT_REFUND", "Billing", depositId, `Refunded deposit of $${refundAmount}`);
    showToast(`Deposit refund of $${refundAmount} recorded.`);
  };

  const createSecurityDeposit = (depositData: Omit<SecurityDepositRecord, "id" | "remainingLiability">) => {
    const nextNum = (securityDeposits.length + 1).toString().padStart(2, "0");
    const newId = `DEP-${nextNum}`;
    const receivedAmount = Number(depositData.receivedAmount) || 0;
    const deductedAmount = Number(depositData.deductedAmount) || 0;
    const refundedAmount = Number(depositData.refundedAmount) || 0;
    const remainingLiability = Math.max(0, receivedAmount - deductedAmount - refundedAmount);

    let status = depositData.status;
    if (!status) {
      if (remainingLiability === 0 && refundedAmount > 0) status = "Refunded";
      else if (remainingLiability === 0 && deductedAmount > 0) status = "Deducted";
      else if (deductedAmount > 0 && remainingLiability > 0) status = "Partially Deducted";
      else status = "Held";
    }

    const newDeposit: SecurityDepositRecord = {
      ...depositData,
      id: newId,
      receivedAmount,
      deductedAmount,
      refundedAmount,
      remainingLiability,
      status,
      receivedDate: depositData.receivedDate || new Date().toISOString().slice(0, 10),
    };

    setSecurityDeposits((prev) => [newDeposit, ...prev]);
    logAudit(
      "CREATE_DEPOSIT",
      "Billing",
      newId,
      `Recorded security deposit of $${receivedAmount} for ${depositData.customerName} (${depositData.rentalReference})`
    );
    showToast(`Security deposit record for ${depositData.rentalReference} created.`);
  };

  const updateSecurityDeposit = (depositId: string, updates: Partial<SecurityDepositRecord>) => {
    setSecurityDeposits((prev) =>
      prev.map((d) => {
        if (d.id === depositId) {
          const merged = { ...d, ...updates };
          const receivedAmount = Number(merged.receivedAmount) || 0;
          const deductedAmount = Number(merged.deductedAmount) || 0;
          const refundedAmount = Number(merged.refundedAmount) || 0;
          const remainingLiability = Math.max(0, receivedAmount - deductedAmount - refundedAmount);

          let status = updates.status || d.status;
          if (!updates.status) {
            if (remainingLiability === 0 && refundedAmount > 0) status = "Refunded";
            else if (remainingLiability === 0 && deductedAmount > 0) status = "Deducted";
            else if (deductedAmount > 0 && remainingLiability > 0) status = "Partially Deducted";
            else status = "Held";
          }

          return {
            ...merged,
            receivedAmount,
            deductedAmount,
            refundedAmount,
            remainingLiability,
            status,
          };
        }
        return d;
      })
    );
    logAudit("UPDATE_DEPOSIT", "Billing", depositId, `Updated security deposit record ${depositId}`);
    showToast("Security deposit updated successfully.");
  };

  const deleteSecurityDeposit = (depositId: string) => {
    const dep = securityDeposits.find((d) => d.id === depositId);
    setSecurityDeposits((prev) => prev.filter((d) => d.id !== depositId));
    logAudit(
      "DELETE_DEPOSIT",
      "Billing",
      depositId,
      `Deleted deposit record for ${dep?.customerName || depositId} (${dep?.rentalReference || ""})`
    );
    showToast(`Security deposit record ${depositId} deleted.`);
  };

  // Damage & Maintenance
  const createDamageReport = (reportData: Omit<DamageReport, "id" | "reportNumber" | "dateReported" | "reportedBy">) => {
    const newId = `DMG-${(420 + damageReports.length).toString()}`;
    const reportNum = `DMG-2025-${newId.slice(-3)}`;
    const newReport: DamageReport = {
      ...reportData,
      id: newId,
      reportNumber: reportNum,
      dateReported: new Date().toISOString().slice(0, 10),
      reportedBy: currentUser.name,
    };
    setDamageReports((prev) => [newReport, ...prev]);

    // Update material under repair
    setMaterials((prev) =>
      prev.map((m) =>
        m.id === reportData.materialId
          ? {
              ...m,
              underRepair: m.underRepair + 1,
              operationalStatus: "Under Repair",
            }
          : m
      )
    );

    // Update customer open damage claims count
    setCustomers((prev) =>
      prev.map((c) => (c.id === reportData.customerId ? { ...c, openDamageClaims: c.openDamageClaims + 1 } : c))
    );

    logAudit("DAMAGE_REPORT", "Maintenance", newId, `Reported damage on ${reportData.materialName} (${reportData.severity})`);
    showToast(`Damage Report ${reportNum} filed.`);
  };

  const createWorkOrder = (orderData: Omit<RepairWorkOrder, "id" | "workOrderNumber">) => {
    const newId = `WO-${(385 + workOrders.length).toString()}`;
    const orderNum = `WO-2025-${newId.slice(-3)}`;
    const newOrder: RepairWorkOrder = {
      ...orderData,
      id: newId,
      workOrderNumber: orderNum,
    };
    setWorkOrders((prev) => [newOrder, ...prev]);
    logAudit("CREATE_WORK_ORDER", "Maintenance", newId, `Created repair order ${orderNum} for ${orderData.materialName}`);
    showToast(`Work Order ${orderNum} created.`);
  };

  const updateWorkOrderStatus = (
    orderId: string,
    status: RepairWorkOrder["status"],
    inspectionPassed?: boolean,
    postCondition?: MaterialCondition,
    notes?: string
  ) => {
    const wo = workOrders.find((w) => w.id === orderId);
    if (!wo) return;

    setWorkOrders((prev) =>
      prev.map((w) =>
        w.id === orderId
          ? {
              ...w,
              status,
              finalInspectionPassed: inspectionPassed !== undefined ? inspectionPassed : w.finalInspectionPassed,
              postRepairCondition: postCondition || w.postRepairCondition,
              actualCompletionDate: status === "Completed" ? new Date().toISOString().slice(0, 10) : w.actualCompletionDate,
              approvalNotes: notes || w.approvalNotes,
            }
          : w
      )
    );

    // CRITICAL BUSINESS RULE: Only return gear to available stock if final inspection passed and status is Completed!
    if (status === "Completed" && inspectionPassed) {
      setMaterials((prev) =>
        prev.map((m) =>
          m.id === wo.materialId
            ? {
                ...m,
                underRepair: Math.max(0, m.underRepair - 1),
                physicallyAvailable: m.physicallyAvailable + 1,
                physicalCondition: postCondition || "Good",
                operationalStatus: "Available",
              }
            : m
        )
      );
      logAudit(
        "WORK_ORDER_COMPLETED",
        "Maintenance",
        orderId,
        `Repair completed and passed inspection. 1 unit of ${wo.materialName} returned to available rental stock.`
      );
      showToast(`Work Order ${wo.workOrderNumber} passed final inspection and returned to available stock!`);
    } else {
      logAudit("UPDATE_WORK_ORDER", "Maintenance", orderId, `Work order status changed to ${status}`);
      showToast(`Work Order ${wo.workOrderNumber} status updated to ${status}.`);
    }
  };

  const value = useMemo(
    () => ({
      currentUser,
      users,
      categories,
      materials,
      stockMovements,
      customers,
      suppliers,
      rentals,
      deliveryTasks,
      salesOrders,
      invoices,
      securityDeposits,
      damageReports,
      workOrders,
      auditLogs,
      toast,
      switchUserRole,
      assumeUser,
      addUser,
      deleteUser,
      can,
      showToast,
      addMaterial,
      updateMaterial,
      archiveMaterial,
      addCategory,
      updateCategory,
      deleteCategory,
      assignMaterialsToCategory,
      removeMaterialFromCategory,
      updateIndividualItem,
      recordStockMovement,
      checkMaterialAvailability,
      addCustomer,
      updateCustomer,
      addSupplier,
      updateSupplier,
      createRentalReservation,
      updateRentalStatus,
      extendRental,
      resolveOverdueRental,
      processReturnCheckIn,
      restockRentalToInventory,
      createDeliveryTask,
      updateDeliveryTaskStatus,
      createSalesOrder,
      fulfillSalesOrder,
      createInvoice,
      updateInvoice,
      deleteInvoice,
      recordInvoicePayment,
      recordVerbalAgreement,
      createSecurityDeposit,
      updateSecurityDeposit,
      deleteSecurityDeposit,
      recordDepositDeduction,
      recordDepositRefund,
      createDamageReport,
      createWorkOrder,
      updateWorkOrderStatus,
    }),
    [
      currentUser,
      users,
      categories,
      materials,
      stockMovements,
      customers,
      suppliers,
      rentals,
      deliveryTasks,
      salesOrders,
      invoices,
      securityDeposits,
      damageReports,
      workOrders,
      auditLogs,
      toast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};

export default AppContext;
