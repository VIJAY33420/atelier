export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type UserRole = "USER" | "ADMIN";

export interface TransitionRule {
  to: OrderStatus;
  allowedRoles: UserRole[];
  requiresReason: boolean;
  restoresStock: boolean;
  setsDeliveredAt?: boolean;
  maxDaysFromDelivery?: number;
}

export const ORDER_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    { to: "CONFIRMED", allowedRoles: ["ADMIN"], requiresReason: false, restoresStock: false },
    { to: "REJECTED", allowedRoles: ["ADMIN"], requiresReason: true, restoresStock: true },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], requiresReason: true, restoresStock: true },
  ],
  CONFIRMED: [
    { to: "SHIPPED", allowedRoles: ["ADMIN"], requiresReason: false, restoresStock: false },
    { to: "REJECTED", allowedRoles: ["ADMIN"], requiresReason: true, restoresStock: true },
    { to: "CANCELLED", allowedRoles: ["USER", "ADMIN"], requiresReason: true, restoresStock: true },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      allowedRoles: ["ADMIN"],
      requiresReason: false,
      restoresStock: false,
      setsDeliveredAt: true,
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      requiresReason: true,
      restoresStock: false,
      maxDaysFromDelivery: 7,
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURN_REQUESTED: [
    { to: "RETURNED", allowedRoles: ["ADMIN"], requiresReason: false, restoresStock: true },
    { to: "RETURN_REJECTED", allowedRoles: ["ADMIN"], requiresReason: true, restoresStock: false },
  ],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const STATUS_METADATA: Record<
  OrderStatus,
  { label: string; description: string; tone: "neutral" | "info" | "warning" | "success" | "danger" }
> = {
  PENDING: {
    label: "Pending",
    description: "Order placed and awaiting store confirmation.",
    tone: "warning",
  },
  CONFIRMED: {
    label: "Confirmed",
    description: "Order confirmed and being prepared for dispatch.",
    tone: "info",
  },
  SHIPPED: {
    label: "Shipped",
    description: "Package is on the way to your delivery address.",
    tone: "info",
  },
  DELIVERED: {
    label: "Delivered",
    description: "Package has been delivered.",
    tone: "success",
  },
  CANCELLED: {
    label: "Cancelled",
    description: "Order was cancelled before shipment.",
    tone: "danger",
  },
  REJECTED: {
    label: "Rejected",
    description: "Order could not be fulfilled and was rejected.",
    tone: "danger",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    description: "Customer requested a return for review.",
    tone: "warning",
  },
  RETURNED: {
    label: "Returned",
    description: "Return approved and completed.",
    tone: "neutral",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    description: "Return request was declined after review.",
    tone: "danger",
  },
};

export const RETURN_WINDOW_DAYS = 7;

export function isWithinReturnWindow(deliveredAt?: Date | string | null, now = new Date()): boolean {
  if (!deliveredAt) return false;
  const deliveredTime = new Date(deliveredAt).getTime();
  if (Number.isNaN(deliveredTime)) return false;
  const elapsedMs = now.getTime() - deliveredTime;
  const maxMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return elapsedMs >= 0 && elapsedMs <= maxMs;
}

export function getAllowedTransitionsForRole(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): TransitionRule[] {
  const rules = ORDER_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (rule.maxDaysFromDelivery !== undefined && !isWithinReturnWindow(deliveredAt)) {
      return false;
    }
    return true;
  });
}

export function validateTransition(params: {
  from: OrderStatus;
  to: OrderStatus;
  role: UserRole;
  reason?: string;
  deliveredAt?: Date | string | null;
}): { valid: true; rule: TransitionRule } | { valid: false; error: string } {
  const { from, to, role, reason, deliveredAt } = params;
  const rules = ORDER_TRANSITIONS[from] ?? [];
  const rule = rules.find((item) => item.to === to);

  if (!rule) {
    return {
      valid: false,
      error: `Invalid order status transition from ${from} to ${to}.`,
    };
  }

  if (!rule.allowedRoles.includes(role)) {
    return {
      valid: false,
      error: `Role ${role} is not permitted to transition order from ${from} to ${to}.`,
    };
  }

  if (rule.maxDaysFromDelivery !== undefined && !isWithinReturnWindow(deliveredAt)) {
    return {
      valid: false,
      error: `Return requests are only allowed within ${rule.maxDaysFromDelivery} days of delivery.`,
    };
  }

  if (rule.requiresReason && (!reason || reason.trim().length < 3)) {
    return {
      valid: false,
      error: `A reason (at least 3 characters) is required when changing status to ${to}.`,
    };
  }

  return { valid: true, rule };
}
