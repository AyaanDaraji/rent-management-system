"use client";
import { useEffect, useState } from "react";
import { useRef } from "react";
// UseRef - used to store a value that stays the same between renders
import "./BankStatementGet.css";

export default function BankStatementPage() {
  const [statements, setStatements] = useState([]);
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);

  async function getStatements() {
    const response = await fetch("https://localhost:44347/api/BankStatement/GetAllStatements");
    const data = await response.json();
    setStatements(data);
  }

  useEffect(() => { getStatements(); }, []);

  async function uploadFile() {
    if (!file) {alert("No file uploaded!!!");
      return;}

    //FormData special built in browser object designed for sending files
    const formData = new FormData();
    formData.append("file", file);

    try { const response = await fetch("https://localhost:44347/api/BankStatement/UploadStatement", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      setFile(null);
      if (fileInputRef.current) { fileInputRef.current.value = "";}

      getStatements();

    } catch (error) { console.log(error);}
  }

  return (
    <div className="Statement-Container">
      <div className="Header_Statement"><p>Bank Statement</p></div>

      <div className="Import-Statement">
        <input
          type="file"
          accept=".xlsx"
          ref={fileInputRef}
          onChange={(e) => setFile(e.target.files[0])}
        />
        <button className="Import-Btn" onClick={uploadFile}>Import</button>
      </div>

      <div className="StatementInfo-Row">
          <div className="Header-Date"><h3>Date</h3></div>
          <div className="Header-Particulars"><h3>Transaction note</h3></div>
          <div className="Header-Credit"><h3>Credit</h3></div>
          <div className="Header-Debit"><h3>Debit</h3></div>
      </div>

      <div className="StatementData-Container">

        <div className="StatementTable-data">
          {statements.map((s) => (
            <div className="Statement-Table-rows" key={s.ID}>
              <div className="data-Date">{s.Transaction_Date}</div>
              <div className="data-Particulars">{s.Particulars}</div>
              <div className="data-Credit">{s.Credits ?? ""}</div>
              <div className="data-Debit">{s.Debits != null ? -s.Debits : ""}</div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

