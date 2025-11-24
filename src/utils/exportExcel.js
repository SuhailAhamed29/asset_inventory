import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export function downloadAllocatedExcel(allocatedAssets) {
  if (!allocatedAssets || allocatedAssets.length === 0) {
    alert("No allocated assets found.");
    return;
  }

  const sheetData = allocatedAssets.map((a) => ({
    "Employee Name": a.employeeName,
    "Emp ID": a.employeeId,
    Department: a.department,
    Entity: a.entity,
    "Asset Make": a.assetMake,
    Type: a.assetType,
    Model: a.model,
    "Serial No": a.serialNo,
    Hostname: a.hostname,
    "Allocated At": a.allocatedAt,
  }));

  const worksheet = XLSX.utils.json_to_sheet(sheetData);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Allocated Assets");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  saveAs(
    new Blob([excelBuffer], { type: "application/octet-stream" }),
    "Allocated_Assets.xlsx"
  );
}
