"use client";
import { useState, useEffect } from "react";
import "./RenderAdd.css";

export default function AddRenter() {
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

  async function getApts() {
    const response = await fetch("https://localhost:44347/api/Apt/GetAllApt");
    const data = await response.json();
    setApts(data);
  }

  useEffect(() => { getApts();}, []);

  //Get the list of building names with no repeat
  const buildingNames = [...new Set(apts.map((a) => a.Building_Name))];
  //Gets only the flatNo inside building whihc is picked
  const flatsInBuilding = apts.filter((a) => a.Building_Name === buildingName);

  const addRenter = async () => {
    try {
      const response = await fetch("https://localhost:44347/api/Renter/AddRenter", {
        method: "POST",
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

      const data = await response.json();
      console.log(data);
      alert("Renter added!");

      setRenterName("");
      setPhoneNo("");
      setBuildingName("");
      setAptId("");
      setStartDate("");
      setEndDate("");
      setDeposit("");
      setRent("");
      setActive("");
    } 
    catch (error) { console.log(error);}
  };

  return (
    <div className="container-RenterAdd">
      <div className="Header_RenterAdd"><p>Add Renter</p></div>
      <div className="body-RenterAdd">
<div className="Div1-RenterAdd">
        <div className="Label-Input-AddRenter">
          <label>Property:</label>
          <select
            className="Select-Input-Renter"
            value={buildingName}
            onChange={(e) => {
              setBuildingName(e.target.value);
              setAptId("");
            }}
          >
            <option value="">Buildings</option>
            {buildingNames.map((name) => (
              <option key={name} 
                      value={name}>
                      {name}</option>
            ))}
          </select>
        </div>    

        <div className="Label-Input-AddRenter">
          <label>Renter name:</label>
          <input
            className="Input-Field-AddRenter"
            type="text"
            placeholder="Renter Name"
            value={renterName}
            onChange={(e) => setRenterName(e.target.value)}
          />
        </div>

        <div className="Label-Input-AddRenter">
          <label>Deposit:</label>
          <input
            className="Input-Field-AddRenter"
            type="number"
            placeholder="Deposit"
            value={deposit}
            onChange={(e) => setDeposit(e.target.value)}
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
        <div className="Div2-RenterAdd">

        <div className="Label-Input-AddRenter">
          <label>Flat no:</label>
          <select
            className="Select-Input-Renter"
            value={aptId}
            onChange={(e) => setAptId(e.target.value)}
          >
            <option value="">Flat</option>
            {flatsInBuilding.map((apt) => (
              <option 
              key={apt.Apt_ID} 
              value={apt.Apt_ID}>
              {apt.Flat_No}
              </option>
            ))}
          </select>
        </div>


           <div className="Label-Input-AddRenter">
          <label>Phone no:</label>
          <input
            className="Input-Field-AddRenter"
            type="text"
            placeholder="Phone No"
            value={phoneNo}
            onChange={(e) => setPhoneNo(e.target.value)}
          />
        </div>

        <div className="Label-Input-AddRenter">
          <label>Rent:</label>
          <input
            className="Input-Field-AddRenter"
            type="number"
            placeholder="Rent"
            value={rent}
            onChange={(e) => setRent(e.target.value)}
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

        <button className="Add-Btn-Renter" onClick={addRenter}> Add </button>
      </div>
      </div>
    </div>
  );
}