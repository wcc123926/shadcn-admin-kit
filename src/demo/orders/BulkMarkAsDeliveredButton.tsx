import {
  useUpdateMany,
  useNotify,
  useUnselectAll,
  useListContext,
  Translate,
  type Identifier,
} from "ra-core";
import { Button } from "@/components/ui/button";
import { PackageCheck } from "lucide-react";

const noSelection: Identifier[] = [];

export const BulkMarkAsDeliveredButton = () => {
  const { selectedIds = noSelection } = useListContext();
  const notify = useNotify();
  const unselectAll = useUnselectAll("orders");

  const [updateMany, { isPending }] = useUpdateMany(
    "orders",
    { ids: selectedIds, data: { status: "delivered" } },
    {
      mutationMode: "undoable",
      onSuccess: () => {
        notify("resources.orders.notifications.marked_as_delivered_success", {
          type: "info",
          undoable: true,
        });
        unselectAll();
      },
      onError: () => {
        notify("resources.orders.notifications.marked_as_delivered_error", {
          type: "error",
        });
      },
    },
  );

  return (
    <Button onClick={() => updateMany()} disabled={isPending}>
      <PackageCheck />
      <Translate i18nKey="resources.orders.action.mark_as_delivered">Mark as Delivered</Translate>
    </Button>
  );
};
