import React, { useEffect, useState } from "react"
import { RentalRequest } from "../../types"
import { useApp } from "../../context/AppContext"
import Modal from "../common/Modal"
import Icon from "../common/Icons"
import Badge from "../common/Badge"
import {
  REQUEST_STATUS_TONE,
  formatRoleLabel,
} from "../../utils/rentalRequestUtils"

interface RentalRequestReviewModalProps {
  isOpen: boolean
  onClose: () => void
  request: RentalRequest | null
}

type Decision = "Approved" | "Under Review" | "Rejected"

const DECISIONS: {
  value: Decision
  label: string
  description: string
  icon: "check" | "refresh" | "close"
  activeClass: string
}[] = [
  {
    value: "Approved",
    label: "Approve / Confirm",
    description:
      "Accept the request and forward it to the Stock Manager for rental processing.",
    icon: "check",
    activeClass:
      "border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200",
  },
  {
    value: "Under Review",
    label: "Request Review",
    description:
      "Send the request back to General Management / Administration with comments.",
    icon: "refresh",
    activeClass:
      "border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-200",
  },
  {
    value: "Rejected",
    label: "Reject",
    description:
      "Decline the request with a reason. The request will not proceed.",
    icon: "close",
    activeClass:
      "border-rose-500 bg-rose-50 text-rose-950 ring-2 ring-rose-200",
  },
]

export const RentalRequestReviewModal: React.FC<RentalRequestReviewModalProps> =
  ({ isOpen, onClose, request }) => {
    const { reviewRentalRequest } = useApp()
    const [decision, setDecision] = useState<Decision>("Approved")
    const [comment, setComment] = useState<string>("")
    const [error, setError] = useState<string>("")

    useEffect(() => {
      if (isOpen) {
        setDecision("Approved")
        setComment("")
        setError("")
      }
    }, [isOpen, request?.id])

    if (!request) return null

    const commentRequired =
      decision === "Under Review" || decision === "Rejected"
    const totalUnits = request.materials.reduce(
      (sum, line) => sum + line.quantity,
      0,
    )
    const margin = request.quotedPrice - request.actualPrice

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault()
      if (commentRequired && !comment.trim()) {
        setError(
          decision === "Rejected"
            ? "Please provide a reason for rejecting this request."
            : "Please add comments explaining what needs to be reviewed or corrected.",
        )
        return
      }
      setError("")
      const ok = reviewRentalRequest(request.id, decision, comment)
      if (ok) onClose()
    }

    return (
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={`Review Rental Request ${request.id}`}
        subtitle={`Submitted by ${request.requestedByName} (${formatRoleLabel(
          request.requestedByRole,
        )}) · ${request.customerName}`}
        badge="ACCOUNTANT REVIEW"
        maxWidth="2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong className="text-sm font-bold text-gray-900 block">
                  {request.customerName}
                </strong>
                <span className="text-[11px] text-gray-500">
                  {request.purpose}
                </span>
              </div>
              <Badge tone={REQUEST_STATUS_TONE[request.status]} size="sm">
                {request.status}
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-gray-600">
              <div>
                Rental Period:{" "}
                <strong className="text-gray-900">
                  {request.startDate.replace("T", " ")} →{" "}
                  {request.expectedReturnDate.replace("T", " ")}
                </strong>
              </div>
              <div>
                Duration:{" "}
                <strong className="text-gray-900">
                  {request.rentalDurationDays} Day(s)
                </strong>
              </div>
              <div>
                Materials:{" "}
                <strong className="text-gray-900">
                  {request.materials.length} line(s) · {totalUnits} unit(s)
                </strong>
              </div>
              <div>
                Submitted:{" "}
                <strong className="text-gray-900">{request.submittedAt}</strong>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-200">
              <div className="bg-white rounded-lg border border-gray-200 p-2">
                <span className="text-[10px] font-bold text-gray-500 uppercase block">
                  Actual Price
                </span>
                <strong className="text-sm font-bold text-gray-900">
                  ${request.actualPrice.toLocaleString()}
                </strong>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-2">
                <span className="text-[10px] font-bold text-gray-500 uppercase block">
                  Quoted Price
                </span>
                <strong className="text-sm font-bold text-emerald-900">
                  ${request.quotedPrice.toLocaleString()}
                </strong>
              </div>
              <div className="bg-white rounded-lg border border-gray-200 p-2">
                <span className="text-[10px] font-bold text-gray-500 uppercase block">
                  Margin
                </span>
                <strong
                  className={`text-sm font-bold ${
                    margin >= 0 ? "text-emerald-800" : "text-rose-700"
                  }`}
                >
                  ${margin.toLocaleString()}
                </strong>
              </div>
            </div>

            <div className="text-[11px] text-gray-600">
              <strong className="text-gray-700">Materials:</strong>{" "}
              {request.materials
                .map(
                  (line) =>
                    `${line.quantity}× ${line.materialName} (${line.materialId})`,
                )
                .join(", ")}
            </div>
            {request.notes && (
              <div className="text-[11px] text-gray-600">
                <strong className="text-gray-700">Notes:</strong>{" "}
                {request.notes}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-700 uppercase">
              Accountant Decision
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {DECISIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setDecision(option.value)
                    setError("")
                  }}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    decision === option.value
                      ? option.activeClass
                      : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-xs font-bold">
                    <Icon name={option.icon} size={13} />
                    {option.label}
                  </span>
                  <span className="text-[10px] text-gray-500 block mt-1 leading-snug">
                    {option.description}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              {decision === "Approved"
                ? "Approval Comment (optional)"
                : decision === "Under Review"
                  ? "Review Comments *"
                  : "Rejection Reason *"}
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value)
                if (error) setError("")
              }}
              placeholder={
                decision === "Approved"
                  ? "Optional confirmation note for the requester..."
                  : decision === "Under Review"
                    ? "Explain what needs to be reviewed or corrected..."
                    : "Explain why this rental request is being declined..."
              }
              className="w-full text-xs font-medium border border-gray-300 rounded-lg p-2.5 bg-white text-gray-900 focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            {error && (
              <p className="text-[11px] font-semibold text-rose-700 mt-1 flex items-center gap-1">
                <Icon name="alert" size={12} /> {error}
              </p>
            )}
          </div>

          <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white rounded-lg transition-colors shadow-xs ${
                decision === "Rejected"
                  ? "bg-rose-700 hover:bg-rose-800"
                  : decision === "Under Review"
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-emerald-950 hover:bg-emerald-900"
              }`}
            >
              <Icon
                name={
                  decision === "Rejected"
                    ? "close"
                    : decision === "Under Review"
                      ? "refresh"
                      : "check"
                }
                size={13}
              />
              {decision === "Approved"
                ? "Confirm Approval"
                : decision === "Under Review"
                  ? "Send Back for Review"
                  : "Reject Request"}
            </button>
          </div>
        </form>
      </Modal>
    )
  }

export default RentalRequestReviewModal
