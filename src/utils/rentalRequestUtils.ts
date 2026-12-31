import { BadgeTone } from "../components/common/Badge"
import { RentalRequestStatus, UserRole } from "../types"

export const REQUEST_STATUS_TONE: Record<RentalRequestStatus, BadgeTone> = {
  "Pending Approval": "amber",
  "Under Review": "blue",
  Approved: "green",
  Rejected: "red",
  Returned: "gray",
}

export const REQUEST_HISTORY_ACTION_TONE: Record<string, BadgeTone> = {
  Submitted: "blue",
  Resubmitted: "purple",
  Approved: "green",
  "Review Requested": "amber",
  Rejected: "red",
  "Rental Issued": "lime",
  Returned: "gray",
}

export const formatRoleLabel = (role: UserRole | string) =>
  role.replace(/_/g, " ").toUpperCase()

export const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U"
