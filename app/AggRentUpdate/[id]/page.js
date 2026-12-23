"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
// Use params - Get values from the URL
// useRouter - Navigate to another page
import "../AggRentUpdate.css";

export default function UpdateRentAgg() {
  const { id } = useParams();
  const router = useRouter();
  const [renterId, setRenterId] = useState("");
  const [aptId, setAptId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [rent, setRent] = useState("");
  const [parkingFees, setParkingFees] = useState("");
  const [active, setActive] = useState("");

  async function loadRentAgg() {
    try {
      const response = await fetch("https://localhost:44347/api/RentAgg/GetAllRentAgg");
      const data = await response.json();
      const row = data.find((r) => r.RentAgg_ID == id);

      setRenterId(row.Renter_ID);
      setAptId(row.Apt_ID);
      setStartDate(row.Rent_StartDate && row.Rent_StartDate.slice(0, 10));
      setEndDate(row.Rent_EndDate && row.Rent_EndDate.slice(0, 10));
      setRent(row.Rent);
      setParkingFees(row.Parking_Fees);
      setActive(String(row.Active));

    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => { loadRentAgg(); }, [id]);

  const updateRentAgg = async () => {
    try {
      await fetch("https://localhost:44347/api/RentAgg/UpdateAggDate/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Renter_ID: Number(renterId),
          Apt_ID: Number(aptId),
          Rent_StartDate: startDate,
          Rent_EndDate: endDate,
          Rent: Number(rent),
          Parking_Fees: Number(parkingFees) || 0,
          Active: active === "true",
        }),
      });

      alert("Agreement updated!!!");
      router.push("/AggRentGet");

    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="Container-RentAggUpdate">
      <div className="Header_RentAggUpdate"><p>Update Agreement</p></div>

      <div className="Body-RentAggUpdate">

        <div className="Label-Input-RentAggUpdate">
          <label>Renter ID:</label>
          <input
            type="number"
            value={renterId}
            onChange={(e) => setRenterId(e.target.value)}
          />
        </div>

        <div className="Label-Input-RentAggUpdate">
          <label>Apt ID:</label>
          <input
            type="number"
            value={aptId}
            onChange={(e) => setAptId(e.target.value)}
          />
        </div>

        <div className="Label-Input-RentAggUpdate">
          <label>Agreement Start Date:</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="Label-Input-RentAggUpdate">
          <label>Agreement End Date:</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <div className="Label-Input-RentAggUpdate">
          <label>Rent:</label>
          <input
            type="number"
            value={rent}
            onChange={(e) => setRent(e.target.value)}
          />
        </div>

        <div className="Label-Input-RentAggUpdate">
          <label>Parking fees (per month):</label>
          <input
            type="number"
            value={parkingFees}
            onChange={(e) => setParkingFees(e.target.value)}
          />
        </div>

        <div className="Label-Input-RentAggUpdate">
          <label>Active:</label>
          <select value={active} onChange={(e) => setActive(e.target.value)}>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>

        <button className="Update-Btn-RentAgg" onClick={updateRentAgg}>Update Agreement</button>
      </div>
    </div>
  );
}