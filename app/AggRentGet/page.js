"use client";
import { useState} from "react";
import {useEffect} from "react";
import Link from "next/link";
import "./AggRentGet.css"
import { FaUserEdit } from "react-icons/fa";
import { MdOutlineLibraryAdd } from "react-icons/md";

export default function RentAggPage() {
  const [statements, setStatements] = useState([]);
  const [rentAgg, setRentAgg] = useState([]);
  const [renters, setRenters] = useState([]);
  const [apts, setApts] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [statusFilter, setStatusFilter] = useState("Active");   // To show only actibe data at fisrt place 
  const [openRents, setOpenRents] = useState(null);   // Display rents on map 

  async function getRentAgg() {
    const response = await fetch("https://localhost:44347/api/RentAgg/GetAllRentAgg");    //Main Api for agg for this page
    const data = await response.json();
    setRentAgg(data);
  }

  async function getRenters() {
    const response = await fetch("https://localhost:44347/api/Renter/GetAllRenters");   //Renter name k liye(card)
    const data = await response.json();
    setRenters(data);
  }

  async function getApts() {
    const response = await fetch("https://localhost:44347/api/Apt/GetAllApt");   //Building name k liye(card)
    const data = await response.json();
    setApts(data);
  }

  async function getStatements() {                                              //Bank statement k liye(card)
  const response = await fetch("https://localhost:44347/api/BankStatement/GetAllStatements");
  setStatements(await response.json());
  }


  useEffect(() => { getStatements(); getRentAgg(); getRenters(); getApts(); }, []);

// Current month 
const today = new Date();
const thisMonth = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0");
const todayText = thisMonth + "-" + String(today.getDate()).padStart(2, "0");

// "2026-10" becomes a number so months can be counted
function monthNumber(text) {
  const parts = text.split("-");
  return Number(parts[0]) * 12 + Number(parts[1]);
}

// Rent + parking for one month
function getMonthlyAmount(row) {
  return row.Rent + (Number(row.Parking_Fees) || 0);
} 
// How many rents have come due up to today (and not after the end date)
function getMonthsTillNow(row) {
  const end = new Date(row.Rent_EndDate.substring(0, 10) + "T00:00:00");
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const lastDate = now < end ? now : end;

  let months = 0;

  while (getDueDate(row.Rent_StartDate, months) <= lastDate) {
    months++;
  }

  return months;
}

  function getPendingTillNow(row) {
  const pending = getMonthlyAmount(row) * getMonthsTillNow(row) - getReceivedInYear(row);
  return pending > 0 ? pending : 0;
  }

  //FN for  renter_ID to find the renters name
  function getRenterNameByID(renterId) {
  const renter = renters.find((r) => r.RenterID == renterId);
  if (renter != null) { 
  return renter.Renter_Name;
  } else {
    return "NULL";
  }}

  //FN for  Building_ID to find the Building name
  function getBuildingNameByID(aptId) {
  const apt = apts.find((a) => a.Apt_ID == aptId);
  if (apt != null) {
  return apt.Building_Name;
  } else {
    return "NULL";
  }
}

// The nth rent due date: n = 0 is the start date, n = 1 is one month later, and so on
function getDueDate(startText, n) {
  const parts = startText.substring(0, 10).split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const lastDay = new Date(year, month + n + 1, 0).getDate();

  return new Date(year, month + n, Math.min(day, lastDay));
}

    // Lowercase, and remove spaces and symbols
    function clean(text) {
      return (text || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    }

    // Bank credits with this renter's note inside the agreement's start and end months
    function getPaymentsInYear(row) {
      const note = clean(getBuildingNameByID(row.Apt_ID) + "-" + getRenterNameByID(row.Renter_ID));
      const start = row.Rent_StartDate.substring(0, 7);
      const end = row.Rent_EndDate.substring(0, 7);

      return statements.filter((s) => {
        const month = s.Transaction_Date.substring(0, 7);
        // return s.Credits != null && clean(s.Particulars).includes(note) && month >= start && month <= end;
        return s.Credits != null && clean(s.Particulars).includes(note) && month >= start && month <= end && s.Transaction_Date.substring(0, 10) <= todayText;
      });
    }

      // Adds up those payments
      function getReceivedInYear(row) {
        let total = 0;

        for (const s of getPaymentsInYear(row)) {
          total = total + s.Credits;
        }

        return total;
      }

      function getTotalTillNow(row) {
      return getMonthlyAmount(row) * getMonthsTillNow(row);
      }

    //Counts how many months are between the agreements start and end date (eg 6months, 5months etc)
      function getMonthCountAgg(row) {
      const [startYear, startMonth] = row.Rent_StartDate.split("-").map(Number);
      const [endYear, endMonth] = row.Rent_EndDate.split("-").map(Number);
      const months = (endYear - startYear) * 12 + (endMonth - startMonth) + 1;
      return months > 0 ? months : 0;
    }

    //Fn opens/closes list
      function toggleRents(id) {
      if (openRents === id) {
        setOpenRents(null);
      } else {
        setOpenRents(id);
      }
    }

  return (
    <div className="RentAgg-Container">
      <div className="Header_RentAgg">
        <p>Agreement details</p>

        <div className="Search-RentAgg">
          <input
            type="text"
            placeholder="Enter Renter Name"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <Link className="Add-RentAgg_Btn" href="/AggRentAdd"><MdOutlineLibraryAdd size={29} /></Link>
      </div>

      <div className="Card-List-RentAgg">
          {rentAgg .filter((row) => {
              const name = getRenterNameByID(row.Renter_ID) || "";
              return (
                name.toLowerCase().includes(searchName.toLowerCase()) &&
                (statusFilter === "All" ||
                (statusFilter === "Active" && row.Active) ||
                (statusFilter === "Inactive" && !row.Active))
              );
            })
          .map((row) => (
            <div className="RentAggCard" key={row.RentAgg_ID}>
              <h3>{getRenterNameByID(row.Renter_ID)}
              <Link className="UpdateRentAgg" href={"/AggRentUpdate/" + row.RentAgg_ID}><FaUserEdit size={20}/></Link>
              </h3>
              <hr/>
              <p className="Row-RentAgg">Building: <span>{getBuildingNameByID(row.Apt_ID)}</span></p>
              <p className="Row-RentAgg">Agreement Start Date: <span>{row.Rent_StartDate}</span></p>
              <p className="Row-RentAgg">Agreement End Date: <span>{row.Rent_EndDate}</span></p>
              <p className="Row-RentAgg">Rent: <span>{row.Rent}</span></p>
              <p className="Row-RentAgg">Active: <span>{row.Active ? "Yes" : "No"}</span></p>
              <p className="Row-RentAgg">Parking Fees: <span>{row.Parking_Fees}</span></p>
              <hr/>

              <p className="Row-RentAgg">Total Agreement Rent: <span>{getTotalTillNow(row)}</span></p>
              <p className="Row-RentAgg">Rent Received till now: <span>{getReceivedInYear(row)}</span></p>
              <p className="Row-RentAgg-Pending">Rent Pending: <span>{getPendingTillNow(row) > 0 ? getPendingTillNow(row) : "PAID"}</span></p>
              <hr/>

            <button className="RentList-Btn" onClick={() => toggleRents(row.RentAgg_ID)}>View Rents</button>

              {openRents === row.RentAgg_ID && (
                <div className="Rent_List-Scroll">
                {getPaymentsInYear(row).map((s) => (
                <div className="RentList-Row" key={s.ID}>
                  <span>{s.Transaction_Date}</span>
                  <span>{s.Credits}</span>
                </div>
                  ))}
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}