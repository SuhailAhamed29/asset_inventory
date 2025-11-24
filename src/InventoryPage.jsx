import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function InventoryPage() {
  // ---------- 1. INVENTORY (STATIC FOR NOW) ----------
  const initialInventory = [
    {
      id: 1,
      assetMake: "HP",
      type: "Laptop",
      model: "ProBook",
      serialNo: "ABC123",
    },
    {
      id: 2,
      assetMake: "Dell",
      type: "Laptop",
      model: "Latitude",
      serialNo: "XYZ789",
    },
    {
      id: 3,
      assetMake: "Lenovo",
      type: "Laptop",
      model: "ThinkPad",
      serialNo: "123LEN",
    }
  ];

  // ---------- 2. LOCAL STORAGE HANDLING ----------
  const [allocatedAssets, setAllocatedAssets] = useState([]);

  useEffect(() => {
    const savedData = localStorage.getItem("allocatedAssets");
    if (savedData) {
      setAllocatedAssets(JSON.parse(savedData));
    }
  }, []);

  const saveToLocalStorage = (data) => {
    localStorage.setItem("allocatedAssets", JSON.stringify(data));
  };

  // ---------- 3. ALLOCATE FUNCTION ----------
  const allocateAsset = (asset) => {
    const employeeName = prompt("Enter Employee Name:");
    const empId = prompt("Enter Employee ID:");
    const department = prompt("Enter Department:");
    const entity = prompt("Enter Entity:");

    const newEntry = {
      employeeName,
      empId,
      department,
      entity,
      assetMake: asset.assetMake,
      type: asset.type,
      model: asset.model,
      serialNo: asset.serialNo,
      allocatedAt: new Date().toLocaleString(),
    };

    const updatedList = [...allocatedAssets, newEntry];
    setAllocatedAssets(updatedList);
    saveToLocalStorage(updatedList);
  };

  // ---------- 4. DOWNLOAD EXCEL ----------
  const downloadAllocatedExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(allocatedAssets);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Allocated Assets");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array"
    });

    const dataBlob = new Blob([excelBuffer], {
      type: "application/octet-stream"
    });

    saveAs(dataBlob, "allocated_assets.xlsx");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Inventory Dashboard</h2>

      {/* ---------- INVENTORY TABLE ---------- */}
      <h3>Available Inventory</h3>
      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>Make</th>
            <th>Type</th>
            <th>Model</th>
            <th>Serial No</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {initialInventory
            .filter(item => !allocatedAssets.some(a => a.serialNo === item.serialNo))
            .map(item => (
              <tr key={item.id}>
                <td>{item.assetMake}</td>
                <td>{item.type}</td>
                <td>{item.model}</td>
                <td>{item.serialNo}</td>
                <td>
                  <button onClick={() => allocateAsset(item)}>Allocate</button>
                </td>
              </tr>
          ))}
        </tbody>
      </table>

      <br />

      {/* ---------- ALLOCATED TABLE ---------- */}
      <h3>Allocated Assets</h3>
      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>Employee</th>
            <th>ID</th>
            <th>Dept</th>
            <th>Entity</th>
            <th>Make</th>
            <th>Type</th>
            <th>Model</th>
            <th>Serial No</th>
            <th>Allocated At</th>
          </tr>
        </thead>
        <tbody>
          {allocatedAssets.map((a, index) => (
            <tr key={index}>
              <td>{a.employeeName}</td>
              <td>{a.empId}</td>
              <td>{a.department}</td>
              <td>{a.entity}</td>
              <td>{a.assetMake}</td>
              <td>{a.type}</td>
              <td>{a.model}</td>
              <td>{a.serialNo}</td>
              <td>{a.allocatedAt}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <br />

      <button onClick={downloadAllocatedExcel}>
        Download Excel
      </button>
    </div>
  );
}
