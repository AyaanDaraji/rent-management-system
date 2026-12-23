"use client";
import { useState } from "react";
import "./AptAdd.css"

export default function AddApt() {
  const [buildingName, setBuildingName] = useState("");
  const [floor, setFloor] = useState("");
  const [flatNo, setFlatNo] = useState("");
  const [type, setType] = useState("");
  const [onRent, setOnRent] = useState("");

  const addApt = async () => {
     try { const response = await fetch("https://localhost:44347/api/Apt/AddApt",
       {  method: "POST",
          headers: {"Content-Type": "application/json"},

        body: JSON.stringify({
          Building_Name: buildingName,
          Floor: Number(floor),
          Flat_No: flatNo,
          Type: type,
          OnRent: onRent === "true",
        }),
      });

      const data = await response.json();
      alert("Property added!");

      setBuildingName("");
      setFloor("");
      setFlatNo("");
      setType("");
      setOnRent("");

    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="container-AptAdd">
      <div className="Header_AptAdd"><p>Add Apartment</p></div>
      <div className="body-AptAdd">

        <div className="Label-Input-AddApt">
          <label>Building name:</label>
          <input
            className="Input-Field-AddApt"
            type="text"
            placeholder="Building Name"
            value={buildingName}
            onChange={(e) => setBuildingName(e.target.value)}
          />
        </div>

        <div className="Label-Input-AddApt">
          <label>Floor:</label>
          <input
            className="Input-Field-AddApt"
            type="number"
            placeholder="Floor"
            value={floor}
            onChange={(e) => setFloor(e.target.value)}
          />
        </div>

        <div className="Label-Input-AddApt">
          <label>Flat no:</label>
          <input
            className="Input-Field-AddApt"
            type="text"
            placeholder="Flat No"
            value={flatNo}
            onChange={(e) => setFlatNo(e.target.value)}
          />
        </div>

        <div className="Label-Input-AddApt">
          <label>Type:</label>
          <select
            className="Select-Input-Apt"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">Select Type</option>
            <option value="1BHK">1BHK</option>
            <option value="2BHK">2BHK</option>
            <option value="Shop">Shop</option>
          </select>
        </div>

        <div className="Label-Input-AddApt">
          <label>On rent:</label>
          <select
            className="Select-Input-Apt"
            value={onRent}
            onChange={(e) => setOnRent(e.target.value)}
          >
            <option value="">Select Status</option>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div>

        <button className="Add-Btn-Apt" onClick={addApt}> Add </button>
      </div>
    </div>
  );
}