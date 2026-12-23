"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
// Use params - Get values from the URL
// useRouter - Navigate to another page
import QRCode from "react-qr-code";
import "../RenterUpdate.css";

const upi = {
  payeeVpa: "6124063220@idfcfirst",
  payeeName: "Azam Murtuza Hussain",
};

export default function UpdateRenter() {
  const { id } = useParams();
  const router = useRouter();
  const [apts, setApts] = useState([]);
  const [buildingName, setBuildingName] = useState("");
  const [aptId, setAptId] = useState("");
  const [renterName, setRenterName] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [deposit, setDeposit] = useState("");
  const [rent, setRent] = useState("");
  const [active, setActive] = useState("");
  const [loadError, setLoadError] = useState("");

  async function loadData() {
    try {
      const aptResponse = await fetch("https://localhost:44347/api/Apt/GetAllApt");
      const renterResponse = await fetch("https://localhost:44347/api/Renter/GetAllRenters");

      if (!aptResponse.ok || !renterResponse.ok) {
        throw new Error("Failed to load renter or apartment data from the API.");
      }

      const aptData = await aptResponse.json();
      const renterData = await renterResponse.json();
      setApts(aptData);

      const renter = renterData.find((r) => String(r.RenterID) === String(id));
      if (!renter) {
        setLoadError("Renter record not found for this ID.");
        return;
      }

      setLoadError("");
      setRenterName(renter.Renter_Name);
      setPhoneNo(renter.Phone_No);
      setAptId(String(renter.Apt_ID));
      setStartDate(renter.Start_Date ? renter.Start_Date.slice(0, 10) : "");
      setEndDate(renter.End_Date ? renter.End_Date.slice(0, 10) : "");
      setDeposit(renter.Deposit ?? "");
      setRent(renter.Rent);
      setActive(String(renter.Active));

      // Auto fill the building dropdown based on this renter's current apartment
      const currentApt = aptData.find((a) => a.Apt_ID == renter.Apt_ID);
      if (currentApt) {
        setBuildingName(currentApt.Building_Name);
      }
    } catch (error) {
      console.error(error);
      setLoadError("Unable to load renter data. Please confirm the backend API is running at https://localhost:44347");
    }
  }

  useEffect(() => { loadData();}, [id]);

  const buildingNames = [...new Set(apts.map((a) => a.Building_Name))];
  const flatsInBuilding = apts.filter((a) => a.Building_Name === buildingName);
  const qrNote = buildingName && renterName ? `${buildingName}-${renterName}` : "";
  const upiPaymentLink = qrNote
    ? `upi://pay?pa=${encodeURIComponent(upi.payeeVpa)}&pn=${encodeURIComponent(upi.payeeName)}&tn=${encodeURIComponent(qrNote)}&cu=INR`
    : "";

  const updateRenter = async () => {
    try {
      const response = await fetch("https://localhost:44347/api/Renter/UpdateRenter/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({
          Renter_Name: renterName,
          Phone_No: phoneNo,
          Apt_ID: Number(aptId),
          Start_Date: startDate,
          End_Date: endDate,
          Deposit: deposit,
          Rent: Number(rent),
          Active: active === "true",
        }),
      });

      alert("Renter updated!");
      router.push("/RenterGet");
    } 
    catch (error) {console.log(error);}
  };

  return (
    <div className="container-RenterAdd">
      <div className="Header_RenterAdd"><p>Update Renter</p></div>
      <div className="body-RenterUpdate">

      <div className="Div1-RenterUpdate">

        <div className="Label-Input-AddRenter">
          <label>Building:</label>
          <select
            className="Select-Input-Renter"
            value={buildingName}
            onChange={(e) => {
              setBuildingName(e.target.value);
              setAptId("");
            }}
          >
            <option value="">Select Building</option>
            {buildingNames.map((name) => (
            <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </div>

        <div className="Label-Input-AddRenter">
          <label>Renter name:</label>
          <input
            className="Input-Field-AddRenter"
            type="text"
            value={renterName}
            onChange={(e) => setRenterName(e.target.value)}
          />
        </div>

        <div className="Label-Input-AddRenter">
          <label>Rent:</label>
          <input
            className="Input-Field-AddRenter"
            type="number"
            value={rent}
            onChange={(e) => setRent(e.target.value)}
          />
        </div>


         <div className="Label-Input-AddRenter">
          <label>Start date:</label>
          <input
            className="Input-Field-AddRenter"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>


        <div className="Label-Input-AddRenter">
          <label>Active:</label>
          <select
            className="Select-Input-Renter"
            value={active}
            onChange={(e) => setActive(e.target.value)}
          >
            <option value="">Select Status</option>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>

        </div>

        <div className="Div2-RenterUpdate">

        <div className="Label-Input-AddRenter">
          <label>Flat no:</label>
          <select
            className="Select-Input-Renter"
            value={aptId}
            onChange={(e) => setAptId(e.target.value)}
          >
            <option value="">Select Flat</option>
            {flatsInBuilding.map((apt) => (
              <option key={apt.Apt_ID} value={apt.Apt_ID}>{apt.Flat_No}</option>
            ))}
          </select>
        </div>


         <div className="Label-Input-AddRenter">
          <label>Phone no:</label>
          <input
            className="Input-Field-AddRenter"
            type="text"
            value={phoneNo}
            onChange={(e) => setPhoneNo(e.target.value)}
          />
        </div>


         <div className="Label-Input-AddRenter">
          <label>Deposit:</label>
          <input
            className="Input-Field-AddRenter"
            type="number"
            value={deposit}
            onChange={(e) => setDeposit(e.target.value)}
          />
        </div>


         <div className="Label-Input-AddRenter">
          <label>End date:</label>
          <input
            className="Input-Field-AddRenter"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <button className="Add-Btn-Renter" onClick={updateRenter}> Update </button>
        </div>

        {qrNote && (
          <div className="QR-Section">
            <p className="QR-Title">UPI payment QR</p>
            <div className="QR-Box">
              <QRCode value={upiPaymentLink} size={180} bgColor="#FFFFFF" fgColor="#111827" />
            </div>
            <p className="QR-Note">{qrNote}</p>
          </div>
        )}
      </div>
    </div>
  );
}