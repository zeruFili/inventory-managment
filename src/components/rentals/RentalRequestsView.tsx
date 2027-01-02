import React, { useEffect, useMemo, useState } from "react"
import { RentalRequest } from "../../types"
import { useApp } from "../../context/AppContext"
import Icon from "../common/Icons"
import Badge from "../common/Badge"
import Modal from "../common/Modal"
import StatCard from "../common/StatCard"
import RentalRequestModal from "./RentalRequestModal"
import RentalRequestReviewModal from "./RentalRequestReviewModal"
import RentalRequestDetailDrawer from "./RentalRequestDetailDrawer"
import {
  REQUEST_HISTORY_ACTION_TONE,
  REQUEST_STATUS_TONE,
  formatRoleLabel,
} from "../../utils/rentalRequestUtils"

const ACTION_SECTION: Record<string, string> = {
  Submitted: "border-sky-200 bg-sky-50/70 border-l-sky-500",
  Resubmitted: "border-purple-200 bg-purple-50/70 border-l-purple-500",
  Approved: "border-emerald-200 bg-emerald-50/70 border-l-emerald-500",
  "Review Requested": "border-amber-200 bg-amber-50/70 border-l-amber-500",
  Rejected: "border-rose-200 bg-rose-50/70 border-l-rose-500",
  "Rental Issued": "border-lime-200 bg-lime-50/70 border-l-lime-500",
  Returned: "border-gray-200 bg-gray-100/70 border-l-gray-400",
}

interface RentalRequestsViewProps {
  onNavigate?: (module: string) => void
}

interface RentalRequestCardProps {
  request: RentalRequest
  highlightUnread: boolean
  hideFinance: boolean
  canSubmit: boolean
  canReview: boolean
  canIssue: boolean
  onOpen: (request: RentalRequest) => void
  onReview: (request: RentalRequest) => void
  onResubmit: (request: RentalRequest) => void
  onIssue: (request: RentalRequest) => void
}

