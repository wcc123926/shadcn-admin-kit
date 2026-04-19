import { useListContext, useUnselectAll, useTranslate, Translate } from "ra-core";
import {
  ColumnsButton,
  DataTable,
  ExportButton,
  List,
  ReferenceField,
  Count,
  TextInput,
  ReferenceInput,
  AutocompleteInput,
  BulkDeleteButton,
  SelectAllButton,
} from "@/components/admin";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RotateCcw, FilterX } from "lucide-react";
import isEqual from "lodash/isEqual";

import { AddressField } from "../customers/AddressField";
import { FullNameField } from "../customers/FullNameField";
import { BulkMarkAsDeliveredButton } from "./BulkMarkAsDeliveredButton";
import { BulkMarkAsCancelledButton } from "./BulkMarkAsCancelledButton";

const storeKeyByStatus = {
  ordered: "orders.list1",
  delivered: "orders.list2",
  cancelled: "orders.list3",
};

const ListActions = () => {
  const { filterValues, setFilters, displayedFilters } = useListContext();
  const unselectAll = useUnselectAll("orders");
  const translate = useTranslate();
  const status =
    (filterValues.status as "ordered" | "delivered" | "cancelled") ?? "ordered";

  const hasActiveFilters = !isEqual(filterValues, { status: "ordered" }) && 
    !isEqual(filterValues, { status: "delivered" }) && 
    !isEqual(filterValues, { status: "cancelled" });

  const handleClearFilters = () => {
    unselectAll();
    setFilters({ status: filterValues.status || "ordered" }, displayedFilters);
  };

  return (
    <div className="flex items-center gap-2">
      {hasActiveFilters && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleClearFilters}
          className="gap-1"
        >
          <FilterX className="h-4 w-4" />
          <Translate i18nKey="ra.action.remove_all_filters">Clear Filters</Translate>
        </Button>
      )}
      <ColumnsButton storeKey={storeKeyByStatus[status]} />
      <ExportButton />
    </div>
  );
};

const filters = [
  <TextInput source="q" placeholder="Search" label={false} alwaysOn />,
  <ReferenceInput
    source="customer_id"
    reference="customers"
    sort={{ field: "last_name", order: "ASC" }}
    alwaysOn
  >
    <AutocompleteInput placeholder="Filter by customer" label={false} />
  </ReferenceInput>,
];

export const OrderList = () => (
  <List
    sort={{ field: "date", order: "DESC" }}
    filterDefaultValues={{ status: "ordered" }}
    filters={filters}
    perPage={25}
    actions={<ListActions />}
    queryOptions={{ meta: { embed: ["customer"] } }}
  >
    <TabbedDataTable />
  </List>
);

const TabbedDataTable = () => {
  const listContext = useListContext();
  const { filterValues, setFilters, displayedFilters } = listContext;
  const unselectAll = useUnselectAll("orders");

  const handleChange = (value: string) => () => {
    unselectAll();
    setFilters({ ...filterValues, status: value }, displayedFilters);
  };

  const currentStatus = (filterValues.status as "ordered" | "delivered" | "cancelled") ?? "ordered";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Tabs value={currentStatus} className="flex-1 -gap-2">
          <TabsList className="w-full">
            <TabsTrigger value="ordered" onClick={handleChange("ordered")}>
              Ordered{" "}
              <Badge variant="outline" className="hidden md:inline-flex">
                <Count
                  filter={{
                    ...filterValues,
                    status: "ordered",
                  }}
                />
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="delivered" onClick={handleChange("delivered")}>
              Delivered
              <Badge variant="outline" className="hidden md:inline-flex">
                <Count
                  filter={{
                    ...filterValues,
                    status: "delivered",
                  }}
                />
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="cancelled" onClick={handleChange("cancelled")}>
              Cancelled{" "}
              <Badge variant="outline" className="hidden md:inline-flex">
                <Count
                  filter={{
                    ...filterValues,
                    status: "cancelled",
                  }}
                />
              </Badge>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="ordered">
            <OrdersTable storeKey={storeKeyByStatus.ordered} status="ordered" />
          </TabsContent>
          <TabsContent value="delivered">
            <OrdersTable storeKey={storeKeyByStatus.delivered} status="delivered" />
          </TabsContent>
          <TabsContent value="cancelled">
            <OrdersTable storeKey={storeKeyByStatus.cancelled} status="cancelled" />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

const OrdersTable = ({ storeKey, status }: { storeKey: string; status: string }) => (
  <DataTable
    storeKey={storeKey}
    bulkActionButtons={
      <>
        <SelectAllButton />
        {status === "ordered" && <BulkMarkAsDeliveredButton />}
        {status !== "cancelled" && <BulkMarkAsCancelledButton />}
        <BulkDeleteButton />
      </>
    }
  >
    <DataTable.Col
      source="date"
      render={(record) => new Date(record.date).toLocaleString()}
    />
    <DataTable.Col source="reference" className="hidden md:table-cell" />
    <DataTable.Col
      source="customer.last_name"
      label="resources.orders.fields.customer_id"
      className="hidden md:table-cell"
    >
      <ReferenceField source="customer_id" reference="customers" link={false}>
        <FullNameField />
      </ReferenceField>
    </DataTable.Col>
    <DataTable.NumberCol
      source="basket.length"
      label="resources.orders.fields.nb_items"
      className="hidden md:table-cell"
    />
    <DataTable.NumberCol
      source="total"
      options={{ style: "currency", currency: "USD" }}
    />
    <DataTable.Col
      label="resources.orders.fields.address"
      className="hidden md:table-cell"
    >
      <ReferenceField source="customer_id" reference="customers" link={false}>
        <AddressField />
      </ReferenceField>
    </DataTable.Col>
  </DataTable>
);
