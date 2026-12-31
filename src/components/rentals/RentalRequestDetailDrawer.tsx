import React from "react"
import { RentalRequest } from "../../types"
import { useApp } from "../../context/AppContext"
import Drawer from "../common/Drawer"
import Icon from "../common/Icons"
import Badge from "../common/Badge"
import {
  REQUEST_HISTORY_ACTION_TONE,
  REQUEST_STATUS_TONE,
  formatRoleLabel,
  getInitials,
} from "../../utils/rentalRequestUtils"

interface RentalRequestDetailDrawerProps {
  request: RentalRequest | null
  onClose: () => void
  onReview?: (request: RentalRequest) => void
  onResubmit?: (request: RentalRequest) => void
  onIssue?: (request: RentalRequest) => void
  onOpenRental?: (request: RentalRequest) => void
}

export const RentalRequestDetailDrawer: React.FC<RentalRequestDetailDrawerProps> =
  ({ request, onClose, onReview, onResubmit, onIssue, onOpenRental }) => {
    const { currentUser } = useApp()
    const isStockManager = currentUser.role === "stock_manager"

    if (!request) return null

    const totalUnits = request.materials.reduce(
      (sum, line) => sum + line.quantity,
      0,
    )
    const margin = request.quotedPrice - request.actualPrice
    const marginPercent =
      request.actualPrice > 0
        ? `${((margin / request.actualPrice) * 100).toFixed(1)}%`
        : "—"

    return (
      <Drawer
        isOpen={!!request}
        onClose={onClose}
        title={`Rental Request ${request.id}`}
        subtitle={`${request.customerName} · ${request.purpose}`}
        badge={request.status.toUpperCase()}
        width="2xl"
      >
        <div className="space-y-6 text-xs">
          {/* Status & Notification Banner */}
          <div
            className={`p-4 rounded-2xl border space-y-2 ${
              request.hasUnreadUpdate
                ? "bg-amber-50/70 border-amber-300"
                : "bg-emerald-50/50 border-emerald-100"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge tone={REQUEST_STATUS_TONE[request.status]}>
                  {request.status}
                </Badge>
                {request.hasUnreadUpdate && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-900 bg-amber-200/70 border border-amber-300 px-2 py-0.5 rounded-full">
                    <Icon name="bell" size={11} /> Updated
                  </span>
                )}
                {request.linkedRentalId && (
                  <span className="text-[10px] font-bold text-emerald-900 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">
                    Rental {request.linkedRentalId}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-gray-500">
                Last updated {request.updatedAt}
              </span>
            </div>

            {request.lastUpdateMessage && (
              <p className="text-[11px] text-gray-700 flex items-start gap-1.5">
                <Icon
                  name="info"
                  size={13}
                  className="mt-0.5 shrink-0 text-amber-700"
                />
                <span>
                  <strong>
                    {formatRoleLabel(
                      request.lastUpdateByRole || request.requestedByRole,
                    )}
                    :
                  </strong>{" "}
                  {request.lastUpdateMessage}
                </span>
              </p>
            )}

            {(onReview || onResubmit || onIssue) && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {onReview &&
                  (request.status === "Pending Approval" ||
                    request.status === "Under Review") && (
                    <button
                      onClick={() => onReview(request)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-white bg-emerald-950 hover:bg-emerald-900 rounded-lg transition-colors"
                    >
                      <Icon name="fileText" size={12} /> Review Request
                    </button>
                  )}
                {onResubmit && request.status === "Under Review" && (
                  <button
                    onClick={() => onResubmit(request)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-amber-950 bg-amber-300 hover:bg-amber-400 rounded-lg transition-colors"
                  >
                    <Icon name="edit" size={12} /> Edit & Resubmit
                  </button>
                )}
                {onIssue &&
                  request.status === "Approved" &&
                  !request.linkedRentalId && (
                    <button
                      onClick={() => onIssue(request)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-white bg-emerald-950 hover:bg-emerald-900 rounded-lg transition-colors"
                    >
                      <Icon name="package" size={12} /> Process Rental
                    </button>
                  )}
              </div>
            )}
          </div>

          {/* Request Metadata */}
          <div>
            <h3 className="font-bold text-gray-900 uppercase tracking-wider mb-2">
              Request Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                <span className="text-[10px] font-bold text-gray-500 uppercase block">
                  Customer
                </span>
                <strong className="text-gray-900 block mt-0.5">
                  {request.customerName}
                </strong>
                <span className="text-[10px] text-gray-500 font-mono">
                  {request.customerId}
                </span>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                <span className="text-[10px] font-bold text-gray-500 uppercase block">
                  Rental Period
                </span>
                <strong className="text-gray-900 block mt-0.5">
                  {request.startDate.replace("T", " ")} →{" "}
                  {request.expectedReturnDate.replace("T", " ")}
                </strong>
                <span className="text-[10px] text-gray-500">
                  {request.rentalDurationDays} Day(s) duration
                </span>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                <span className="text-[10px] font-bold text-gray-500 uppercase block">
                  Requested By
                </span>
                <strong className="text-gray-900 block mt-0.5">
                  {request.requestedByName}
                </strong>
                <span className="text-[10px] text-gray-500">
                  {formatRoleLabel(request.requestedByRole)} · Submitted{" "}
                  {request.submittedAt}
                </span>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                <span className="text-[10px] font-bold text-gray-500 uppercase block">
                  Reviewed By
                </span>
                {request.reviewedByName ? (
                  <>
                    <strong className="text-gray-900 block mt-0.5">
                      {request.reviewedByName}
                    </strong>
                    <span className="text-[10px] text-gray-500">
                      {formatRoleLabel(request.reviewedByRole || "accountant")}{" "}
                      · {request.reviewedAt}
                    </span>
                  </>
                ) : (
                  <span className="text-gray-500 block mt-0.5">
                    Awaiting Accountant review
                  </span>
                )}
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 sm:col-span-2">
                <span className="text-[10px] font-bold text-gray-500 uppercase block">
                  Rental Purpose
                </span>
                <p className="text-gray-800 mt-0.5">{request.purpose}</p>
              </div>
            </div>
          </div>

          {/* Materials & Individual Unit Linkage */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 className="font-bold text-gray-900 uppercase tracking-wider">
                Materials & Linked Inventory Units
              </h3>
              <span className="text-[10px] text-gray-500">
                {request.materials.length} line(s) · {totalUnits} unit(s)
              </span>
            </div>
            <div className="space-y-2.5">
              {request.materials.map((line) => (
                <div
                  key={line.materialId}
                  className="p-3.5 bg-white rounded-xl border border-gray-200 shadow-2xs space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div>
                      <strong className="text-sm font-bold text-gray-900 block">
                        {line.materialName}
                      </strong>
                      <span className="text-[10px] text-gray-500 font-mono">
                        {line.materialId} · {line.materialCode} ·{" "}
                        {line.category}
                      </span>
                    </div>
                    <div className="text-left sm:text-right">
                      <span className="font-bold text-gray-900 block">
                        {line.quantity} unit(s)
                      </span>
                      {!isStockManager && (
                        <span className="text-[10px] text-gray-500">
                          ${line.dailyRate}/day · {request.rentalDurationDays}d
                        </span>
                      )}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-gray-500 uppercase block mb-1">
                      Linked Individual Item IDs ({line.unitIds.length})
                    </span>
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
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
                </div>
              ))}
            </div>
          </div>

          {/* Pricing */}
          {!isStockManager && (
            <div className="p-4 bg-emerald-50/40 rounded-2xl border border-emerald-100">
              <h3 className="font-bold text-gray-900 uppercase tracking-wider mb-2">
                Pricing Snapshot
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="bg-white rounded-xl border border-gray-200 p-3">
                  <span className="text-[10px] font-bold text-gray-500 uppercase block">
                    Actual Price
                  </span>
                  <strong className="text-base font-bold text-gray-900 font-display">
                    ${request.actualPrice.toLocaleString()}
                  </strong>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-3">
                  <span className="text-[10px] font-bold text-gray-500 uppercase block">
                    Price Quoted to Customer
                  </span>
                  <strong className="text-base font-bold text-emerald-950 font-display">
                    ${request.quotedPrice.toLocaleString()}
                  </strong>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-3">
                  <span className="text-[10px] font-bold text-gray-500 uppercase block">
                    Quoted Margin
                  </span>
                  <strong
                    className={`text-base font-bold font-display ${
                      margin >= 0 ? "text-emerald-800" : "text-rose-700"
                    }`}
                  >
                    ${margin.toLocaleString()}{" "}
                    <span className="text-[10px] font-sans font-semibold">
                      ({marginPercent})
                    </span>
                  </strong>
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          {request.notes && (
            <div>
              <h3 className="font-bold text-gray-900 uppercase tracking-wider mb-1.5">
                Additional Notes
              </h3>
              <p className="text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-200">
                {request.notes}
              </p>
            </div>
          )}

          {/* Linked Rental */}
          {request.linkedRentalId && (
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-gray-900 uppercase tracking-wider">
                  Linked Rental
                </h3>
                {onOpenRental && (
                  <button
                    onClick={() => onOpenRental(request)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-900 hover:text-emerald-700"
                  >
                    Open in Rentals <Icon name="arrow" size={12} />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-gray-600">
                <div>
                  Rental ID:{" "}
                  <strong className="text-gray-900 font-mono">
                    {request.linkedRentalId}
                  </strong>
                </div>
                <div>
                  Reservation #:{" "}
                  <strong className="text-gray-900 font-mono">
                    {request.linkedReservationNumber || "—"}
                  </strong>
                </div>
                <div>
                  Issued By:{" "}
                  <strong className="text-gray-900">
                    {request.issuedByName || "—"}
                  </strong>
                </div>
                <div>
                  Issued At:{" "}
                  <strong className="text-gray-900">
                    {request.issuedAt || "—"}
                  </strong>
                </div>
                <div>
                  Returned At:{" "}
                  <strong className="text-gray-900">
                    {request.returnedAt || "Not yet returned"}
                  </strong>
                </div>
              </div>
            </div>
          )}

          {/* Complete History */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-gray-900 uppercase tracking-wider">
                Complete Request History
              </h3>
              <span className="text-[10px] text-gray-500">
                {request.history.length} event(s)
              </span>
            </div>
            <div className="space-y-0">
              {request.history.map((event, index) => (
                <div key={event.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 border ${
                        index === request.history.length - 1
                          ? "bg-emerald-950 text-white border-emerald-950"
                          : "bg-white text-emerald-900 border-emerald-200"
                      }`}
                    >
                      {getInitials(event.actorName)}
                    </span>
                    {index < request.history.length - 1 && (
                      <span className="w-px flex-1 bg-gray-200 my-1" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="p-3 rounded-xl border border-gray-200 bg-white shadow-2xs">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <Badge
                          tone={
                            REQUEST_HISTORY_ACTION_TONE[event.action] || "gray"
                          }
                          size="sm"
                        >
                          {event.action}
                        </Badge>
                        <span className="text-[10px] text-gray-500 font-mono">
                          {event.timestamp}
                        </span>
                      </div>
                      <div className="mt-1.5 text-[11px] text-gray-700">
                        <strong className="text-gray-900">
                          {event.actorName}
                        </strong>{" "}
                        <span className="text-gray-500">
                          · {formatRoleLabel(event.actorRole)}
                        </span>
                      </div>
                      {(event.fromStatus || event.toStatus) && (
                        <div className="text-[10px] text-gray-500 mt-1">
                          {event.fromStatus ? `${event.fromStatus} → ` : "→ "}
                          <strong className="text-gray-800">
                            {event.toStatus}
                          </strong>
                        </div>
                      )}
                      {event.comment && (
                        <p className="text-[11px] text-gray-600 mt-1.5 bg-gray-50 border border-gray-100 rounded-lg p-2">
                          {event.comment}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Drawer>
    )
  }

export default RentalRequestDetailDrawer
