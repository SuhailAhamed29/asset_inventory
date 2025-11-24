// src/App.jsx
import { useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const INITIAL_STOCK = [
  { id: 1, make: "Dell 3520", type: "Laptop", model: "Dell Latitude 3520" },
  { id: 2, make: "Acer Aspire", type: "Laptop", model: "Acer Aspire 5" },
  { id: 3, make: "HP", type: "Laptop", model: "HP ProBook" },
  { id: 4, make: "Asus ExpertBook", type: "Laptop", model: "Asus ExpertBook B1" },
];

function App() {
  const [currentUser, setCurrentUser] = useState(null); // { username, role }
  const [allocatedAssets, setAllocatedAssets] = useState(() => {
  const saved = localStorage.getItem("allocatedAssets");
  return saved ? JSON.parse(saved) : [];
});

const [stock, setStock] = useState(() => {
  const saved = localStorage.getItem("stock");
  return saved ? JSON.parse(saved) : INITIAL_STOCK;
});

  const [lastAllocated, setLastAllocated] = useState(null); // for tick like GPay

  const handleLogout = () => {
    setCurrentUser(null);
    setLastAllocated(null);
  };

  // ====== LOGIN FLOW ======
  if (!currentUser) {
    return (
      <div className="app-container">
        <div className="card">
          <div className="app-title">Asset Inventory – FARWAS Console</div>
          <div className="app-subtitle">The Man · The Myth · The Legend</div>
          <LoginForm onLogin={setCurrentUser} />
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="card">
        {/* Common layout (top bar + picture) */}
        <AppLayout currentUser={currentUser} onLogout={handleLogout}>
          <Routes>
            {/* Dashboard – user allocation + pending */}
            <Route
              path="/"
              element={
                <DashboardPage
                  currentUser={currentUser}
                  stock={stock}
                  setStock={setStock}
                  allocatedAssets={allocatedAssets}
                  setAllocatedAssets={setAllocatedAssets}
                  lastAllocated={lastAllocated}
                  setLastAllocated={setLastAllocated}
                />
              }
            />

            {/* Allocated Assets – separate page */}
            <Route
              path="/allocated"
              element={
                <AllocatedAssetsPage
                  currentUser={currentUser}
                  allocatedAssets={allocatedAssets}
                />
              }
            />
          </Routes>
        </AppLayout>
      </div>
    </div>
  );
}

/* ======================
   COMMON LAYOUT
   ====================== */

function AppLayout({ currentUser, onLogout, children }) {
  return (
    <>
      <div className="topbar">
        <div>
          <div className="app-title">
            Welcome to the Man, the Myth, the Legend – FARWAS Console
          </div>
          <div className="app-subtitle">
            Asset Inventory by Asset Lead – {currentUser.username.toUpperCase()} ({currentUser.role})
          </div>
        </div>
        <div className="topbar-right">
          <span className="badge">
            <span>Role:</span>
            <strong>{currentUser.role.toUpperCase()}</strong>
          </span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </div>

      {/* Picture */}
      <div
        style={{
          marginBottom: 20,
          borderRadius: 16,
          border: "1px dashed #333",
          padding: 16,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div>
          <div style={{ fontSize: 14, color: "#aaaaaa" }}>Asset Lead</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>FARWAS</div>
          <div style={{ fontSize: 12, color: "#888888", marginTop: 6 }}>
            “Plug. Play. Allocate. Track every laptop like a legend.”
          </div>
        </div>

        {/* If you added image, replace this block with your <img /> version */}
        <div
          style={{
            width: 300,
            height: 350,
            borderRadius: "50%",
            border: "2px solid #00c853",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            textAlign: "center",
          }}
        >
          <img
    src="./public/anbu.png"
    alt="FARWAS"
    style={{ width: "100%", height: "100%", objectFit: "cover" }}
  />
        </div>
      </div>

      {children}
    </>
  );
}

/* ======================
   DASHBOARD PAGE (/)
   ====================== */

function DashboardPage({
  currentUser,
  stock,
  setStock,
  allocatedAssets,
  setAllocatedAssets,
  lastAllocated,
  setLastAllocated,
}) {
  return (
    <>
      {/* Small summary + link to allocated page */}
      <div className="section">
        <div className="section-title">Inventory Overview</div>
        <p className="small-text" style={{ marginBottom: 10 }}>
          Quick summary of your assets. Use the button below to view detailed allocated assets.
        </p>

        <div
          style={{
            display: "flex",
            gap: 16,
            flexWrap: "wrap",
            marginBottom: 12,
          }}
        >
          <SummaryCard label="Total Stock (Initial + Added)">
            {stock.length + allocatedAssets.length}
          </SummaryCard>
          <SummaryCard label="Allocated Assets">
            {allocatedAssets.length}
          </SummaryCard>
          <SummaryCard label="Pending (Unallocated)">
            {stock.length}
          </SummaryCard>
        </div>

        <Link to="/allocated">
          <button>View Allocated Assets</button>
        </Link>
      </div>

      {/* USER SECTION: allocate asset */}
      <div className="section">
        <div className="section-title">Allocate Asset (User Module)</div>
        <p className="small-text" style={{ marginBottom: 10 }}>
          User can only plug &amp; play: select laptop, employee details and allocate. No editing of inventory.
        </p>
        <UserAllocationForm
          stock={stock}
          onAllocate={(allocation) => {
            // Remove from stock
            setStock((prev) => prev.filter((item) => item.id !== allocation.stockId));
            // Add to allocated
            setAllocatedAssets((prev) => [
              ...prev,
              {
                id: Date.now(),
                ...allocation,
                allocatedAt: new Date().toLocaleString(),
              },
            ]);
            setLastAllocated(allocation);
          }}
        />

        {/* GPay-style tick after successful allocation */}
        {lastAllocated && (
          <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 10 }}>
            <div className="success-tick">✓</div>
            <div className="small-text">
              Asset allocated successfully to <strong>{lastAllocated.employeeName}</strong>.
            </div>
          </div>
        )}
      </div>

      {/* PENDING STOCK ONLY on this page */}
      <div className="section">
        <div className="section-title">Pending Inventory (Unallocated Stock)</div>
        <p className="small-text">
          All laptops and desktops that are not yet allocated to employees.
        </p>
        <PendingStockTable stock={stock} />
      </div>

      {/* ADMIN ONLY: manage stock + allocations */}
      {currentUser.role === "admin" && (
        <div className="section">
          <div className="section-title">Admin Console</div>
          <p className="small-text">
            Admin can add new stock and manage allocated assets.
          </p>
          <AdminPanel
            stock={stock}
            setStock={setStock}
            allocatedAssets={allocatedAssets}
            setAllocatedAssets={setAllocatedAssets}
          />
        </div>
      )}
    </>
  );
}

// Excel Export Function
const downloadAllocatedExcel = (allocatedAssets) => {
  const worksheet = XLSX.utils.json_to_sheet(allocatedAssets);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Allocated Assets");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const dataBlob = new Blob([excelBuffer], {
    type: "application/octet-stream",
  });

  saveAs(dataBlob, "allocated_assets.xlsx");
};

