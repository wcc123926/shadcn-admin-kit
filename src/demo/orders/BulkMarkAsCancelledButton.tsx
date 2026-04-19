import {
  useUpdateMany,
  useNotify,
  useUnselectAll,
  useListContext,
  Translate,
  type Identifier,
} from "ra-core";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

const noSelection: Identifier[] = [];

export const BulkMarkAsCancelledButton = () => {
  const { selectedIds = noSelection } = useListContext();
  const notify = useNotify();
  const unselectAll = useUnselectAll("orders");

  const [updateMany, { isPending }] = useUpdateMany(
    "orders",
    { ids: selectedIds, data: { status: "cancelled" } },
    {
      mutationMode: "undoable",
      onSuccess: () => {
        notify("resources.orders.notifications.marked_as_cancelled_success", {
          type: "info",
          undoable: true,
        });
        unselectAll();
      },
      onError: () => {
        notify("resources.orders.notifications.marked_as_cancelled_error", {
          type: "error",
        });
      },
    },
  );

  return (
    <Button variant="destructive" onClick={() => updateMany()} disabled={isPending}>
      <XCircle />
      <Translate i18nKey="resources.orders.action.mark_as_cancelled">Cancel Orders</Translate>
    </Button>
  );
};
