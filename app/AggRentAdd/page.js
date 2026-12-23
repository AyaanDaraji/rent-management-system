"use client";
import { useState } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
// useRouter -  Navigate to another page
import "./AggRentAdd.css"

export default function AddRentAgg() {
  const router = useRouter();
  const [renters, setRenters] = useState([]);
  const [apts, setApts] = useState([]);
  const [renterId, setRenterId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [rent, setRent] = useState("");
  const [parkingFees, setParkingFees] = useState("");
  const [active, setActive] = useState("");

  async function loadData() {
    try {
      const renterResponse = await fetch("https://localhost:44347/api/Renter/GetAllRenters");
      setRenters(await renterResponse.json());

      const aptResponse = await fetch("https://localhost:44347/api/Apt/GetAllApt");
      setApts(await aptResponse.json());
    } 
    catch (error) {console.log(error);}
  }

  useEffect(() => { loadData(); }, []);

  // Finds the selected renter then their apt then that apt's building name
  const renter = renters.find((r) => r.RenterID == renterId);
  const renterAptId = renter ? renter.Apt_ID : "";
  const apt = apts.find((a) => a.Apt_ID == renterAptId);
  const buildingName = apt ? apt.Building_Name : "";

  const addRentAgg = async () => {
    try { await fetch("https://localhost:44347/api/RentAgg/AddAggDate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Renter_ID: Number(renterId),
          Apt_ID: Number(renterAptId),
          Rent_StartDate: startDate,
          Rent_EndDate: endDate,
          Rent: Number(rent),
          Parking_Fees: Number(parkingFees) || 0,
          Active: active === "true",
        }),
      });

      alert("Agreement added!");
      router.push("/AggRentGet");

    } catch (error) { console.log(error);}
  };

  return (
    <div className="Container-RentAggAdd">
      <div className="Header_RentAggAdd"><p>Add New Agreement</p></div>

      <div className="Body-RentAggAdd">
        <div className="Div1-RentAggAdd">

        <div className="Label-Input-RentAggAdd">
          <label>Renter Name</label>
          <select value={renterId} onChange={(e) => setRenterId(e.target.value)}>
            <option value="">Select Renter</option>
            {renters.map((r) => (
              <option key={r.RenterID} value={r.RenterID}>{r.Renter_Name}</option>
            ))}
          </select>
        </div>

        <div className="Label-Input-RentAggAdd">
          <label>Rent:</label>
          <input
            type="number"
            placeholder="Rent Amount"
            value={rent}
            onChange={(e) => setRent(e.target.value)}
          />
        </div>

        <div className="Label-Input-RentAggAdd">
          <label>Agreement Start Date:</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="Label-Input-RentAggAdd">
          <label>Parking fees (per month):</label>
          <input
            type="number"
            placeholder="Parking Fees (0 if none)"
            value={parkingFees}
            onChange={(e) => setParkingFees(e.target.value)}
          />
        </div>

        </div>

        <div className="Div2-RentAggAdd">

        <div className="Label-Input-RentAggAdd">
          <label>Building:</label>
          <input
            type="text"
            placeholder="Auto filled"
            value={buildingName}
            readOnly
          />
        </div>


        <div className="Label-Input-RentAggAdd">
          <label>Active:</label>
          <select value={active} onChange={(e) => setActive(e.target.value)}>
            <option value="">Select Status</option>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>

         <div className="Label-Input-RentAggAdd">
          <label>Agreement End Date:</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />

          <button className="Add-Btn-RentAgg" onClick={addRentAgg}>Add Agreement</button>
        </div>
        </div>

      </div>
    </div>
  );
}