/* ======================
   ALLOCATED ASSETS PAGE (/allocated)
   ====================== */

function AllocatedAssetsPage({ currentUser, allocatedAssets }) {
  return (
    <>
      <div className="section">
        <div className="section-title">Allocated Assets</div>
        <p className="small-text" style={{ marginBottom: 10 }}>
          Detailed list of all assets that have been allocated to employees.
        </p>

        <div style={{ marginBottom: 14 }}>
          <Link to="/">
            <button>← Back to Dashboard</button>
          </Link>
        </div>

        {/* ADD DOWNLOAD BUTTON HERE */}
        <button
          onClick={() => downloadAllocatedExcel(allocatedAssets)}
          style={{ marginBottom: 12 }}
        >
          Download Allocated Assets (Excel)
        </button>

        <InventoryTable assets={allocatedAssets} />

        {allocatedAssets.length === 0 && (
          <p className="small-text" style={{ marginTop: 10 }}>
            No assets allocated yet. Go to Dashboard and allocate one.
          </p>
        )}
      </div>
    </>
  );
}

/* ======================
   SUMMARY CARD (small stats)
   ====================== */

function SummaryCard({ label, children }) {
  return (
    <div
      style={{
        flex: "0 0 150px",
        borderRadius: 12,
        border: "1px solid #222",
        padding: 10,
      }}
    >
      <div className="small-text" style={{ marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 18, fontWeight: 600 }}>{children}</div>
    </div>
  );
}

