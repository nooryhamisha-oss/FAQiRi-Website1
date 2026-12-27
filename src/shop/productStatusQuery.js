export function productStatusUpdateQuery(productId, requestedStatus) {
  const nextStatus = requestedStatus === "active" ? "published" : requestedStatus === "archived" ? "archived" : "draft";
  const sourceStatuses = requestedStatus === "active"
    ? ["draft"]
    : requestedStatus === "draft"
      ? ["published"]
      : ["draft", "published"];
  const statusFilter = sourceStatuses.length === 1
    ? "eq." + sourceStatuses[0]
    : "in.(" + sourceStatuses.join(",") + ")";

  return {
    nextStatus,
    query: new URLSearchParams({ id: "eq." + String(productId), status: statusFilter }),
  };
}
