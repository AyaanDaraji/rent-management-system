"use client";
import { useState } from "react";
import { useEffect } from "react";
import "./RenterGet.css";
import Link from "next/link";

export default function RentersPage() {
  const [statements, setStatements] = useState([]);
  const [renters, setRenters] = useState([]);
  const [apts, setApts] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [openRenter, setOpenRenter] = useState(null);
  const [rentAgg, setRentAgg] = useState([]);

  async function getRenters() {
    const response = await fetch("https://localhost:44347/api/Renter/GetAllRenters",);
    const data = await response.json();
    setRenters(data);
  }

  async function getApts() { const response = await fetch("https://localhost:44347/api/Apt/GetAllApt");
    const data = await response.json();
    setApts(data);
  }

  async function getStatements() {
  const response = await fetch("https://localhost:44347/api/BankStatement/GetAllStatements");
  setStatements(await response.json());
  }

  async function getRentAgg() {
  const response = await fetch("https://localhost:44347/api/RentAgg/GetAllRentAgg");
  setRentAgg(await response.json());
  }

  useEffect(() => { getRenters(); getApts(); getStatements();getRentAgg();}, []);


  // to get current month
     const today = new Date();                                              //+1 to get month right 0-11
     const thisMonth = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0");
                                                            //Pad Start adds 0 if only 1 digit in month
     const todayText = thisMonth + "-" + String(today.getDate()).padStart(2, "0");
  //using apartment ID finds apartment name
  function getBuildingName(aptId) {
    const apt = apts.find((a) => a.Apt_ID == aptId);
    return apt ? apt.Building_Name : "Not_Found";
  }

  //using apartment ID finds apartment flatno
  function getFlatNo(aptId) {
    const apt = apts.find((a) => a.Apt_ID == aptId);
    return apt ? apt.Flat_No : "Not_Found";
  }

  // Lowercase & Clean text by removing spaces & symbols
  function clean(text) {
    return (text || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  // Bank credits that carry this renter's note: "Building-RenterName"
  // Find bank payments belonging to a renter
  function getPaymentsForRenter(renter) {
    const note = clean(getBuildingName(renter.Apt_ID) + "-" + renter.Renter_Name);
    return statements.filter((s) => s.Credits != null && clean(s.Particulars).includes(note));
  }


  // Calculate the rent for this month
    function getReceivedThisMonth(renter) {
      let total = 0;

      for (const s of getPaymentsForRenter(renter)) {
        //Check the transaction month
        if (s.Transaction_Date.substring(0, 7) == thisMonth) {
          total = total + s.Credits;
        }
      }
      return total;
    }

    // "2026-10" becomes a number so months can be counted
function monthNumber(text) {
  const parts = text.split("-");
  return Number(parts[0]) * 12 + Number(parts[1]);
}

// The nth rent due date: n = 0 is the start date, n = 1 is one month later, and so on
function getDueDate(startText, n) {
  const parts = startText.substring(0, 10).split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;   // months count from 0 to 11
  const day = Number(parts[2]);

  // Last day of that month, so a start day of 31 becomes 28 in February
  const lastDay = new Date(year, month + n + 1, 0).getDate();

  return new Date(year, month + n, Math.min(day, lastDay));
}

 // How many rents have come due up to today (and not after the end date)
function getMonthsTillNow(renter) {
  const end = new Date(renter.End_Date.substring(0, 10) + "T00:00:00");
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const lastDate = now < end ? now : end;

  let months = 0;

  while (getDueDate(renter.Start_Date, months) <= lastDate) {
    months++;
  }

  return months;
}

  // Rent due so far: each agreement uses its own rent and its own dates
    function getRentDueAllAgreements(renter) {
    let total = 0;
    let found = false;

    for (const agg of rentAgg) {
    if (agg.Renter_ID != renter.RenterID) continue;

      found = true;
      const months = getMonthsTillNow({ Start_Date: agg.Rent_StartDate, End_Date: agg.Rent_EndDate });
      total = total + (agg.Rent + (Number(agg.Parking_Fees) || 0)) * months;
    }

    // No agreement entered fall back to the renter's own rent and dates
    if (!found) {
      total = renter.Rent * getMonthsTillNow(renter);
    }

    return total;
  }

    // Everything this renter has paid up to today, any date
    function getReceivedAllTime(renter) {
      let total = 0;

      for (const s of getPaymentsForRenter(renter)) {
        if (s.Transaction_Date.substring(0, 10) <= todayText) {
          total = total + Number(s.Credits);
        }
      }

      return total;
    }

    // Total pending till today
    function getPendingTillNow(renter) {
    const pending = getRentDueAllAgreements(renter) - getReceivedAllTime(renter);
    return pending > 0 ? pending : 0;
    }
  

    // This month's rent, only if the agreement covers this month
      function getRentThisMonth(renter) {
      const agg = getCurrentAgg(renter);
      const startText = agg ? agg.Rent_StartDate : renter.Start_Date;
      const endText = agg ? agg.Rent_EndDate : renter.End_Date;
      const rent = agg ? agg.Rent + (Number(agg.Parking_Fees) || 0) : renter.Rent;

      const n = monthNumber(thisMonth) - monthNumber(startText.substring(0, 7));
      if (n < 0) return 0;

      const due = getDueDate(startText, n);
      const end = new Date(endText.substring(0, 10) + "T00:00:00");
      const now = new Date();
      now.setHours(0, 0, 0, 0);

      return due <= now && due <= end ? rent : 0;
    }

    // The agreement running today: the latest one that has already started
    function getCurrentAgg(renter) {
      let current = null;

      for (const agg of rentAgg) {
        if (agg.Renter_ID != renter.RenterID) continue;

        if (agg.Rent_StartDate.substring(0, 10) <= todayText) {
          if (current == null || agg.Rent_StartDate > current.Rent_StartDate) {
            current = agg;
          }
        }
      }

      return current;
    }

    //Calculate pending rent
    function getPendingForRenter(renter) {
    const pending = getRentThisMonth(renter) - getReceivedThisMonth(renter);
    return pending > 0 ? pending : 0;
    }

    // opens and close thes the table
      function toggleRenter(id) {
        if (openRenter === id) {
          setOpenRenter(null);
        } else {
          setOpenRenter(id);
        }
      }

  return (
    <div className="Renter-Container">
      <div className="Header_Renters">
        <p>Renters details</p>
        <input
          type="text"
          placeholder="Search name"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
        />
        <Link className="Add-Renter_Btn" href="/RenterAdd"> Add Renter </Link>
      </div>

      <div className="Renter-data-Container">
        <div className="RenterInfo-Row">
          <h3>Name</h3>
          <h3>Phone</h3>
          <h3>Building</h3>
          <h3>Flat No</h3>
          <h3>Start Date</h3>
          <h3>End Date</h3>
          <h3>Deposit</h3>
          <h3>Rent</h3>
          <h3>Parking</h3>
        </div>

        <div className="Renter-Table-data">
          {renters
            .filter((renter) => renter.Renter_Name.toLowerCase().includes( searchName.toLowerCase(),),)
            .map((renter) => (
              <div key={renter.RenterID}>
                <div className="Renter-Table-rows">
                  <span>{renter.Renter_Name}</span>
                  <span>{renter.Phone_No}</span>
                  <span>{getBuildingName(renter.Apt_ID)}</span>
                  <span>{getFlatNo(renter.Apt_ID)}</span>
                  <span>{renter.Start_Date}</span>
                  <span>{renter.End_Date}</span>
                  <span>{renter.Deposit}</span>
                  <span>{renter.Rent}</span>
                  <span>{getCurrentAgg(renter) ? getCurrentAgg(renter).Parking_Fees : 0}</span>

                  <div className="card-Btn">
                  <span><button className="rents-Link" onClick={() => toggleRenter(renter.RenterID)}>Rents</button></span>
                  <span><Link className="UpdateRenter-Link" href={"/RenterUpdate/" + renter.RenterID}>Update</Link></span>
                  </div>
                </div>

                {openRenter === renter.RenterID && (
                  <div className="Rent-InnerTable">
                    <div className="Rent-InnerTable-Header">
                    <h3>Date</h3>
                    <h3>Amount</h3>
                    <h3>Bank note</h3>
                  </div>
                  {getPaymentsForRenter(renter).map((s) => (
                    <div className="Rent-InnerTable-Row" key={s.ID}>
                      <p>{s.Transaction_Date}</p>
                      <p>{s.Credits}</p>
                      <p>{s.Particulars}</p>
                    </div>
                  ))}
                  <div className="Renter-Summary-Row">
                      <span>This month Rent: <b>{getRentThisMonth(renter)}</b></span>
                      <span>Received this month: <b>{getReceivedThisMonth(renter)}</b></span>
                      <span>Pending this month: <b>{getPendingForRenter(renter) > 0 ? getPendingForRenter(renter) : "PAID"}</b></span>
                      <span>Total Pending: <b>{getPendingTillNow(renter) > 0 ? getPendingTillNow(renter) : "PAID"}</b></span>
                  </div>
                  </div>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}


