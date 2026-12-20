import { Table } from "@tanstack/react-table";
import type { LinksTableFeatures } from "./table-features";
import { Input } from "@/components/ui/input";
import TableFacetedFilter from "./table-faceted-filter";
import { Button } from "@/components/ui/button";
import { XIcon } from "lucide-react";
import { LuSearch } from "react-icons/lu";
import { statuses } from "./table-schema";
import { Link } from "@/server/database/schema";

interface TableToolbarProps {
  table: Table<LinksTableFeatures, Link>;
}

export default function TableToolbar({ table }: TableToolbarProps) {
  const isFiltered = table.store.state.columnFilters.length > 0;
  const statusColumn = table.getColumn("status");

  return (
    <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
      <div className="relative w-full sm:w-auto">
        <LuSearch className="absolute left-2.5 top-2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search tasks..."
          className="h-8 pl-8 w-full md:w-[250px] bg-background"
          value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("name")?.setFilterValue(event.target.value)
          }
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {statusColumn && (
          <TableFacetedFilter
            column={statusColumn}
            name="Status"
            options={[...statuses]}
          />
        )}
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-8 px-2 lg:px-3">
            Reset
            <XIcon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