/* ======================
   LOGIN FORM COMPONENT
   ====================== */

function LoginForm({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!username || !password) {
      setError("Please enter username and password.");
      return;
    }

    if (username === "admin" && password === "admin") {
      onLogin({ username, role: "admin" });
      return;
    }

    // Any other user gets "user" role
    onLogin({ username, role: "user" });
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="form-field">
        <label className="form-label">Username</label>
        <input
          placeholder="Enter username (admin for full access)"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            setError("");
          }}
        />
      </div>
      <div className="form-field">
        <label className="form-label">Password</label>
        <input
          type="password"
          placeholder="Enter password (admin)"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
        />
      </div>
      {error && <div style={{ color: "#ff5252", fontSize: 12 }}>{error}</div>}
      <button type="submit">Login</button>
    </form>
  );
}

/* ======================
   USER ALLOCATION FORM
   ====================== */

function UserAllocationForm({ stock, onAllocate }) {
  const [selectedStockId, setSelectedStockId] = useState("");
  const [employeeName, setEmployeeName] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [department, setDepartment] = useState("");
  const [entity, setEntity] = useState("");
  const [hostname, setHostname] = useState("");
  const [serialNo, setSerialNo] = useState("");
  const [modelOverride, setModelOverride] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedStockId || !employeeName || !employeeId || !department || !entity) {
      alert("Please fill all required fields.");
      return;
    }

    const stockItem = stock.find((s) => String(s.id) === String(selectedStockId));
    if (!stockItem) {
      alert("Selected stock item not found.");
      return;
    }

    onAllocate({
      stockId: stockItem.id,
      employeeName,
      employeeId,
      department,
      entity,
      assetMake: stockItem.make,
      assetType: stockItem.type,
      model: modelOverride || stockItem.model,
      serialNo,
      hostname,
    });

    // Clear form
    setSelectedStockId("");
    setEmployeeName("");
    setEmployeeId("");
    setDepartment("");
    setEntity("");
    setHostname("");
    setSerialNo("");
    setModelOverride("");
  };

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-field">
        <label className="form-label">Select Laptop (Asset Make)</label>
        <select
          value={selectedStockId}
          onChange={(e) => setSelectedStockId(e.target.value)}
        >
          <option value="">-- Choose from pending stock --</option>
          {stock.map((item) => (
            <option key={item.id} value={item.id}>
              {item.make} • {item.model} ({item.type})
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label className="form-label">Employee Name</label>
        <input
          value={employeeName}
          onChange={(e) => setEmployeeName(e.target.value)}
          placeholder="Employee full name"
        />
      </div>

      <div className="form-field">
        <label className="form-label">Employee ID / Code</label>
        <input
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
          placeholder="Emp code"
        />
      </div>

      <div className="form-field">
        <label className="form-label">Department</label>
        <input
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          placeholder="Eg: IT, HR, Finance"
        />
      </div>

      <div className="form-field">
        <label className="form-label">Entity</label>
        <input
          value={entity}
          onChange={(e) => setEntity(e.target.value)}
          placeholder="Eg: Vidal Health, etc."
        />
      </div>

      <div className="form-field">
        <label className="form-label">Hostname of Asset</label>
        <input
          value={hostname}
          onChange={(e) => setHostname(e.target.value)}
          placeholder="Eg: LAP-VID-1234"
        />
      </div>

      <div className="form-field">
        <label className="form-label">Serial Number</label>
        <input
          value={serialNo}
          onChange={(e) => setSerialNo(e.target.value)}
          placeholder="Serial no of device"
        />
      </div>

      <div className="form-field">
        <label className="form-label">Model (optional override)</label>
        <input
          value={modelOverride}
          onChange={(e) => setModelOverride(e.target.value)}
          placeholder="If model different from default"
        />
      </div>

      <div className="form-field" style={{ alignSelf: "flex-end" }}>
        <button type="submit">Allocate Asset</button>
      </div>
    </form>
  );
}

/* ======================
   INVENTORY TABLE
   ====================== */

function InventoryTable({ assets }) {
  if (!assets.length) {
    return <div className="small-text">No assets allocated yet.</div>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Employee Name</th>
            <th>Emp ID</th>
            <th>Department</th>
            <th>Entity</th>
            <th>Asset Make</th>
            <th>Type</th>
            <th>Model</th>
            <th>Serial No</th>
            <th>Hostname</th>
            <th>Allocated At</th>
          </tr>
        </thead>
        <tbody>
          {assets.map((a) => (
            <tr key={a.id}>
              <td>{a.employeeName}</td>
              <td>{a.employeeId}</td>
              <td>{a.department}</td>
              <td>{a.entity}</td>
              <td>{a.assetMake}</td>
              <td>{a.assetType}</td>
              <td>{a.model}</td>
              <td>{a.serialNo}</td>
              <td>{a.hostname}</td>
              <td>{a.allocatedAt}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ======================
   PENDING STOCK TABLE
   ====================== */

function PendingStockTable({ stock }) {
  if (!stock.length) {
    return <div className="small-text">No pending stock. All assets allocated 🎉</div>;
  }

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Asset Make</th>
            <th>Type</th>
            <th>Model</th>
          </tr>
        </thead>
        <tbody>
          {stock.map((s) => (
            <tr key={s.id}>
              <td>{s.make}</td>
              <td>{s.type}</td>
              <td>{s.model}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ======================
   ADMIN PANEL (ADMIN ONLY)
   ====================== */

function AdminPanel({ stock, setStock, allocatedAssets, setAllocatedAssets }) {
  const [make, setMake] = useState("");
  const [type, setType] = useState("Laptop");
  const [model, setModel] = useState("");

  const addStock = (e) => {
    e.preventDefault();
    if (!make || !model) {
      alert("Please fill make and model.");
      return;
    }
    setStock((prev) => [
      ...prev,
      {
        id: Date.now(),
        make,
        type,
        model,
      },
    ]);
    setMake("");
    setModel("");
    setType("Laptop");
  };

  const deleteAllocation = (id) => {
    const asset = allocatedAssets.find((a) => a.id === id);
    if (!asset) return;

    if (!window.confirm("Move this asset back to pending stock and remove allocation?")) return;

    // Add back to stock as a simple entry
    setStock((prev) => [
      ...prev,
      {
        id: Date.now(),
        make: asset.assetMake,
        type: asset.assetType,
        model: asset.model,
      },
    ]);

    // Remove from allocated
    setAllocatedAssets((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div style={{ marginTop: 12 }}>
      <div
        style={{
          borderRadius: 12,
          border: "1px solid #222",
          padding: 16,
          marginBottom: 16,
        }}
      >
        <div className="section-title" style={{ marginBottom: 10 }}>
          Add New Pending Asset (Stock)
        </div>
        <form
          onSubmit={addStock}
          className="form-grid"
          style={{ marginBottom: 8 }}
        >
          <div className="form-field">
            <label className="form-label">Asset Make</label>
            <input
              value={make}
              onChange={(e) => setMake(e.target.value)}
              placeholder="Eg: Dell 3520 / Asus ExpertBook"
            />
          </div>
          <div className="form-field">
            <label className="form-label">Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="Laptop">Laptop</option>
              <option value="Desktop">Desktop</option>
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Model</label>
            <input
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Eg: Latitude 3520, Aspire 5"
            />
          </div>
          <div className="form-field" style={{ alignSelf: "flex-end" }}>
            <button type="submit">Add to Pending Stock</button>
          </div>
        </form>
        <div className="small-text">
          Admin can preload laptops / desktops here. Users will see them in the dropdown.
        </div>
      </div>

      <div
        style={{
          borderRadius: 12,
          border: "1px solid #222",
          padding: 16,
        }}
      >
        <div className="section-title" style={{ marginBottom: 10 }}>
          Manage Allocated Assets
        </div>
        {allocatedAssets.length === 0 ? (
          <div className="small-text">No allocations yet.</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Emp ID</th>
                  <th>Make</th>
                  <th>Model</th>
                  <th>Serial</th>
                  <th>Hostname</th>
                  <th>Allocated At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {allocatedAssets.map((a) => (
                  <tr key={a.id}>
                    <td>{a.employeeName}</td>
                    <td>{a.employeeId}</td>
                    <td>{a.assetMake}</td>
                    <td>{a.model}</td>
                    <td>{a.serialNo}</td>
                    <td>{a.hostname}</td>
                    <td>{a.allocatedAt}</td>
                    <td>
                      <button type="button" onClick={() => deleteAllocation(a.id)}>
                        De-allocate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
