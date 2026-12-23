"use client";
import { useState, useEffect } from "react";
import "./Dashboard.css";

export default function DashboardPage() {
  const [statements, setStatements] = useState([]);
  const [renters, setRenters] = useState([]);
  const [apts, setApts] = useState([]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));   // like "2026-10"

  async function getStatements() {
    const response = await fetch("https://localhost:44347/api/BankStatement/GetAllStatements");
    setStatements(await response.json());
  }

  async function getRenters() {
    const response = await fetch("https://localhost:44347/api/Renter/GetAllRenters");
    setRenters(await response.json());
  }

  async function getApts() {
    const response = await fetch("https://localhost:44347/api/Apt/GetAllApt");
    setApts(await response.json());
  }

  useEffect(() => { getStatements(); getRenters(); getApts(); }, []);

  //find building name from ID
  function getBuildingName(aptId) {
    const apt = apts.find((a) => a.Apt_ID == aptId);
    return apt ? apt.Building_Name : "Not Found";
  }

  //finds flat number from ID
  function getFlatNo(aptId) {
    const apt = apts.find((a) => a.Apt_ID == aptId);
    return apt ? apt.Flat_No : "";
  }

  //finds renters name from ID
  function getRenterName(renterId) {
    const renter = renters.find((r) => r.RenterID == renterId);
    return renter ? renter.Renter_Name : "Unknown";
  }

  // Lowercase, and remove spaces and symbols so the match is forgiving
  function clean(text) {
    return (text || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  //made the array of payments
  const payments = [];

  //Matching payments get added to Array payments 
  for (const s of statements) {
    if (s.Credits == null) continue;

    //Go on every bank statement and find credit and skip debit
    for (const renter of renters) {
      const note = clean(getBuildingName(renter.Apt_ID) + "-" + renter.Renter_Name);

      //For this bank row go through every renter for each build the note their QR code uses
      if (clean(s.Particulars).includes(note)) {
//Clean bank row text & check if it has renters note If yes this bank credit is a payment from this renter-push
        payments.push({
          ID: s.ID,
          Renter_ID: renter.RenterID,
          Apt_ID: renter.Apt_ID,
          Month: s.Transaction_Date.slice(0, 7),
          Date: s.Transaction_Date,
          Amount: s.Credits,
        });
      }}}

  //How much 1 renter paid in the selected month from calender
  function getPaid(renter) {
    let total = 0;
    for (const p of payments) {
      if (p.Renter_ID == renter.RenterID && p.Month == month) {
        total = total + p.Amount;
      }
    }

    return total;
  }

  function getPending(renter) {
    const pending = renter.Rent - getPaid(renter);
    return pending > 0 ? pending : 0;
  }

  const activeRenters = renters.filter((r) => r.Active);
  const paidList = payments.filter((p) => p.Month == month);
  const dueList = activeRenters.filter((r) => getPending(r) > 0);

  const expected = activeRenters.reduce((sum, r) => sum + r.Rent, 0);
  const income = paidList.reduce((sum, p) => sum + p.Amount, 0);
  const totalPending = activeRenters.reduce((sum, r) => sum + getPending(r), 0);

  return (
    <div className="Dashboard-Container">
      <div className="Header_Dashboard">
        <p>Owner Dashboard</p>
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
      </div>

      <div className="Due-Section">
        <h3>Due from renters</h3>

        <div className="DueTable-Row DueTable-Head">
          <span>Renter</span>
          <span>Building</span>
          <span>Flat</span>
          <span>Rent</span>
          <span>Paid</span>
          <span>Due</span>
        </div>

        {dueList.map((renter) => (
          <div className="DueTable-Row" key={renter.RenterID}>
            <span>{renter.Renter_Name}</span>
            <span>{getBuildingName(renter.Apt_ID)}</span>
            <span>{getFlatNo(renter.Apt_ID)}</span>
            <span>{renter.Rent}</span>
            <span>{getPaid(renter)}</span>
            <span className="Dashboard-Red">₹{getPending(renter)}</span>
          </div>
        ))}

      </div>

      <div className="Due-Section">
        <h3>Paid this month</h3>

        <div className="DueTable-Row DueTable-Head">
          <span>Renter</span>
          <span>Building</span>
          <span>Flat</span>
          <span>Amount</span>
          <span>Date</span>
        </div>

        {paidList.map((p) => (
          <div className="DueTable-Row" key={p.ID}>
            <span>{getRenterName(p.Renter_ID)}</span>
            <span>{getBuildingName(p.Apt_ID)}</span>
            <span>{getFlatNo(p.Apt_ID)}</span>
            <span className="Dashboard-Green">₹{p.Amount}</span>
            <span>{p.Date}</span>
          </div>
        ))}

      </div>

      <div className="Dashboard-Cards">
        <div className="Dashboard-Card">
          <h4>Income this month</h4>
          <p className="Dashboard-Big Dashboard-Dark">₹{income}</p>
          <span>of {expected} expected</span>
        </div>

        <div className="Dashboard-Card">
          <h4>Total pending</h4>
          <p className="Dashboard-Big">{totalPending}</p>
          <span>across active renters</span>
        </div>

      </div>
    </div>
  );
}