const RentalRequestCard: React.FC<RentalRequestCardProps> = ({
  request,
  highlightUnread,
  hideFinance,
  canSubmit,
  canReview,
  canIssue,
  onOpen,
  onReview,
  onResubmit,
  onIssue,
}) => {
  const isUnread = highlightUnread && request.hasUnreadUpdate
  const totalUnits = request.materials.reduce(
    (sum, line) => sum + line.quantity,
    0,
  )
  const linkedUnits = request.materials.reduce(
    (sum, line) => sum + line.unitIds.length,
    0,
  )
  const margin = request.quotedPrice - request.actualPrice

  return (
    <div
      onClick={() => onOpen(request)}
      className={`group relative rounded-2xl border p-4 sm:p-5 shadow-2xs transition-all cursor-pointer ${
        isUnread
          ? "bg-amber-50/50 border-amber-400 ring-2 ring-amber-200 hover:ring-amber-300"
          : "bg-white border-gray-200 hover:border-emerald-300 hover:shadow-md"
      }`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-sm font-extrabold text-gray-900">
              {request.id}
            </span>
            <Badge tone={REQUEST_STATUS_TONE[request.status]} size="sm">
              {request.status}
            </Badge>
            {request.status === "Approved" && request.linkedRentalId && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-900 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">
                <Icon name="check" size={10} /> Issued ·{" "}
                {request.linkedRentalId}
              </span>
            )}
            {isUnread && (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-950 bg-amber-300 border border-amber-400 px-2 py-0.5 rounded-full">
                <Icon name="bell" size={10} /> UPDATED
              </span>
            )}
          </div>
          <strong className="text-sm font-bold text-gray-900 block mt-1.5">
            {request.customerName}
          </strong>
          <span className="text-[11px] text-gray-500 block line-clamp-1">
            {request.purpose}
          </span>
        </div>
        <div className="text-left sm:text-right shrink-0">
          <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 block">
            Submitted
          </span>
          <span className="text-[11px] font-semibold text-gray-700 block">
            {request.submittedAt}
          </span>
          <span className="text-[10px] text-gray-500 block">
            by {request.requestedByName} ·{" "}
            {formatRoleLabel(request.requestedByRole)}
          </span>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3 text-[11px]">
        <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
          <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 block">
            Rental Period
          </span>
          <strong className="text-gray-800 block mt-0.5">
            {request.startDate.slice(0, 10)} →{" "}
            {request.expectedReturnDate.slice(0, 10)}
          </strong>
          <span className="text-[10px] text-gray-500">
            {request.rentalDurationDays} day(s) duration
          </span>
        </div>
        <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
          <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 block">
            Materials Linked
          </span>
          <strong className="text-gray-800 block mt-0.5">
            {request.materials.length} line(s) · {totalUnits} unit(s)
          </strong>
          <span className="text-[10px] text-gray-500">
            {linkedUnits} individual item ID(s)
          </span>
        </div>
        {!hideFinance ? (
          <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
            <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 block">
              Actual → Quoted
            </span>
            <strong className="text-gray-800 block mt-0.5">
              ${request.actualPrice.toLocaleString()} → $
              {request.quotedPrice.toLocaleString()}
            </strong>
            <span
              className={`text-[10px] font-semibold ${
                margin >= 0 ? "text-emerald-700" : "text-rose-700"
              }`}
            >
              Margin ${margin.toLocaleString()}
            </span>
          </div>
        ) : (
          <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
            <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 block">
              Stock Status
            </span>
            <strong className="text-gray-800 block mt-0.5">
              {request.linkedRentalId
                ? `Issued · ${request.linkedRentalId}`
                : "Awaiting processing"}
            </strong>
            <span className="text-[10px] text-gray-500">
              {request.linkedRentalId
                ? request.linkedReservationNumber
                : "Approved for stock issuance"}
            </span>
          </div>
        )}
      </div>

      {/* Material Lines */}
      <div className="mt-3 border border-gray-100 rounded-xl divide-y divide-gray-100 bg-white overflow-hidden">
        {request.materials.map((line) => (
          <div
            key={line.materialId}
            className="px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
          >
            <div className="min-w-0">
              <strong className="text-gray-900 block truncate">
                {line.quantity}× {line.materialName}
              </strong>
              <span className="text-[10px] text-gray-400 font-mono">
                {line.materialId} · {line.materialCode}
              </span>
            </div>
            <span className="text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-semibold shrink-0">
              {line.unitIds.length} unit ID(s)
            </span>
          </div>
        ))}
      </div>

      {/* Request Updates Timeline */}
      <div className="mt-3">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Request Updates
          </span>
          <span className="text-[10px] text-gray-400">
            {request.history.length} event(s)
          </span>
        </div>
        <div className="space-y-2">
          {request.history.map((event) => (
            <div
              key={event.id}
              className={`rounded-xl border border-l-4 p-3 text-[11px] ${
                ACTION_SECTION[event.action] ||
                "border-gray-200 bg-gray-50 border-l-gray-400"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <Badge
                  tone={REQUEST_HISTORY_ACTION_TONE[event.action] || "gray"}
                  size="sm"
                >
                  {event.action}
                </Badge>
                <span className="text-[10px] text-gray-500 font-mono">
                  {event.timestamp}
                </span>
              </div>
              <div className="mt-1.5 text-gray-700">
                <strong className="text-gray-900">{event.actorName}</strong>{" "}
                <span className="text-gray-500">
                  · {formatRoleLabel(event.actorRole)}
                </span>
              </div>
              {(event.fromStatus || event.toStatus) && (
                <div className="text-[10px] text-gray-500 mt-0.5">
                  {event.fromStatus ? `${event.fromStatus} → ` : "→ "}
                  <strong className="text-gray-800">{event.toStatus}</strong>
                </div>
              )}
              {event.comment && (
                <p className="text-gray-600 mt-1.5">{event.comment}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] text-gray-500 inline-flex items-center gap-1">
          <Icon name="clock" size={12} /> Updated {request.updatedAt}
        </span>
        <div
          className="flex flex-wrap items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {canReview &&
            (request.status === "Pending Approval" ||
              request.status === "Under Review") && (
              <button
                onClick={() => onReview(request)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-white bg-emerald-950 hover:bg-emerald-900 rounded-lg transition-colors"
              >
                <Icon name="fileText" size={12} /> Review
              </button>
            )}
          {canSubmit && request.status === "Under Review" && (
            <button
              onClick={() => onResubmit(request)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-amber-950 bg-amber-300 hover:bg-amber-400 rounded-lg transition-colors"
            >
              <Icon name="edit" size={12} /> Edit & Resubmit
            </button>
          )}
          {canSubmit && request.status === "Pending Approval" && (
            <span className="text-[10px] font-semibold text-gray-500">
              Awaiting Accountant review
            </span>
          )}
          {canSubmit &&
            request.status === "Approved" &&
            !request.linkedRentalId && (
              <span className="text-[10px] font-semibold text-emerald-700">
                Approved — awaiting Stock Manager
              </span>
            )}
          {canSubmit && request.status === "Rejected" && (
            <span className="text-[10px] font-semibold text-rose-600">
              Rejected by Accountant
            </span>
          )}
          {canSubmit && request.status === "Returned" && (
            <span className="text-[10px] font-semibold text-gray-500">
              Materials returned
            </span>
          )}
          {canIssue &&
            request.status === "Approved" &&
            !request.linkedRentalId && (
              <button
                onClick={() => onIssue(request)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-white bg-emerald-950 hover:bg-emerald-900 rounded-lg transition-colors"
              >
                <Icon name="package" size={12} /> Process Rental
              </button>
            )}
          {canIssue &&
            request.status === "Approved" &&
            request.linkedRentalId && (
              <span className="text-[10px] font-semibold text-emerald-700">
                Issued as {request.linkedRentalId}
              </span>
            )}
          <button
            onClick={() => onOpen(request)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
          >
            <Icon name="eye" size={12} /> Details & History
          </button>
        </div>
      </div>
    </div>
  )
}

export const RentalRequestsView: React.FC<RentalRequestsViewProps> = ({
  onNavigate,
}) => {
  const {
    rentalRequests,
    currentUser,
    can,
    markRentalRequestRead,
    issueRentalRequest,
  } = useApp()

  const role = currentUser.role
  const isAdminOrGM = role === "admin" || role === "general_management"
  const isAccountant = role === "accountant"
  const isStockManager = role === "stock_manager"

  const canSubmit = can("manage_rental_requests")
  const canReview = can("review_rental_requests")
  const canIssue = can("issue_rental_requests")

  const [activeTab, setActiveTab] = useState<string>("All")
  const [search, setSearch] = useState("")

  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null,
  )
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [requestToEditId, setRequestToEditId] = useState<string | null>(null)
  const [requestToReviewId, setRequestToReviewId] = useState<string | null>(
    null,
  )
  const [requestToIssueId, setRequestToIssueId] = useState<string | null>(null)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [historyFrom, setHistoryFrom] = useState("")
  const [historyTo, setHistoryTo] = useState("")

  useEffect(() => {
    setActiveTab(isAccountant ? "Pending Approval" : "All")
  }, [role, isAccountant])

  const visibleRequests = useMemo(() => {
    if (isStockManager) {
      return rentalRequests.filter((r) => r.status === "Approved")
    }
    return rentalRequests
  }, [rentalRequests, isStockManager])

  const tabs = useMemo(() => {
    if (isStockManager) {
      return [
        { key: "All", label: "All Approved" },
        { key: "Awaiting Issue", label: "Awaiting Issue" },
        { key: "Issued", label: "Issued Rentals" },
      ]
    }
    return [
      { key: "All", label: "All Requests" },
      { key: "Pending Approval", label: "Pending Approval" },
      { key: "Under Review", label: "Under Review" },
      { key: "Approved", label: "Approved" },
      { key: "Rejected", label: "Rejected" },
    ]
  }, [isStockManager])

  const countForTab = (tab: string) => {
    if (tab === "All") return visibleRequests.length
    if (tab === "Awaiting Issue") {
      return visibleRequests.filter(
        (r) => r.status === "Approved" && !r.linkedRentalId,
      ).length
    }
    if (tab === "Issued") {
      return visibleRequests.filter(
        (r) => r.status === "Approved" && !!r.linkedRentalId,
      ).length
    }
    return visibleRequests.filter((r) => r.status === tab).length
  }

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase()
    return visibleRequests
      .filter((r) => {
        if (activeTab === "All") return true
        if (activeTab === "Awaiting Issue") {
          return r.status === "Approved" && !r.linkedRentalId
        }
        if (activeTab === "Issued") {
          return r.status === "Approved" && !!r.linkedRentalId
        }
        return r.status === activeTab
      })
      .filter((r) => {
        if (!q) return true
        return (
          r.id.toLowerCase().includes(q) ||
          r.customerName.toLowerCase().includes(q) ||
          r.purpose.toLowerCase().includes(q) ||
          r.requestedByName.toLowerCase().includes(q) ||
          r.notes.toLowerCase().includes(q) ||
          (r.linkedRentalId || "").toLowerCase().includes(q) ||
          r.materials.some(
            (m) =>
              m.materialName.toLowerCase().includes(q) ||
              m.materialCode.toLowerCase().includes(q) ||
              m.materialId.toLowerCase().includes(q) ||
              m.unitIds.some((u) => u.toLowerCase().includes(q)),
          )
        )
      })
      .sort((a, b) => {
        if (isAdminOrGM && a.hasUnreadUpdate !== b.hasUnreadUpdate) {
          return a.hasUnreadUpdate ? -1 : 1
        }
        return (
          b.updatedAt.localeCompare(a.updatedAt) ||
          b.submittedAt.localeCompare(a.submittedAt) ||
          b.id.localeCompare(a.id)
        )
      })
  }, [visibleRequests, activeTab, search, isAdminOrGM])

  const historyRequests = useMemo(() => {
    return rentalRequests
      .filter((r) => {
        const isRequester = r.requestedById === currentUser.id
        const actedOn = r.history.some((e) => e.actorName === currentUser.name)
        return isRequester || actedOn
      })
      .filter((r) => {
        const first = r.submittedAt.slice(0, 10)
        const last = r.updatedAt.slice(0, 10)
        if (historyFrom && last < historyFrom) return false
        if (historyTo && first > historyTo) return false
        return true
      })
      .sort(
        (a, b) =>
          b.updatedAt.localeCompare(a.updatedAt) ||
          b.submittedAt.localeCompare(a.submittedAt) ||
          b.id.localeCompare(a.id),
      )
  }, [rentalRequests, currentUser.id, currentUser.name, historyFrom, historyTo])

  const selectedRequest =
    rentalRequests.find((r) => r.id === selectedRequestId) || null
  const requestToEdit =
    rentalRequests.find((r) => r.id === requestToEditId) || null
  const requestToReview =
    rentalRequests.find((r) => r.id === requestToReviewId) || null
  const requestToIssue =
    rentalRequests.find((r) => r.id === requestToIssueId) || null

  const pendingCount = rentalRequests.filter(
    (r) => r.status === "Pending Approval",
  ).length
  const underReviewCount = rentalRequests.filter(
    (r) => r.status === "Under Review",
  ).length
  const approvedCount = rentalRequests.filter(
    (r) => r.status === "Approved",
  ).length
  const awaitingIssueCount = rentalRequests.filter(
    (r) => r.status === "Approved" && !r.linkedRentalId,
  ).length
  const issuedCount = rentalRequests.filter(
    (r) => r.status === "Approved" && !!r.linkedRentalId,
  ).length

  const openRequest = (request: RentalRequest) => {
    setSelectedRequestId(request.id)
    if (isAdminOrGM && request.hasUnreadUpdate) {
      markRentalRequestRead(request.id)
    }
  }

  const handleConfirmIssue = () => {
    if (!requestToIssue) return
    const ok = issueRentalRequest(requestToIssue.id)
    if (ok) {
      setRequestToIssueId(null)
    }
  }

  const headerBadge = isAccountant
    ? "ACCOUNTANT REVIEW · INCOMING RENTAL REQUESTS"
    : isStockManager
      ? "STOCK MANAGER · APPROVED RENTAL QUEUE"
      : "MATERIAL RENTAL REQUEST & APPROVAL WORKFLOW"

  const headerTitle = isAccountant
    ? "Rental Request Approvals"
    : isStockManager
      ? "Approved Rentals — Stock Processing"
      : "Material Rental Requests"

  const headerSubtitle = isAccountant
    ? "Review incoming rental requests from General Management / Administration. Approve, request review with comments, or reject with a reason."
    : isStockManager
      ? "Only requests approved by the Accountant appear here. Processing a request deducts available stock, marks units as rented, and creates the rental."
      : "Submit material rental requests for Accountant approval, track statuses, and follow every review decision and comment."

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-gray-100">
        <div>
          <span className="text-[11px] font-bold tracking-wider text-emerald-800 uppercase bg-emerald-50 border border-emerald-200/60 px-2.5 py-0.5 rounded-full">
            {headerBadge}
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 font-display mt-1">
            {headerTitle}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5 max-w-3xl">
            {headerSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsHistoryOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-emerald-950 bg-white border border-emerald-200 rounded-lg hover:bg-emerald-50 transition-colors shadow-xs"
          >
            <Icon name="clock" size={14} />
            History
          </button>
          {canSubmit && (
            <button
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-950 rounded-lg hover:bg-emerald-900 transition-colors shadow-xs"
            >
              <Icon name="plus" size={14} />
              New Rental Request
            </button>
          )}
        </div>
      </div>

      {/* Role-specific KPI Strip */}
      {isStockManager ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <StatCard
            title="Awaiting Issue"
            value={awaitingIssueCount}
            note="Approved requests ready to process"
            trend={awaitingIssueCount > 0 ? "alert" : "neutral"}
            icon="package"
            tone="yellow"
            onClick={() => setActiveTab("Awaiting Issue")}
          />
          <StatCard
            title="Issued Rentals"
            value={issuedCount}
            note="Active rentals created from requests"
            trend="up"
            icon="check"
            tone="green"
            onClick={() => setActiveTab("Issued")}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <StatCard
            title="Pending Approval"
            value={pendingCount}
            note="Awaiting Accountant review"
            trend="neutral"
            icon="clock"
            tone="yellow"
            onClick={() => setActiveTab("Pending Approval")}
          />
          <StatCard
            title="Under Review"
            value={underReviewCount}
            note="Returned for correction"
            trend="neutral"
            icon="refresh"
            tone="blue"
            onClick={() => setActiveTab("Under Review")}
          />
          <StatCard
            title="Approved"
            value={approvedCount}
            note="Confirmed by Accountant"
            trend="up"
            icon="check"
            tone="green"
            onClick={() => setActiveTab("Approved")}
          />
        </div>
      )}

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto pb-1 max-w-full">
            {tabs.map((tab) => {
              const count = countForTab(tab.key)
              const isActive = activeTab === tab.key
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap inline-flex items-center gap-1.5 ${
                    isActive
                      ? "bg-emerald-950 text-white shadow-xs"
                      : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                  }`}
                >
                  {tab.label}
                  {count > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <div className="pt-2 border-t border-gray-100">
          <div className="relative">
            <Icon
              name="search"
              size={15}
              className="absolute left-3 top-2.5 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by request ID, customer, purpose, material, material ID, individual unit ID, or linked rental..."
              className="w-full text-xs font-medium pl-9 pr-3 py-2 border border-gray-200 rounded-lg bg-gray-50/50 text-gray-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Request Cards */}
      {filteredRequests.length > 0 ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredRequests.map((request) => (
            <RentalRequestCard
              key={request.id}
              request={request}
              highlightUnread={isAdminOrGM}
              hideFinance={isStockManager}
              canSubmit={canSubmit && isAdminOrGM}
              canReview={canReview}
              canIssue={canIssue && isStockManager}
              onOpen={openRequest}
              onReview={(r) => setRequestToReviewId(r.id)}
              onResubmit={(r) => setRequestToEditId(r.id)}
              onIssue={(r) => setRequestToIssueId(r.id)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-2xs">
          <Icon
            name="fileText"
            size={34}
            className="mx-auto text-gray-300 mb-2"
          />
          <strong className="block text-gray-800 text-sm font-bold font-display">
            No rental requests found
          </strong>
          <p className="text-xs text-gray-500 mt-1">
            {isStockManager
              ? "No Accountant-approved rental requests are waiting for stock processing."
              : search
                ? "Adjust your search or select a different status tab."
                : canSubmit
                  ? "Submit a new material rental request to send it to the Accountant for review."
                  : "There are no rental requests in this view yet."}
          </p>
        </div>
      )}

      {/* Create / Resubmit Modal */}
      <RentalRequestModal
        isOpen={isCreateOpen || !!requestToEditId}
        onClose={() => {
          setIsCreateOpen(false)
          setRequestToEditId(null)
        }}
        requestToEdit={requestToEdit}
      />

      {/* Accountant Review Modal */}
      <RentalRequestReviewModal
        isOpen={!!requestToReviewId}
        onClose={() => setRequestToReviewId(null)}
        request={requestToReview}
      />

      {/* Stock Manager Issue Confirmation Modal */}
      <Modal
        isOpen={!!requestToIssueId}
        onClose={() => setRequestToIssueId(null)}
        title={`Process Rental Request ${requestToIssue?.id || ""}`}
        subtitle="Only Accountant-approved requests can be converted into active rentals."
        badge="STOCK MANAGER · INVENTORY DEDUCTION"
        maxWidth="2xl"
      >
        {requestToIssue && (
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase block">
                  Customer
                </span>
                <strong className="text-gray-900">
                  {requestToIssue.customerName}
                </strong>
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase block">
                  Rental Period
                </span>
                <strong className="text-gray-900">
                  {requestToIssue.startDate.replace("T", " ")} →{" "}
                  {requestToIssue.expectedReturnDate.replace("T", " ")}
                </strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[10px] font-bold text-gray-500 uppercase block">
                  Purpose
                </span>
                <strong className="text-gray-900">
                  {requestToIssue.purpose}
                </strong>
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase block">
                  Approved By
                </span>
                <strong className="text-gray-900">
                  {requestToIssue.reviewedByName} · {requestToIssue.reviewedAt}
                </strong>
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-500 uppercase block">
                  Approval Comment
                </span>
                <span className="text-gray-700">
                  {requestToIssue.reviewComment || "—"}
                </span>
              </div>
            </div>

            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="bg-gray-50 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                Quantities to Deduct & Unit IDs to Mark as Rented
              </div>
              <div className="divide-y divide-gray-100">
                {requestToIssue.materials.map((line) => (
                  <div key={line.materialId} className="p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <strong className="text-gray-900 block">
                          {line.materialName}
                        </strong>
                        <span className="text-[10px] font-mono text-gray-500">
                          {line.materialId} · {line.materialCode}
                        </span>
                      </div>
                      <span className="font-bold text-gray-900 shrink-0">
                        {line.quantity} unit(s)
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                      {line.unitIds.map((unitId) => (
                        <span
                          key={unitId}
                          className="font-mono text-[10px] bg-emerald-50 text-emerald-900 border border-emerald-200 rounded px-1.5 py-0.5"
                        >
                          {unitId}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-950 flex items-start gap-2">
              <Icon name="alert" size={14} className="mt-0.5 shrink-0" />
              <span>
                Processing this request will create a new active rental
                reservation, deduct the quantities above from available
                inventory, increment rented-out stock, and mark the linked
                individual units as Rented
                {role !== "stock_manager" && (
                  <>
                    {" "}
                    with a rental invoice raised for the quoted price of $
                    {requestToIssue.quotedPrice.toLocaleString()}
                  </>
                )}
                . This action cannot be undone.
              </span>
            </div>

            <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRequestToIssueId(null)}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmIssue}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-emerald-950 hover:bg-emerald-900 rounded-lg transition-colors shadow-xs"
              >
                <Icon name="package" size={13} />
                Confirm & Deduct Inventory
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* History Modal */}
      <Modal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        title="Request History"
        subtitle="Review your previously submitted rental requests and the requests you have received."
        badge="RENTAL REQUEST ACTIVITY · ALL ROLES"
        maxWidth="5xl"
      >
        <div className="space-y-4 text-xs">
          {/* Date / period filter */}
          <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200">
            <div className="flex items-center gap-2 mb-2.5">
              <Icon name="calendar" size={14} className="text-gray-500" />
              <span className="font-bold text-gray-700">
                Filter by date period
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[10px] font-bold text-gray-500 uppercase block mb-1">
                  From
                </span>
                <input
                  type="date"
                  value={historyFrom}
                  onChange={(e) => setHistoryFrom(e.target.value)}
                  className="w-full text-xs font-medium px-3 py-2 border border-gray-200 rounded-lg bg-white text-gray-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-bold text-gray-500 uppercase block mb-1">
                  To
                </span>
                <input
                  type="date"
                  value={historyTo}
                  onChange={(e) => setHistoryTo(e.target.value)}
                  className="w-full text-xs font-medium px-3 py-2 border border-gray-200 rounded-lg bg-white text-gray-900 focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </label>
            </div>
            {(historyFrom || historyTo) && (
              <button
                onClick={() => {
                  setHistoryFrom("")
                  setHistoryTo("")
                }}
                className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-900 hover:text-emerald-700 transition-colors"
              >
                <Icon name="close" size={12} /> Clear filter
              </button>
            )}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              {historyRequests.length} request(s)
            </span>
            <span className="text-[10px] text-gray-400">
              Organized newest first
            </span>
          </div>

          {historyRequests.length > 0 ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {historyRequests.map((request) => (
                <RentalRequestCard
                  key={request.id}
                  request={request}
                  highlightUnread={false}
                  hideFinance={isStockManager}
                  canSubmit={false}
                  canReview={false}
                  canIssue={false}
                  onOpen={(r) => {
                    setIsHistoryOpen(false)
                    openRequest(r)
                  }}
                  onReview={() => {}}
                  onResubmit={() => {}}
                  onIssue={() => {}}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
              <Icon
                name="clock"
                size={34}
                className="mx-auto text-gray-300 mb-2"
              />
              <strong className="block text-gray-800 text-sm font-bold font-display">
                No request history found
              </strong>
              <p className="text-xs text-gray-500 mt-1">
                {historyFrom || historyTo
                  ? "No requests match your selected date period."
                  : "You don't have any submitted or received rental requests yet."}
              </p>
            </div>
          )}
        </div>
      </Modal>

      {/* Detail Drawer */}
      <RentalRequestDetailDrawer
        request={selectedRequest}
        onClose={() => setSelectedRequestId(null)}
        onReview={
          canReview
            ? (req) => {
                setRequestToReviewId(req.id)
              }
            : undefined
        }
        onResubmit={
          canSubmit && isAdminOrGM
            ? (req) => {
                setRequestToEditId(req.id)
              }
            : undefined
        }
        onIssue={
          canIssue && isStockManager
            ? (req) => {
                setRequestToIssueId(req.id)
              }
            : undefined
        }
        onOpenRental={
          onNavigate
            ? () => {
                setSelectedRequestId(null)
                onNavigate("Rentals")
              }
            : undefined
        }
      />
    </div>
  )
}

export default RentalRequestsView
