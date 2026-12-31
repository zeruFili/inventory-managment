import React, { useEffect, useMemo, useState } from "react"
import { RentalRequest } from "../../types"
import { useApp } from "../../context/AppContext"
import Modal from "../common/Modal"
import Icon from "../common/Icons"
import MaterialSelectorSection from "../common/MaterialSelectorSection"

interface RentalRequestModalProps {
  isOpen: boolean
  onClose: () => void
  requestToEdit?: RentalRequest | null
}

const inputClass =
  "w-full text-xs font-medium border border-gray-300 rounded-lg p-2.5 bg-white text-gray-900 focus:ring-2 focus:ring-emerald-500 outline-none"

export const RentalRequestModal: React.FC<RentalRequestModalProps> = ({
  isOpen,
  onClose,
  requestToEdit,
}) => {
  const {
    customers,
    materials,
    createRentalRequest,
    resubmitRentalRequest,
    checkRentalRequestAvailability,
  } = useApp()

  const isResubmit = !!requestToEdit

  const [customerId, setCustomerId] = useState<string>("")
  const [purpose, setPurpose] = useState<string>("")
  const [startDate, setStartDate] = useState<string>("2025-06-24T09:00")
  const [expectedReturnDate, setExpectedReturnDate] =
    useState<string>("2025-06-27T09:00")
  const [notes, setNotes] = useState<string>("")
  const [actualPrice, setActualPrice] = useState<number>(0)
  const [quotedPrice, setQuotedPrice] = useState<number>(0)
  const [actualTouched, setActualTouched] = useState<boolean>(false)
  const [quotedTouched, setQuotedTouched] = useState<boolean>(false)
  const [selectedItems, setSelectedItems] = useState<{
    materialId: string
    quantity: number
  }[]>([])
  const [comment, setComment] = useState<string>("")

  useEffect(() => {
    if (!isOpen) return
    if (requestToEdit) {
      setCustomerId(requestToEdit.customerId)
      setPurpose(requestToEdit.purpose)
      setStartDate(requestToEdit.startDate)
      setExpectedReturnDate(requestToEdit.expectedReturnDate)
      setNotes(requestToEdit.notes)
      setActualPrice(requestToEdit.actualPrice)
      setQuotedPrice(requestToEdit.quotedPrice)
      setActualTouched(true)
      setQuotedTouched(true)
      setSelectedItems(
        requestToEdit.materials.map((line) => ({
          materialId: line.materialId,
          quantity: line.quantity,
        })),
      )
    } else {
      setCustomerId(customers[0]?.id || "")
      setPurpose("")
      setStartDate("2025-06-24T09:00")
      setExpectedReturnDate("2025-06-27T09:00")
      setNotes("")
      setActualPrice(0)
      setQuotedPrice(0)
      setActualTouched(false)
      setQuotedTouched(false)
      setSelectedItems([])
    }
    setComment("")
  }, [isOpen, requestToEdit?.id])

  const startMs = new Date(startDate).getTime()
  const endMs = new Date(expectedReturnDate).getTime()
  const datesValid =
    !!startDate &&
    !!expectedReturnDate &&
    !Number.isNaN(startMs) &&
    !Number.isNaN(endMs) &&
    endMs > startMs
  const durationDays = datesValid
    ? Math.max(1, Math.ceil((endMs - startMs) / 86400000))
    : 1

  const suggestedActual = useMemo(
    () =>
      selectedItems.reduce((sum, item) => {
        const mat = materials.find((m) => m.id === item.materialId)
        return (
          sum + (mat ? mat.rentalPriceDaily * item.quantity * durationDays : 0)
        )
      }, 0),
    [selectedItems, materials, durationDays],
  )

  useEffect(() => {
    if (!isOpen || actualTouched) return
    setActualPrice(suggestedActual)
  }, [isOpen, suggestedActual, actualTouched])

  useEffect(() => {
    if (!isOpen || quotedTouched) return
    setQuotedPrice(suggestedActual)
  }, [isOpen, suggestedActual, quotedTouched])

  const availabilityPreview = useMemo(() => {
    return selectedItems
      .map((item) => {
        const mat = materials.find((m) => m.id === item.materialId)
        if (!mat) return null
        const qty = Math.max(1, Math.round(item.quantity))
        const check = datesValid
          ? checkRentalRequestAvailability(
              mat.id,
              startDate,
              expectedReturnDate,
              qty,
              requestToEdit?.id,
            )
          : {
              available: false,
              maxAvailable: 0,
              availableUnitIds: [] as string[],
              conflictingRequestIds: [] as string[],
            }
        return {
          materialId: mat.id,
          name: mat.name,
          code: mat.code,
          quantity: qty,
          ...check,
        }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
  }, [
    selectedItems,
    materials,
    startDate,
    expectedReturnDate,
    datesValid,
    checkRentalRequestAvailability,
    requestToEdit?.id,
  ])

  const margin = (Number(quotedPrice) || 0) - (Number(actualPrice) || 0)
  const marginPercent =
    actualPrice > 0 ? `${((margin / actualPrice) * 100).toFixed(1)}%` : "—"

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      customerId,
      purpose,
      startDate,
      expectedReturnDate,
      notes,
      actualPrice: Number(actualPrice) || 0,
      quotedPrice: Number(quotedPrice) || 0,
      items: selectedItems,
    }

    if (requestToEdit) {
      const ok = resubmitRentalRequest(requestToEdit.id, payload, comment)
      if (ok) onClose()
      return
    }

    const created = createRentalRequest(payload)
    if (created) onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        isResubmit
          ? "Edit & Resubmit Rental Request"
          : "New Material Rental Request"
      }
      subtitle={
        isResubmit
          ? "Address the Accountant's comments, update the request, and resubmit it for approval."
          : "Select materials from inventory, link individual units, and submit the request to the Accountant for review."
      }
      badge={isResubmit ? `RESUBMIT ${requestToEdit?.id}` : "RENTAL REQUEST"}
      maxWidth="4xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {isResubmit && requestToEdit?.reviewComment && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs">
            <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider block">
              Accountant Review Comment
            </span>
            <p className="text-amber-900 mt-1">{requestToEdit.reviewComment}</p>
            {requestToEdit.reviewedByName && (
              <span className="text-[10px] text-amber-700 block mt-1">
                Reviewed by {requestToEdit.reviewedByName} on{" "}
                {requestToEdit.reviewedAt}
              </span>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Customer *
            </label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className={inputClass}
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.type} · {c.status})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Rental Purpose *
            </label>
            <input
              type="text"
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g. Annual gala dinner seating and lighting"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Rental Start Date & Time *
            </label>
            <input
              type="datetime-local"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Expected Return Date & Time *
            </label>
            <input
              type="datetime-local"
              required
              value={expectedReturnDate}
              onChange={(e) => setExpectedReturnDate(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Rental Period
            </label>
            <div
              className={`w-full text-xs font-bold rounded-lg p-2.5 border ${
                datesValid
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-rose-50 border-rose-200 text-rose-800"
              }`}
            >
              {datesValid
                ? `${durationDays} Day(s)`
                : "Return must be after start"}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Actual Price ($) *
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={actualPrice}
              onChange={(e) => {
                setActualTouched(true)
                setActualPrice(Number(e.target.value))
              }}
              className={inputClass}
            />
            <span className="text-[10px] text-gray-500 mt-1 block">
              Catalog estimate: ${suggestedActual.toLocaleString()}
            </span>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Price Quoted to Customer ($) *
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={quotedPrice}
              onChange={(e) => {
                setQuotedTouched(true)
                setQuotedPrice(Number(e.target.value))
              }}
              className={inputClass}
            />
            <span className="text-[10px] text-gray-500 mt-1 block">
              Snapshot of the price quoted at request time.
            </span>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Quoted Margin
            </label>
            <div
              className={`w-full text-xs font-bold rounded-lg p-2.5 border ${
                margin >= 0
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-rose-50 border-rose-200 text-rose-800"
              }`}
            >
              ${margin.toLocaleString()} ({marginPercent})
            </div>
            <span className="text-[10px] text-gray-500 mt-1 block">
              Quoted minus actual price.
            </span>
          </div>
        </div>

        <MaterialSelectorSection
          mode="rental"
          title="Requested Materials & Quantities"
          subtitle="Select materials with live date-range availability checks against inventory and existing rentals"
          startDate={startDate}
          expectedReturnDate={expectedReturnDate}
          items={selectedItems}
          onItemsChange={setSelectedItems}
        />

        {availabilityPreview.length > 0 && (
          <div className="space-y-2">
            <div>
              <label className="text-xs font-bold text-gray-700 uppercase block">
                Individual Unit Linkage & Request Availability
              </label>
              <span className="text-[11px] text-gray-500 block">
                Each request is linked to specific inventory unit IDs and
                validated against active rentals and other open requests.
              </span>
            </div>
            <div className="space-y-2">
              {availabilityPreview.map((line) => (
                <div
                  key={line.materialId}
                  className={`p-3 rounded-xl border text-xs ${
                    line.available
                      ? "bg-emerald-50/50 border-emerald-200"
                      : "bg-rose-50/70 border-rose-300"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div>
                      <strong className="text-gray-900">
                        {line.quantity}× {line.name}
                      </strong>
                      <span className="text-[10px] text-gray-500 block font-mono">
                        Material ID: {line.materialId} · {line.code}
                      </span>
                    </div>
                    <span
                      className={`font-bold text-[11px] px-2 py-0.5 rounded-full inline-flex items-center gap-1 w-fit ${
                        line.available
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      <Icon
                        name={line.available ? "check" : "alert"}
                        size={11}
                      />
                      {line.available
                        ? `${line.maxAvailable} unit(s) available for these dates`
                        : `Only ${line.maxAvailable} unit(s) available for these dates`}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {line.availableUnitIds
                      .slice(0, Math.min(line.quantity, 10))
                      .map((unitId) => (
                        <span
                          key={unitId}
                          className="font-mono text-[10px] bg-white border border-gray-200 rounded px-1.5 py-0.5 text-gray-700"
                        >
                          {unitId}
                        </span>
                      ))}
                    {line.availableUnitIds.length >
                      Math.min(line.quantity, 10) && (
                      <span className="text-[10px] text-gray-500 self-center">
                        +
                        {line.availableUnitIds.length -
                          Math.min(line.quantity, 10)}{" "}
                        more available
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
            Additional Notes
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Delivery instructions, setup requirements, special terms..."
            className={inputClass}
          />
        </div>

        {isResubmit && (
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Resubmission Note (optional)
            </label>
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Explain what was corrected or updated for the Accountant..."
              className={inputClass}
            />
          </div>
        )}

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
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-emerald-950 hover:bg-emerald-900 rounded-lg transition-colors shadow-xs"
          >
            <Icon name={isResubmit ? "refresh" : "fileText"} size={13} />
            {isResubmit
              ? "Save & Resubmit to Accountant"
              : "Submit Request to Accountant"}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default RentalRequestModal
